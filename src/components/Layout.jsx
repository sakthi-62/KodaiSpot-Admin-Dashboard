import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutGrid, CalendarDays, Building2, CreditCard, LogOut, Menu, X, Sparkles } from "lucide-react";
import "./Layout.css";

const nav = [
  { to: "/overview", label: "Overview", icon: LayoutGrid },
  { to: "/booking", label: "All Bookings", icon: CalendarDays },
  { to: "/manageRooms", label: "Manage Rooms", icon: Building2 },
  { to: "/payment", label: "Payments", icon: CreditCard },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);
  return (
    <div className="layout">
      <div className={`overlay ${open ? "show" : ""}`} onClick={close} />
      <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Main navigation">
        <div className="side-head">
          <div className="brand">
            <Sparkles className="brand-icon" size={26} />
            <div><h2>Misty Mountains</h2><small>RESORT KODAIKANAL</small></div>
          </div>
          <button className="icon-btn close-btn" onClick={close} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={close} className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              <Icon size={19} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <button className="btn primary block" onClick={() => { close(); navigate("/newRoom"); }}>+ New Room</button>
          <button className="nav-link plain" onClick={() => navigate("/login")}><LogOut size={19} /> Logout</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <span className="crumb">Dashboard</span>
          <span className="avatar">A</span>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
