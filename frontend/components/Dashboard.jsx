import { useAuth, useUser } from "@clerk/clerk-react";
import NavBarTop from "./NavBarTop";
import axiosClient from "../utils/axiosClient";
import { Outlet, useNavigate } from "react-router";
import { useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import Sidebar from "./Sidebar";

function Dashboard() {
  const { getToken } = useAuth();
  const { user, isLoaded } = useUser();
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const notify = () => toast("Logged in Successfully!");
  useEffect(() => {
    notify();
    if (!isSignedIn) {
      navigate("/");
    }
  }, [isSignedIn]);

  const callBackend = async () => {
    const token = await getToken();

    //     const res = await fetch("http://localhost:5000/api/profile", {
    //       headers: {
    //         Authorization: `Bearer ${token}`,
    //       },

    // })

    // const data = res;

    // const email = user?.primaryEmailAddress?.emailAddress;

    // console.log("User email:", email);

    // console.log(data.data);
  };

  return (
    <>
      <NavBarTop />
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
      <div className="flex">
        <Sidebar />
        <div className="flex-1 bg-gradient-to-br bg-gray-300 p-8 min-h-screen">
          <Outlet />
        </div>
      </div>
      {/* <button className="font-bold" onClick={callBackend}>
        Call Backend
      </button> */}
    </>
  );
}

export default Dashboard;
