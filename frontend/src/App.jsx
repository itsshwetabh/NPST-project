import Dashboard from "../components/Dashboard";
import DashboardHome from "../components/DashboardHome";
import Landing from "../components/Landing";
import { BrowserRouter, Routes, Route } from "react-router";
import SendMoney from "../components/SendMoney";
import TransactionHistory from "../components/TransactionHistory";
import AddMoney from "../components/AddMoney";
import {Provider} from "react-redux"
import stores from "../redux/stores";
import SocketListener from "./socket/SocketListener";

function App() {
  return (
    <Provider store={stores}>
    <div>
    <SocketListener/>
      <Routes>

        <Route index element={<Landing />} />
      
        <Route path="dashboard" element={<Dashboard />}>
        <Route index element={<DashboardHome />} />
        <Route path="send-money" element={<SendMoney />} />
        <Route path="transactions" element={<TransactionHistory />} />
        <Route path="add-money" element={<AddMoney/>} />
        </Route>
      
      </Routes>
    </div>
    </Provider>
  );
}

export default App;
