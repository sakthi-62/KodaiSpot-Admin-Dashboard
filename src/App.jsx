import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Bookings from "./pages/Bookings";
import ManageRooms from "./pages/ManageRooms";
import Payments from "./pages/Payments";
import NewRoom from "./pages/NewRoom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/overview" element={<Overview />} />
          <Route path="/booking" element={<Bookings />} />
          <Route path="/manageRooms" element={<ManageRooms />} />
          <Route path="/payment" element={<Payments />} />
          <Route path="/newRoom" element={<NewRoom />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
