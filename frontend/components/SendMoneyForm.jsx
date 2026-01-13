import { useState, useMemo } from "react";
import axiosClient from "../utils/axiosClient";
import { useAuth } from "@clerk/clerk-react";

function SendMoneyForm() {
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { getToken } = useAuth();

  const numericAmount = Number(amount);

  const fee = useMemo(() => {
    if (!numericAmount || numericAmount <= 0) return 0;
    return Number((numericAmount * 0.02).toFixed(2));
  }, [numericAmount]);

  const totalDebit = numericAmount + fee;

  const isAmountInvalid =
    !numericAmount || numericAmount <= 0 || numericAmount > 10000;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!userId) {
      setError("Please enter recipient User ID");
      return;
    }

    if (isAmountInvalid) {
      setError("Amount must be between ₹1 and ₹10,000");
      return;
    }

    setError("");
    setShowModal(true);
  };

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      await axiosClient.post(
        "/api/transfer",
        {
          receiverUserId: Number(userId),
          amount: numericAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setShowModal(false);
      setUserId("");
      setAmount("");

      alert("Transaction successful");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Transaction failed");
      setShowModal(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-start mt-16">
      <div className="w-full max-w-lg bg-gray-100 rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold mb-6">Send Money</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User ID */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">User ID</span>
            </label>
            <input
              type="text"
              placeholder="Enter recipient User ID"
              className="input input-bordered w-full"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          {/* Amount */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">
                Amount (₹) <span className="text-sm text-gray-500">(Max ₹10,000)</span>
              </span>
            </label>
            <input
              type="number"
              min="1"
              max="10000"
              placeholder="Enter amount"
              className="input input-bordered w-full"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          {/* Fee breakdown */}
          {numericAmount > 0 && (
            <div className="bg-white rounded-lg p-4 text-sm space-y-1 border">
              <div className="flex justify-between">
                <span>Amount</span>
                <span>₹{numericAmount}</span>
              </div>
              <div className="flex justify-between">
                <span>Fee (2%)</span>
                <span>₹{fee}</span>
              </div>
              <hr />
              <div className="flex justify-between font-semibold">
                <span>Total Debit</span>
                <span>₹{totalDebit}</span>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary w-full text-lg"
            disabled={loading || isAmountInvalid}
          >
            Send Money
          </button>
        </form>
      </div>

      {/* ✅ Confirmation Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Confirm Transaction</h3>

            <div className="py-4 space-y-2 text-sm">
              <p>
                Send <b>₹{numericAmount}</b> to User ID <b>{userId}</b>
              </p>
              <p>Fee (2%): ₹{fee}</p>
              <p className="font-semibold">
                Total amount to be debited: ₹{totalDebit}
              </p>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-success"
                onClick={handleConfirm}
                disabled={loading}
              >
                {loading ? "Sending..." : "Confirm"}
              </button>

              <button
                className="btn btn-outline"
                onClick={() => setShowModal(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SendMoneyForm;
