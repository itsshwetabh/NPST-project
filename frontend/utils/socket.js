import { io } from "socket.io-client";
const baseURL=import.meta.env.VITE_BASE_URL
export const createSocket = (token) => {
  return io(baseURL, {
    auth: {
      token, 
    },
    autoConnect: true,
  });
};
