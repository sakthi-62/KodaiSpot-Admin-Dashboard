import { useEffect, useState } from "react";
import { X } from "lucide-react";
import "./EditRoom.css";

const AMENITIES_LIST = [
  "Mountain View",
  "Free Wi-Fi",
  "Car Parking",
  "Hot Water",
  "Kitchen",
  "Balcony",
  "Room Service",
  "Heating",
];

export default function EditRoom({ room, onClose, onSave }) {
  const [form, setForm] = useState({
    roomName: "",
    location: "",
    amount: "",
    description: "",
  });

  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (room) {
      setForm({
        roomName: room.roomName || "",
        location: room.location || "",
        amount: room.amount ?? "",
        description: room.description || "",
      });

      setAmenities(
        room.amenities
          ? room.amenities
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          : [],
      );
    }
  }, [room]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAmenityChange = (amenity) => {
    setAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.roomName.trim() || !form.location.trim()) {
      alert("Please enter the room name and location.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      alert("Please enter a valid room price.");
      return;
    }

    setLoading(true);

    try {
      await onSave({
        roomName: form.roomName.trim(),
        location: form.location.trim(),
        amount: Number(form.amount),
        description: form.description.trim(),
        amenities: amenities.join(","),
      });
    } catch (error) {
      console.error("Room update failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!room) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <div>
            <h2>Edit Room</h2>
            <small>Room ID: {room.id}</small>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="close-btn"
            disabled={loading}
          >
            <X />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Room / Cottage Name</label>
          <input
            name="roomName"
            value={form.roomName}
            onChange={handleChange}
            required
          />

          <label>Location</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            required
          />

          <label>Price Per Night (₹)</label>
          <input
            type="number"
            name="amount"
            min="1"
            value={form.amount}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe this room or cottage..."
            rows={5}
          />

          <div className="edit-amenities">
            <label>What this place offers</label>

            <div className="edit-amenities-grid">
              {AMENITIES_LIST.map((amenity) => (
                <label className="edit-amenity-item" key={amenity}>
                  <input
                    type="checkbox"
                    checked={amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button type="submit" className="btn primary" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
