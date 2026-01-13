require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const prisma = require("./db.cjs");
const { clerkClient } = require("@clerk/clerk-sdk-node");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/profile", ClerkExpressRequireAuth(), async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({
    userId: req.auth.userId,
    users,
  });
});

app.post("/api/addmoney", ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const amount = Number(req.body.amt);
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    //Get Clerk user
    const clerkUser = await clerkClient.users.getUser(req.auth.userId);

    const clerkUserId = clerkUser.id;
    const email = clerkUser.emailAddresses.find(
      (e) => e.id === clerkUser.primaryEmailAddressId
    )?.emailAddress;

    const fullName = `${clerkUser.firstName || ""} ${
      clerkUser.lastName || ""
    }`.trim();

    // Ensure User + Wallet exist
    const user = await prisma.user.upsert({
      where: { clerkUserId },
      update: {
        email,
        fullName,
      },
      create: {
        clerkUserId,
        email,
        fullName,
        wallet: {
          create: { balance: 0 },
        },
      },
      include: { wallet: true },
    });

    // Atomically increment wallet balance
    const updatedWallet = await prisma.wallet.update({
      where: { id: user.wallet.id },
      data: {
        balance: { increment: amount },
      },
    });

    return res.json({
      success: true,
      balance: updatedWallet.balance,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add money" });
  }
});

app.get("/api/getbalance", ClerkExpressRequireAuth(), async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { clerkUserId: req.auth.userId },
    select: { id: true },
  });

  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id },
    select: { balance: true },
  });

  res.json({
    balance: wallet?.balance ?? 0,
  });
});

app.post("/api/transfer", ClerkExpressRequireAuth(), async (req, res) => {
  const senderClerkId = req.auth.userId;
  const { receiverUserId, amount } = req.body;

  //Basic validation
  if (!receiverUserId || !amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid input" });
  }

  // Rule 1: Max transaction limit
  if (amount > 10000) {
    return res.status(400).json({
      message: "Single transaction cannot exceed ₹10,000",
    });
  }

  const sender = await prisma.user.findUnique({
    where: { clerkUserId: senderClerkId },
    include: { wallet: true },
  });

  if (!sender || !sender.wallet) {
    return res.status(404).json({ message: "Sender not found" });
  }

  if (sender.id === receiverUserId) {
    return res.status(400).json({ message: "Cannot send money to yourself" });
  }

  const receiver = await prisma.user.findUnique({
    where: { id: receiverUserId },
    include: { wallet: true },
  });

  if (!receiver || !receiver.wallet) {
    return res.status(404).json({ message: "Receiver not found" });
  }

  //Rule 2: Fee calculation (2%)
  const fee = Number((amount * 0.02).toFixed(2));
  const totalDebit = amount + fee;

  //Rule 3: Balance check (amount + fee)
  if (sender.wallet.balance < totalDebit) {
    return res.status(400).json({
      message: "Insufficient balance (including 2% fee)",
    });
  }

  //Create PENDING transaction
  const pendingTx = await prisma.transaction.create({
    data: {
      senderId: sender.id,
      receiverId: receiver.id,
      amount,
      fee,
      status: "PENDING",
      type: "DEBIT",
    },
  });

  try {
    //Atomic DB transaction
    await prisma.$transaction(async (tx) => {
      // Sender: debit amount+fee
      await tx.wallet.update({
        where: { userId: sender.id },
        data: {
          balance: { decrement: totalDebit },
        },
      });

      // Receiver: credit only amount
      await tx.wallet.update({
        where: { userId: receiver.id },
        data: {
          balance: { increment: amount },
        },
      });

      // Mark transaction SUCCESS
      await tx.transaction.update({
        where: { id: pendingTx.id },
        data: { status: "SUCCESS" },
      });
    });

    // Fetch updated balances
    const senderWallet = await prisma.wallet.findUnique({
      where: { userId: sender.id },
      select: { balance: true },
    });

    const receiverWallet = await prisma.wallet.findUnique({
      where: { userId: receiver.id },
      select: { balance: true },
    });

    // Socket updates
    io.to(sender.clerkUserId).emit("balance:update", {
      balance: senderWallet.balance,
    });

    io.to(receiver.clerkUserId).emit("balance:update", {
      balance: receiverWallet.balance,
    });

    return res.json({
      message: "Transaction successful",
      transactionId: pendingTx.id,
      status: "SUCCESS",
      fee,
      totalDebited: totalDebit,
    });
  } catch (err) {
    // Mark failed......
    await prisma.transaction.update({
      where: { id: pendingTx.id },
      data: { status: "FAILED" },
    });

    console.error(err);
    return res.status(500).json({
      message: "Transaction failed",
      transactionId: pendingTx.id,
      status: "FAILED",
    });
  }
});



