import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "@clerk/clerk-react";
import { createSocket } from "../../utils/socket";
import { SetBalance } from "../../redux/slice1"

function SocketListener() {
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  useEffect(() => {
    let socket;

    const connectSocket = async () => {
      const token = await getToken();

      socket = createSocket(token);
// the below code is listening for balance update events 
      socket.on("balance:update", (data) => {
        console.log("Balance update received:", data);
        dispatch(SetBalance(data.balance));
      });
    };

    connectSocket();

    return () => {
      socket?.disconnect();
    };
  }, []);

  return null; 
}

export default SocketListener;
