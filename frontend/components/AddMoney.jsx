import { useState } from "react";
import axiosClient from "../utils/axiosClient";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useFetchBalance } from "../utilityFunctions/fetchBal";
import { ToastContainer, toast } from "react-toastify";

function AddMoney() {
  const [acc, setAcc] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [amt, setAmt] = useState("");
  const { getToken } = useAuth();
  const fetchBal = useFetchBalance();
  const [loading, setLoading] = useState(true);
  const notify = () => toast("Amount added Successfully!!");

  async function Add() {
    const token = await getToken();
    setLoading(false);
    const res2 = await axiosClient.post(
      "/api/addmoney",
      { amt: amt },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    await fetchBal();
    setLoading(true);
    notify();
    console.log(res2);
  }

  return (
    <>
      <div className="max-w-xl mx-auto bg-gray-100 rounded-2xl shadow-md border border-gray-200 p-8">
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        {/* Header */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Add Money</h2>

        {/* Account Number */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Account Number
          </label>
          <input
            onChange={(e) => setAcc(e.target.value)}
            type="text"
            placeholder="Enter account number"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        {/* IFSC Code */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            IFSC Code
          </label>
          <input
            type="text"
            onChange={(e) => setIfsc(e.target.value)}
            placeholder="Enter IFSC code"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        {/* Amount */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            onChange={(e) => setAmt(e.target.value)}
            placeholder="₹ Enter amount"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        {loading ? (
          <button
            className="w-full cursor-pointer py-3 rounded-xl bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition-all duration-200 shadow-sm"
            onClick={Add}
          >
            +Add
          </button>
        ) : (
          <>
            <div className="flex">
              <h1>Processing</h1>
              <span className="loading loading-dots loading-xl"></span>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default AddMoney;
