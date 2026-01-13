function SelfTransfer() {
  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-gray-200 p-8">
      {/* Header */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        Send Money
      </h2>

      {/* Account Number */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Account Number
        </label>
        <input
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
          placeholder="Enter IFSC code"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        />
      </div>

      {/* Phone Number */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number (Linked to Bank)
        </label>
        <input
          type="tel"
          placeholder="+91 9XXXXXXXXX"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        />
      </div>

      {/* Amount */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount
        </label>
        <input
          type="number"
          placeholder="₹ Enter amount"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        />
      </div>

      {/* Submit Button */}
      <button
        className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition-all duration-200 shadow-sm"
      >
        Send Money
      </button>
    </div>
  );
}

export default SelfTransfer;
