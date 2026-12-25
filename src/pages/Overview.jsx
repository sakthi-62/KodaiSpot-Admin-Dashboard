import { useEffect, useState, useCallback } from "react";
import {
  CalendarDays,
  Banknote,
  Building2,
  Clock,
  RefreshCw,
} from "lucide-react";

import PageHead from "../components/PageHead";
import "./Overview.css";

const API_URL = "http://localhost:8081/api/admin/dashboard/overview";

const inr = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function Overview() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Please log in as an administrator.");
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminEmail");
        sessionStorage.removeItem("adminRole");

        throw new Error("Your session has expired. Please log in again.");
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Only administrators can view this dashboard.",
        );
      }

      if (!response.ok) {
        throw new Error(
          `Unable to load dashboard. Server error: ${response.status}`,
        );
      }

      const data = await response.json();

      setDashboard(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard
    ? [
        {
          label: "Total Bookings",
          value: dashboard.totalBookings ?? 0,
          subtitle: `${dashboard.confirmedBookings ?? 0} confirmed reservations`,
          Icon: CalendarDays,
          color: "green",
        },
        {
          label: "Total Revenue",
          value: inr(dashboard.totalRevenue),
          subtitle: "From successful payments",
          Icon: Banknote,
          color: "sand",
        },
        {
          label: "Total Rooms",
          value: dashboard.totalRooms ?? 0,
          subtitle: `${dashboard.activeRooms ?? 0} active listings`,
          Icon: Building2,
          color: "blue",
        },
        {
          label: "Pending Payments",
          value: inr(dashboard.pendingPayments),
          subtitle: `${dashboard.pendingPaymentOrders ?? 0} orders awaiting payment`,
          Icon: Clock,
          color: "peach",
        },
      ]
    : [];

  return (
    <>
      <PageHead
        eyebrow="PROPERTY OVERVIEW"
        title="Dashboard"
        sub="Welcome back! Here's what's happening at your property."
      />

      <div className="overview-actions">
        <button
          type="button"
          className="refresh-btn"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "refresh-spin" : ""} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading && (
        <div className="card overview-message">
          <RefreshCw size={22} className="refresh-spin" />
          <p>Loading dashboard information...</p>
        </div>
      )}

      {!loading && error && (
        <div className="card overview-error">
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>

          <button type="button" className="retry-btn" onClick={fetchDashboard}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && dashboard && (
        <div className="stats s2">
          {stats.map(({ label, value, subtitle, Icon, color }) => (
            <div className="card stat" key={label}>
              <div className="stat-top">
                <span>{label}</span>

                <span className={`chip-icon ${color}`}>
                  <Icon size={20} />
                </span>
              </div>

              <strong>{value}</strong>

              <small>{subtitle}</small>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
