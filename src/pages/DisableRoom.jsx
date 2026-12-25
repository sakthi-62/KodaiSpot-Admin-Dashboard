import { X, AlertTriangle } from "lucide-react";
import "./DisableRoom.css";
export default function DisableRoom({
  room,
  onClose,
  onConfirm,
  loading = false,
}) {
  if (!room) return null;

  const isActive = room.active;

  return (
    <div className="modal-overlay">
      <div className="modal-box confirm-modal">
        <div className="modal-header">
          <h2>{isActive ? "Disable Listing" : "Enable Listing"}</h2>

          <button type="button" onClick={onClose} className="close-btn">
            <X />
          </button>
        </div>

        <div className="confirm-content">
          <AlertTriangle size={42} />

          <h3>{room.name}</h3>

          <p>
            {isActive
              ? "Are you sure you want to disable this listing? Customers should no longer be able to book this room."
              : "Do you want to enable this listing again so customers can book this room?"}
          </p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn outline" onClick={onClose}>
            Cancel
          </button>

          <button
            type="button"
            className="btn primary"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading
              ? "Please wait..."
              : isActive
                ? "Yes, Disable"
                : "Yes, Enable"}
          </button>
        </div>
      </div>
    </div>
  );
}
