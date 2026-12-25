import { useCallback, useEffect, useState } from "react";
import {
  Banknote,
  CalendarDays,
  CreditCard,
  Download,
  RefreshCw,
  Search,
} from "lucide-react";

import PageHead from "../components/PageHead";
import { inr } from "../data/data";
import "./Payments.css";

const API_BASE = "http://localhost:8081/api/admin/payments";

const getAuthHeaders = () => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin session expired. Please log in again.");
  }

  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
};

async function fetchJson(url) {
  const response = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      "Your admin session is invalid or expired. Please log in again.",
    );
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  return response.json();
}

export default function Payments() {
  const [summary, setSummary] = useState({
    totalReceived: 0,
    weeklyRevenue: 0,
    monthlyRevenue: 0,
    pendingAmount: 0,
    pendingCount: 0,
    weeklyPaymentCount: 0,
    monthlyPaymentCount: 0,
  });

  const [performance, setPerformance] = useState([]);
  const [payments, setPayments] = useState([]);

  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (status !== "ALL") {
        params.set("status", status);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const queryString = params.toString();

      const paymentsUrl = queryString ? `${API_BASE}?${queryString}` : API_BASE;

      const [summaryData, performanceData, paymentData] = await Promise.all([
        fetchJson(`${API_BASE}/summary`),
        fetchJson(`${API_BASE}/performance`),
        fetchJson(paymentsUrl),
      ]);

      setSummary((previous) => ({
        ...previous,
        ...summaryData,
      }));

      setPerformance(Array.isArray(performanceData) ? performanceData : []);

      setPayments(Array.isArray(paymentData) ? paymentData : []);
    } catch (err) {
      setError(err.message || "Unable to load payment information.");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const exportCSV = () => {
    const columns = [
      "Booking ID",
      "Guest Name",
      "Phone Number",
      "Room Name",
      "Amount",
      "Payment Method",
      "Payment Status",
      "Payment Date",
      "Razorpay Payment ID",
    ];

    const rows = payments.map((payment) => [
      payment.bookingId,
      payment.guestName,
      payment.phoneNumber,
      payment.roomName,
      payment.amount,
      payment.paymentMethod,
      payment.paymentStatus,
      payment.paymentDate,
      payment.razorpayPaymentId,
    ]);

    const csv = [columns, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hotel-payments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="payments-page">
      <PageHead
        title="Payments"
        subtitle="Monitor transactions, revenue and payment performance."
      />

      <div className="payments-actions">
        <button
          type="button"
          className="payment-action-btn"
          onClick={loadPayments}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>

        <button
          type="button"
          className="payment-action-btn"
          onClick={exportCSV}
          disabled={payments.length === 0}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {error && <div className="payment-error">{error}</div>}

      <section className="payment-summary-grid">
        <div className="payment-summary-card">
          <Banknote />
          <p>Total Received</p>
          <h2>{inr(Number(summary.totalReceived || 0))}</h2>
        </div>

        <div className="payment-summary-card">
          <CalendarDays />
          <p>This Week</p>
          <h2>{inr(Number(summary.weeklyRevenue || 0))}</h2>
          <small>{summary.weeklyPaymentCount || 0} payments</small>
        </div>

        <div className="payment-summary-card">
          <CreditCard />
          <p>This Month</p>
          <h2>{inr(Number(summary.monthlyRevenue || 0))}</h2>
          <small>{summary.monthlyPaymentCount || 0} payments</small>
        </div>

        <div className="payment-summary-card">
          <Banknote />
          <p>Pending Payments</p>
          <h2>{inr(Number(summary.pendingAmount || 0))}</h2>
          <small>{summary.pendingCount || 0} pending</small>
        </div>
      </section>

      <section className="payment-section">
        <h3>Room Performance</h3>

        <div className="payment-table-wrapper">
          <table className="payment-table">
            <thead>
              <tr>
                <th>Room / Cottage</th>
                <th>Weekly Bookings</th>
                <th>Weekly Revenue</th>
                <th>Monthly Bookings</th>
                <th>Monthly Revenue</th>
              </tr>
            </thead>

            <tbody>
              {performance.length === 0 ? (
                <tr>
                  <td colSpan="5">No performance data available.</td>
                </tr>
              ) : (
                performance.map((item, index) => (
                  <tr key={`${item.roomName}-${index}`}>
                    <td>{item.roomName || "-"}</td>
                    <td>{item.weeklyBookings || 0}</td>
                    <td>{inr(Number(item.weeklyRevenue || 0))}</td>
                    <td>{item.monthlyBookings || 0}</td>
                    <td>{inr(Number(item.monthlyRevenue || 0))}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="payment-section">
        <div className="payment-list-heading">
          <h3>Payment Transactions</h3>

          <div className="payment-filters">
            <div className="payment-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search booking, guest or room..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ALL">All Payments</option>
              <option value="CAPTURED">Captured</option>
              <option value="CREATED">Created</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        <div className="payment-table-wrapper">
          <table className="payment-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Payment Date</th>
              </tr>
            </thead>

            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan="7">No payment records found.</td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>{payment.bookingId || "-"}</td>
                    <td>
                      <div>{payment.guestName || "-"}</div>
                      <small>{payment.phoneNumber || ""}</small>
                    </td>
                    <td>{payment.roomName || "-"}</td>
                    <td>{inr(Number(payment.amount || 0))}</td>
                    <td>{payment.paymentMethod || "-"}</td>
                    <td>
                      <span
                        className={`payment-status ${String(
                          payment.paymentStatus || "",
                        ).toLowerCase()}`}
                      >
                        {payment.paymentStatus || "-"}
                      </span>
                    </td>
                    <td>{formatDate(payment.paymentDate)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
