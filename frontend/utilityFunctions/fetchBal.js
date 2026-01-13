import { useAuth } from "@clerk/clerk-react";
import { useDispatch } from "react-redux";
import axiosClient from "../utils/axiosClient";
import { SetBalance } from "../redux/slice1";

export function useFetchBalance() {
  const { getToken } = useAuth();     
  const dispatch = useDispatch();     

  const fetchBalance = async () => {
    const token = await getToken();

    const { data } = await axiosClient.get("/api/getbalance", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    dispatch(SetBalance(data.balance));
  };

  return fetchBalance;
}
