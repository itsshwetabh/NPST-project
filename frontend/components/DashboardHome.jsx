import { useEffect, useState } from "react";
import axiosClient from "../utils/axiosClient";
import { useAuth } from "@clerk/clerk-react";
import { useSelector, useDispatch } from "react-redux";
import { setTransactions } from "../redux/slice1";

function DashboardHome() {
  const { getToken } = useAuth();

  const balance = useSelector((state) => state.slice1.balance);
  const transactions = useSelector((state) => state.slice1.transactions);

  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const fetchWalletSummary = async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const res = await axiosClient.get("/api/summary", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      dispatch(setTransactions(res.data.transactions));
      setUserId(res.data.userId);
    } catch (error) {
      console.error("Failed to fetch wallet summary", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch ONLY once if Redux is empty (page refresh case)
  useEffect(() => {
    if (transactions?.length === 0) {
      fetchWalletSummary();
    }
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Wallet Balance */}
      <div className="bg-gray-100 shadow rounded-lg p-6 flex justify-between items-center ">
        <div>
          <h2 className="text-gray-500 text-sm">Wallet Balance</h2>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            ₹ {balance?.toFixed(2)}
          </p>
        </div>

        {/* Refresh Button */}
        <button
          onClick={fetchWalletSummary}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium rounded-md border 
                     bg-gray-100 hover:bg-gray-200 disabled:opacity-50 cursor-pointer"
        >

          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Transactions */}
      <div className="bg-gray-100 shadow rounded-lg p-6 ">
        <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>

        {loading ? (
          <p className="text-gray-500 text-center py-6">
            Loading transactions...
          </p>
        ) : transactions?.length === 0 ? (
          <p className="text-gray-500 text-center py-6">
            No transactions yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="py-2">Direction</th>
                  <th>Amount</th>
                  <th>Fee</th>
                  <th>Sender</th>
                  <th>Receiver</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {transactions?.map((tx) => {
                  const isCredit = tx.receiverId === userId;

                  return (
                    <tr key={tx.id} className="border-b text-sm">
                      <td className="py-2 font-medium">
                        {isCredit ? "CREDIT" : "DEBIT"}
                      </td>

                      <td
                        className={`font-semibold ${
                          isCredit ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {isCredit ? "+" : "-"}₹{tx.amount}
                      </td>

                      <td>{tx.fee ?? "-"}</td>
                      <td>{tx.senderId}</td>
                      <td>{tx.receiverId}</td>
                      <td>
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardHome;
