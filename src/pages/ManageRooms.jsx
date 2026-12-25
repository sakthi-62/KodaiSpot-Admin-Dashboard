import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Building2,
  Upload,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

import PageHead from "../components/PageHead";
import { inr } from "../data/data";

import EditRoom from "./EditRoom";
import DisableRoom from "./DisableRoom";
import ReplaceRoom from "./ReplaceRoom";

import "./ManageRooms.css";

// API BASE URL
const API = "http://localhost:8081/api/admin/rooms";

// ADMIN JWT HEADERS
const getHeaders = () => {
  const token = sessionStorage.getItem("adminToken");

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export default function ManageRooms() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState("All Listings");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modal, setModal] = useState("");

  // FETCH ALL ROOMS
  const fetchRooms = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/rooms`, {
        method: "GET",
        headers: getHeaders(),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Session expired or you don't have admin permission. Please log in again.",
        );
      }

      if (!response.ok) {
        throw new Error(`Unable to load rooms: ${response.status}`);
      }

      const data = await response.json();

      setList(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load rooms.");
    } finally {
      setLoading(false);
    }
  };

  // LOAD ROOMS WHEN PAGE OPENS
  useEffect(() => {
    fetchRooms();
  }, []);

  // SEARCH AND FILTER
  const shown = useMemo(() => {
    return list.filter((room) => {
      const active = room.active !== false;

      const matchesStatus =
        f === "All Listings" ||
        (f === "Active" && active) ||
        (f === "Inactive" && !active);

      const searchText = [room.roomName, room.id, room.location]
        .join(" ")
        .toLowerCase();

      return matchesStatus && searchText.includes(q.trim().toLowerCase());
    });
  }, [list, q, f]);

  // ROOM COUNTS
  const activeCount = list.filter((room) => room.active !== false).length;

  const inactiveCount = list.length - activeCount;

  // OPEN MODAL
  const openModal = (type, room) => {
    setError("");
    setMessage("");
    setSelectedRoom(room);
    setModal(type);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setModal("");
    setSelectedRoom(null);
  };

  // EDIT ROOM DETAILS
  const handleEdit = async (updatedRoom) => {
    if (!selectedRoom) return;

    try {
      const response = await fetch(`${API}/${selectedRoom.id}`, {
        method: "PUT",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roomName: updatedRoom.roomName,
          location: updatedRoom.location,
          amount: Number(updatedRoom.amount),
          description: updatedRoom.description ?? "",
          amenities: updatedRoom.amenities ?? "",
        }),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
          errorData.message || `Room update failed: ${response.status}`,
        );
      }

      closeModal();

      setMessage(
        "Room details, description and amenities updated successfully.",
      );

      await fetchRooms();
    } catch (err) {
      setError(err.message || "Unable to update room.");
      throw err;
    }
  };

  // ENABLE / DISABLE ROOM
  const handleToggleStatus = async () => {
    if (!selectedRoom) return;

    try {
      const response = await fetch(`${API}/${selectedRoom.id}/status`, {
        method: "PUT",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          active: selectedRoom.active === false,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(`Status update failed: ${response.status}`);
      }

      const result = await response.json();

      closeModal();

      setMessage(result.message || "Room listing status updated successfully.");

      await fetchRooms();
    } catch (err) {
      setError(err.message || "Unable to update room status.");
      throw err;
    }
  };

  // REPLACE IMAGE
  // Requires a separate backend image-replacement API.
  const handleReplaceImage = async () => {
    throw new Error("Image replacement API is not configured yet.");
  };

  return (
    <>
      <PageHead
        eyebrow="PROPERTY MANAGEMENT"
        title="Manage Rooms"
        sub="Manage your cottages, update nightly rates and maintain property photographs."
        action={
          <Link to="/newRoom" className="btn primary">
            <Plus size={16} />
            Add New Room
          </Link>
        }
      />

      {/* SUCCESS MESSAGE */}
      {message && <div className="room-success">{message}</div>}

      {/* ERROR MESSAGE */}
      {error && <div className="room-error">{error}</div>}

      {/* ROOM STATISTICS */}
      <div className="stats s3">
        {[
          ["Total Rooms", list.length],
          ["Active Listings", activeCount],
          ["Inactive Listings", inactiveCount],
        ].map(([label, value]) => (
          <div className="card stat row-stat" key={label}>
            <span className="chip-icon sand">
              <Building2 size={20} />
            </span>

            <div>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* ROOM TABLE */}
      <div className="card">
        <div className="card-head">
          <div>
            <h3>All Properties</h3>
            <small>Update room details, prices and listing status.</small>
          </div>

          <span className="pill confirmed">{list.length} Properties</span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="toolbar">
          <span className="field grow">
            <Search size={16} />

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search room name, ID or location..."
            />
          </span>

          <select value={f} onChange={(e) => setF(e.target.value)}>
            {["All Listings", "Active", "Inactive"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn outline"
            onClick={fetchRooms}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* TABLE */}
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>ROOM / COTTAGE</th>
                <th>LOCATION</th>
                <th>PRICE PER NIGHT</th>
                <th>STATUS</th>
                <th>UPDATE IMAGE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-cell">
                    Loading rooms...
                  </td>
                </tr>
              ) : shown.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-cell">
                    No rooms found.
                  </td>
                </tr>
              ) : (
                shown.map((room) => (
                  <tr key={room.id}>
                    {/* ROOM NAME */}
                    <td>
                      <div className="person">
                        <span className="thumb">
                          <ImageIcon size={20} />
                        </span>

                        <div>
                          <b>{room.roomName}</b>
                          <small>Room ID: {room.id}</small>
                        </div>
                      </div>
                    </td>

                    {/* LOCATION */}
                    <td>{room.location}</td>

                    {/* PRICE */}
                    <td>
                      <span className="price">{inr(room.amount)}</span>
                      <small>per night</small>
                    </td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`pill ${
                          room.active !== false ? "confirmed" : "cancelled"
                        }`}
                      >
                        {room.active !== false ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* IMAGE REPLACEMENT */}
                    <td>
                      <button
                        type="button"
                        className="btn soft"
                        onClick={() => openModal("replace", room)}
                      >
                        <Upload size={15} />
                        Replace
                      </button>
                    </td>

                    {/* ACTIONS */}
                    <td>
                      <div className="row">
                        <button
                          type="button"
                          className="btn outline sm"
                          onClick={() => openModal("edit", room)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn outline sm"
                          onClick={() => openModal("status", room)}
                        >
                          {room.active !== false ? "Disable" : "Enable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT ROOM MODAL */}
      {modal === "edit" && selectedRoom && (
        <EditRoom
          room={selectedRoom}
          onClose={closeModal}
          onSave={handleEdit}
        />
      )}

      {/* ENABLE / DISABLE MODAL */}
      {modal === "status" && selectedRoom && (
        <DisableRoom
          room={{
            ...selectedRoom,
            active: selectedRoom.active !== false,
            name: selectedRoom.roomName,
          }}
          onClose={closeModal}
          onConfirm={handleToggleStatus}
        />
      )}

      {/* REPLACE IMAGE MODAL */}
      {modal === "replace" && selectedRoom && (
        <ReplaceRoom
          room={{
            ...selectedRoom,
            name: selectedRoom.roomName,
          }}
          onClose={closeModal}
          onReplace={handleReplaceImage}
        />
      )}
    </>
  );
}
