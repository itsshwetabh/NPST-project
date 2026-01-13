import { useEffect, useState } from "react";
import axiosClient from "../utils/axiosClient";
import { useAuth } from "@clerk/clerk-react";

function TransactionHistory() {
  const { getToken } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  //current logged-in user's DB id
  const [currentUserId, setCurrentUserId] = useState(null);

  // Filters
  const [senderId, setSenderId] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  //Fetch current user's numeric DB ID
  const fetchCurrentUserId = async () => {
    try {
      const token = await getToken();
      const res = await axiosClient.get("/api/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userId = Number(res.data.userId);
      setCurrentUserId(userId);
      return userId; // Return it so we can use it immediately if needed
    } catch (error) {
      console.error("Failed to fetch profile", error);
    }
  };

  const fetchTransactions = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const token = await getToken();

      const params = new URLSearchParams({
        page: pageNumber,
        limit: 10,
      });

      if (senderId) params.append("senderId", senderId);
      if (receiverId) params.append("receiverId", receiverId);
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);

      const res = await axiosClient.get(
        `/api/transactions?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setTransactions(res.data.transactions);
      setTotalPages(res.data.totalPages);
      setPage(res.data.page);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    } finally {
      setLoading(false);
    }
  };

  //Run sequentially to ensure ID is available
  useEffect(() => {
    const init = async () => {
      await fetchCurrentUserId();
      await fetchTransactions(1);
    };
    init();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Transaction History</h2>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 bg-gray-100 p-4 rounded shadow">
        <input
          type="number"
          placeholder="Sender ID"
          value={senderId}
          onChange={(e) => setSenderId(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="number"
          placeholder="Receiver ID"
          value={receiverId}
          onChange={(e) => setReceiverId(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          onClick={() => fetchTransactions(1)}
          className="md:col-span-5 bg-black text-white py-2 rounded"
        >
          Apply Filters
        </button>
      </div>

      {/* Table */}
      {loading || currentUserId === null ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto bg-gray-100 shadow rounded">
          <table className="w-full border-collapse">
            <thead className="border-b bg-gray-100 text-sm text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Fee</th>
                <th className="px-4 py-3 text-left">Sender</th>
                <th className="px-4 py-3 text-left">Receiver</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((tx) => {
                //LOGIC: If I am the receiver, it is a CREDIT to me.
                const isCredit = Number(tx.receiverId) === currentUserId;

                return (
                  <tr key={tx.id} className="border-b text-sm hover:bg-gray-50">
                    <td className="px-4 py-3 font-bold">
                      <span className={isCredit ? "text-green-600" : "text-red-600"}>
                        {isCredit ? "CREDIT" : "DEBIT"}
                      </span>
                    </td>

                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        isCredit ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {isCredit ? "+" : "-"}₹{tx.amount}
                    </td>

                    <td className="px-4 py-3 text-right text-gray-500">
                      {isCredit ? "—" : `₹${tx.fee}`}
                    </td>

                    <td className="px-4 py-3">{tx.senderId}</td>
                    <td className="px-4 py-3">{tx.receiverId}</td>

                    <td className="px-4 py-3 text-gray-600">
                      {new Date(tx.createdAt).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center gap-4">
        <button
          disabled={page === 1}
          onClick={() => fetchTransactions(page - 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Previous
        </button>

        <span className="px-4 py-2 text-sm">
          Page {page} of {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => fetchTransactions(page + 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default TransactionHistory;