import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Eye, Download, RefreshCw, X } from "lucide-react";

import PageHead from "../components/PageHead";
import "./Bookings.css";

const API_URL = "http://localhost:8081/api/admin/bookings";

const inr = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "-";

  const value = String(date).slice(0, 10);
  const parts = value.split("-");

  if (parts.length !== 3) return value;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const formatNights = (nights) => {
  if (nights === null || nights === undefined || nights === "") {
    return "-";
  }

  const value = Number(nights);

  if (!Number.isFinite(value)) return "-";

  return `${value} ${value === 1 ? "Night" : "Nights"}`;
};

const normalizeStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getStatusClass = (status) => {
  const value = String(status || "").toUpperCase();

  if (["CONFIRMED", "SUCCESS", "PAID"].includes(value)) {
    return "confirmed";
  }

  if (["CANCELLED", "CANCELED", "FAILED", "REJECTED"].includes(value)) {
    return "cancelled";
  }

  return "pending";
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All Statuses");
  const [checkInDate, setCheckInDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch bookings from Spring Boot
  const fetchBookings = useCallback(async () => {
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

        throw new Error("Your admin session has expired. Please log in again.");
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Only administrators can view bookings.",
        );
      }

      if (!response.ok) {
        throw new Error(
          `Unable to load bookings. Server error: ${response.status}`,
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid booking data received from server.");
      }

      setBookings(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Search, status and check-in date filters
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchText = [
        booking.bookingId,
        booking.id,
        booking.name,
        booking.email,
        booking.cottage,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(q.trim().toLowerCase());

      const matchesStatus =
        status === "All Statuses" ||
        String(booking.status || "").toUpperCase() === status.toUpperCase();

      const matchesDate =
        !checkInDate || String(booking.from || "").slice(0, 10) === checkInDate;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [bookings, q, status, checkInDate]);

  // Export filtered bookings to CSV
  const exportBookings = () => {
    if (!filteredBookings.length) {
      alert("No bookings available to export.");
      return;
    }

    const headers = [
      "Booking ID",
      "Customer",
      "Email",
      "Cottage / Room",
      "Check In",
      "Check Out",
      "Number of Nights",
      "Guests",
      "Total Amount",
      "Booking Status",
      "Payment Status",
    ];

    const rows = filteredBookings.map((booking) => [
      booking.bookingId || booking.id,
      booking.name,
      booking.email,
      booking.cottage,
      booking.from,
      booking.to,
      booking.nights,
      booking.guests,
      booking.total,
      booking.status,
      booking.paymentStatus,
    ]);

    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hotel-bookings.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead
        eyebrow="RESERVATION MANAGEMENT"
        title="All Bookings"
        sub="Manage and review all guest reservations across the property."
        action={
          <button
            className="btn outline"
            onClick={exportBookings}
            disabled={loading || filteredBookings.length === 0}
            type="button"
          >
            <Download size={16} />
            Export
          </button>
        }
      />

      <div className="card">
        <div className="toolbar">
          <span className="field grow">
            <Search size={16} />

            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search booking ID, customer, room..."
            />
          </span>

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="All Statuses">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <input
            type="date"
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            aria-label="Filter by check-in date"
          />

          <button
            type="button"
            className="btn soft"
            onClick={fetchBookings}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "booking-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="booking-message">
            <RefreshCw size={20} className="booking-spin" />
            <p>Loading bookings...</p>
          </div>
        )}

        {!loading && error && (
          <div className="booking-error">
            <p>{error}</p>

            <button type="button" className="btn soft" onClick={fetchBookings}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>BOOKING ID</th>
                    <th>CUSTOMER</th>
                    <th>COTTAGE / ROOM</th>
                    <th>DATES</th>
                    <th>NIGHTS</th>
                    <th>GUESTS</th>
                    <th>TOTAL</th>
                    <th>STATUS</th>
                    <th>BOOKING DETAILS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <b>{booking.bookingId || `#${booking.id}`}</b>
                      </td>

                      <td>
                        <div className="person">
                          <span className="av">
                            {(booking.name || "G").charAt(0).toUpperCase()}
                          </span>

                          <div>
                            <b>{booking.name || "Guest"}</b>
                            <small>{booking.email || "-"}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <b>{booking.cottage || "-"}</b>
                      </td>

                      <td>
                        {formatDate(booking.from)}
                        <small>to {formatDate(booking.to)}</small>
                      </td>

                      <td className="center">
                        <b>{formatNights(booking.nights)}</b>
                      </td>

                      <td className="center">{booking.guests ?? "-"}</td>

                      <td>
                        <b>{inr(booking.total)}</b>
                      </td>

                      <td>
                        <span
                          className={`pill ${getStatusClass(booking.status)}`}
                        >
                          {normalizeStatus(booking.status)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="btn soft"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan={9} className="center muted">
                        No bookings match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="tbl-foot">
              <small>
                Showing {filteredBookings.length} of {bookings.length} bookings
              </small>
            </div>
          </>
        )}
      </div>

      {/* Booking details modal */}
      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div>
                <h2>Booking Details</h2>
                <small>
                  {selectedBooking.bookingId ||
                    `Booking #${selectedBooking.id}`}
                </small>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="booking-details-grid">
              <div>
                <small>Customer Name</small>
                <b>{selectedBooking.name || "-"}</b>
              </div>

              <div>
                <small>Email</small>
                <b>{selectedBooking.email || "-"}</b>
              </div>

              <div>
                <small>Cottage / Room</small>
                <b>{selectedBooking.cottage || "-"}</b>
              </div>

              <div>
                <small>Guests</small>
                <b>{selectedBooking.guests ?? "-"}</b>
              </div>

              <div>
                <small>Check-in</small>
                <b>{formatDate(selectedBooking.from)}</b>
              </div>

              <div>
                <small>Check-out</small>
                <b>{formatDate(selectedBooking.to)}</b>
              </div>

              <div>
                <small>Number of Nights</small>
                <b>{formatNights(selectedBooking.nights)}</b>
              </div>

              <div>
                <small>Total Amount</small>
                <b>{inr(selectedBooking.total)}</b>
              </div>

              <div>
                <small>Booking Status</small>
                <span
                  className={`pill ${getStatusClass(selectedBooking.status)}`}
                >
                  {normalizeStatus(selectedBooking.status)}
                </span>
              </div>

              <div>
                <small>Payment Status</small>
                <span
                  className={`pill ${getStatusClass(
                    selectedBooking.paymentStatus,
                  )}`}
                >
                  {normalizeStatus(selectedBooking.paymentStatus)}
                </span>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn outline"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
