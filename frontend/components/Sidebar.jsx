import { NavLink } from "react-router";

function Sidebar() {
  return (
    <div className="w-96 h-screen bg-gradient-to-b from-indigo-600 via-purple-600 to-pink-600 text-white px-6 py-8 shadow-2xl flex flex-col">
      
      {/* Logo / Title */}
      <h2 className="text-3xl font-bold mb-12 tracking-wide">
        Dashboard
      </h2>

      {/* Nav Items */}
      <NavLink
        to="/dashboard"
        end
        className={({ isActive }) =>
          `mb-4 px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-white/20 text-white shadow-md"
              : "hover:bg-white/10"
          }`
        }
      >
        Home
      </NavLink>

      <NavLink
        to="/dashboard/send-money"
        className={({ isActive }) =>
          `mb-4 px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-white/20 text-white shadow-md"
              : "hover:bg-white/10"
          }`
        }
      >
        Send Money
      </NavLink>

      <NavLink
        to="/dashboard/transactions"
        className={({ isActive }) =>
          `mb-4 px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-white/20 text-white shadow-md"
              : "hover:bg-white/10"
          }`
        }
      >
        Transaction History
      </NavLink>

      <NavLink
        to="/dashboard/add-money"
        className={({ isActive }) =>
          `mb-4 px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-white/20 text-white shadow-md"
              : "hover:bg-white/10"
          }`
        }
      >
        + Add Money
      </NavLink>
    </div>
  );
}

export default Sidebar;
