import axios from "axios";
const baseURL = import.meta.env.VITE_BASE_URL
const axiosClient = axios.create({
  baseURL,
  timeout: 50000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosClient;
