import { UserButton, useUser } from "@clerk/clerk-react";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { useFetchBalance } from "../utilityFunctions/fetchBal";

function NavBarTop() {
  const { user } = useUser();
  const fetchBal = useFetchBalance();
  const balance = useSelector((state) => state.slice1.balance);

  useEffect(() => {
    console.log("fetchbal() called by navbar load")
    fetchBal();
  }, []);

  return (
    <div className="h-16 w-full flex items-center justify-between px-8
                    bg-gradient-to-r bg-black
                    text-white shadow-lg sticky top-0 z-50">

      {/* Left: Greeting */}
      <div className="flex flex-col">
        <span className="text-sm text-white/80">Welcome back</span>
        <span className="text-lg font-semibold tracking-wide">
          {user?.firstName}
        </span>
      </div>

      {/* Center: Balance */}
      <div className="px-6 py-2 rounded-xl bg-white/20 backdrop-blur-md
                      text-center shadow-md">
        <p className="text-xs text-white/80">Wallet Balance</p>
        <p className="text-lg font-bold tracking-wide text-green-400">
          ₹ {balance}
        </p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={fetchBal}
          className="px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30
                     transition-all duration-200 text-sm font-medium cursor-pointer"
        >
          Refresh
        </button>

        <div className="rounded-full border border-white/30 p-1">
          <UserButton />
        </div>
      </div>
    </div>
  );
}

export default NavBarTop;
