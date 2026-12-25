import { useState } from "react";
import { X, Upload, Image } from "lucide-react";
import "./ReplaceRoom.css";

export default function ReplaceRoom({ room, onClose, onReplace }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      alert("Please select an image.");
      return;
    }

    setLoading(true);

    try {
      await onReplace(file);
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
            <h2>Replace Room Image</h2>
            <small>
              {room.name} | Room ID: {room.id}
            </small>
          </div>

          <button type="button" onClick={onClose} className="close-btn">
            <X />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="upload-area">
            <Image size={35} />
            <h3>Select New Image</h3>
            <p>Choose an image from your computer.</p>

            <label className="btn soft">
              <Upload size={16} /> Choose Image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            {file && <p>{file.name}</p>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn outline" onClick={onClose}>
              Cancel
            </button>

            <button
              type="submit"
              className="btn primary"
              disabled={!file || loading}
            >
              {loading ? "Uploading..." : "Replace Image"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