app.get("/api/summary", ClerkExpressRequireAuth(),async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    // console.log("**************************")
    // console.log(req.auth)
    // console.log("*******************")

    //Find user
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({
        loading: false,
        error: "User not found",
      });
    }

    const userId = user.id;

    //Wallet + Transactions in ONE transaction
    const [wallet, transactions] = await prisma.$transaction([
      prisma.wallet.findUnique({
        where: { userId },
        select: { balance: true },
      }),

      prisma.transaction.findMany({
        where: {
          status: "SUCCESS",
          OR: [
            { senderId: userId },
            { receiverId: userId },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          amount: true,
          fee: true,
          type: true,
          createdAt: true,
          senderId: true,
          receiverId: true,
        },
      }),
    ]);

    return res.json({
      loading: false,
      userId,
      balance: wallet?.balance ?? 0,
      transactions,
      isEmpty: transactions.length === 0,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      loading: false,
      error: "Failed to fetch wallet summary",
    });
  }
});



app.get(
  "/api/transactions",
  ClerkExpressRequireAuth(),
  async (req, res) => {
    try {
      const clerkUserId = req.auth.userId;

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const {
        type,
        senderId,
        receiverId,
        fromDate,
        toDate,
      } = req.query;

      //Find user
      const user = await prisma.user.findUnique({
        where: { clerkUserId },
        select: { id: true },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const userId = user.id;

      //Base filter (user must be involved)
      const whereClause = {
        status: "SUCCESS",
        OR: [{ senderId: userId }, { receiverId: userId }],
      };

      //Optional filters
      if (type === "credit") {
        whereClause.receiverId = userId;
      }

      if (type === "debit") {
        whereClause.senderId = userId;
      }

      if (senderId) {
        whereClause.senderId = Number(senderId);
      }

      if (receiverId) {
        whereClause.receiverId = Number(receiverId);
      }

      if (fromDate || toDate) {
        whereClause.createdAt = {};
        if (fromDate) {
          whereClause.createdAt.gte = new Date(fromDate);
        }
        if (toDate) {
          whereClause.createdAt.lte = new Date(toDate);
        }
      }

      //Count total
      const totalTransactions = await prisma.transaction.count({
        where: whereClause,
      });

      //Fetch paginated data
      const transactions = await prisma.transaction.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          amount: true,
          fee: true,
          type: true,
          createdAt: true,
          senderId: true,
          receiverId: true,
        },
      });

      return res.json({
        page,
        limit,
        totalTransactions,
        totalPages: Math.ceil(totalTransactions / limit),
        transactions,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Failed to fetch transaction history",
      });
    }
  }
);



const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // frontend
    credentials: true,
  },
});

app.set("io", io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    const session = await clerkClient.verifyToken(token);
    socket.clerkUserId = session.sub;

    next(); // allow connection
  } catch (err) {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const clerkUserId = socket.clerkUserId;

  socket.join(clerkUserId);

  console.log(`Socket connected: ${clerkUserId}`);

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${clerkUserId}`);
  });
});


server.listen(5000, () => {
  console.log("Backend + Socket.IO running on port 5000");
});