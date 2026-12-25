import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Upload, X, ImagePlus } from "lucide-react";
import PageHead from "../components/PageHead";
import "./NewRoom.css";

const API_URL = "http://localhost:8081/api/admin/rooms";

const initialForm = {
  name: "",
  room: "",
  type: "Premium Cottage",
  loc: "",
  guests: 2,
  beds: 1,
  desc: "",
  price: "",
};

const amenitiesList = [
  "Mountain View",
  "Free Wi-Fi",
  "Car Parking",
  "Hot Water",
  "Kitchen",
  "Balcony",
  "Room Service",
  "Heating",
];

export default function NewRoom() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [amenities, setAmenities] = useState([]);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = sessionStorage.getItem("adminToken");

  // Handle text and number inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle amenities selection
  const handleAmenityChange = (amenity) => {
    setAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity],
    );
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    setError("");
    setSuccess("");

    if (images.length + selectedFiles.length > 5) {
      setError("You can upload a maximum of 5 images.");
      e.target.value = "";
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selectedFiles) {
      if (!validTypes.includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are allowed.");
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} is larger than 5 MB.`);
        e.target.value = "";
        return;
      }
    }

    setImages((previous) => [...previous, ...selectedFiles]);

    setPreviews((previous) => [
      ...previous,
      ...selectedFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    ]);

    e.target.value = "";
  };

  // Remove selected image
  const removeImage = (index) => {
    URL.revokeObjectURL(previews[index].url);

    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );

    setPreviews((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  // Save room and images to Spring Boot
  const saveRoom = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Your admin session has expired. Please log in again.");
      return;
    }

    if (!form.name.trim() || !form.room.trim() || !form.loc.trim()) {
      setError("Please fill in all required room details.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isInteger(price) || price <= 0) {
      setError("Please enter a valid room price.");
      return;
    }

    if (images.length > 5) {
      setError("You can upload a maximum of 5 images.");
      return;
    }

    const formData = new FormData();

    // Current RoomEntity supports one roomName field.
    formData.append("roomName", `${form.name.trim()} - ${form.room.trim()}`);

    formData.append("location", form.loc.trim());
    formData.append("amount", String(price));

    // Save description
    formData.append("description", form.desc.trim());

    // Save selected amenities as comma-separated text
    formData.append("amenities", amenities.join(","));
    // Add selected images
    images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to save room.",
        );
      }

      setSuccess(result.message || "Room added successfully!");

      // Release image preview URLs
      previews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });

      setForm(initialForm);
      setAmenities([]);
      setImages([]);
      setPreviews([]);

      setTimeout(() => {
        navigate("/rooms");
      }, 1200);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-room-page">
      <PageHead
        title="Add New Room"
        subtitle="Add a new property or room to your hotel listings."
      />

      <form className="new-room-form" onSubmit={saveRoom}>
        {/* BASIC INFORMATION */}
        <div className="new-room-section">
          <h3>Basic Information</h3>

          <div className="new-room-grid">
            <div className="form-group">
              <label>Property / Cottage Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: KSJ Cottage"
                required
              />
            </div>

            <div className="form-group">
              <label>Room Name *</label>
              <input
                type="text"
                name="room"
                value={form.room}
                onChange={handleChange}
                placeholder="Example: Deluxe Room"
                required
              />
            </div>

            <div className="form-group">
              <label>Room Type</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option>Premium Cottage</option>
                <option>Deluxe Room</option>
                <option>Family Cottage</option>
                <option>Standard Room</option>
              </select>
            </div>

            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="loc"
                value={form.loc}
                onChange={handleChange}
                placeholder="Enter property location"
                required
              />
            </div>

            <div className="form-group">
              <label>Number of Guests</label>
              <input
                type="number"
                name="guests"
                min="1"
                value={form.guests}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Number of Beds</label>
              <input
                type="number"
                name="beds"
                min="1"
                value={form.beds}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Price Per Night (₹) *</label>
              <input
                type="number"
                name="price"
                min="1"
                step="1"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                required
              />

              {form.price && Number(form.price) > 0 && (
                <small>
                  ₹{Number(form.price).toLocaleString("en-IN")} per night
                </small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="desc"
              value={form.desc}
              onChange={handleChange}
              placeholder="Describe the property and room..."
              rows="4"
            />
          </div>
        </div>

        {/* AMENITIES */}
        <div className="new-room-section">
          <h3>Amenities</h3>

          <div className="amenities-grid">
            {amenitiesList.map((amenity) => (
              <label className="amenity-option" key={amenity}>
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

        {/* ROOM IMAGES */}
        <div className="new-room-section">
          <h3>Room Images</h3>

          <p className="image-help">
            Upload up to 5 images. JPG, PNG or WEBP. Maximum 5 MB per image.
          </p>

          <label className="image-upload-box">
            <ImagePlus size={30} />

            <span>Click to upload room images</span>

            <small>{images.length}/5 images selected</small>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
              disabled={images.length >= 5}
            />
          </label>

          {/* IMAGE PREVIEWS */}
          {previews.length > 0 && (
            <div className="image-preview-grid">
              {previews.map((preview, index) => (
                <div
                  className="image-preview-item"
                  key={`${preview.name}-${index}`}
                >
                  <img src={preview.url} alt={preview.name} />

                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove ${preview.name}`}
                  >
                    <X size={16} />
                  </button>

                  <small>{preview.name}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ERROR AND SUCCESS */}
        {error && <div className="form-error">{error}</div>}

        {success && <div className="form-success">{success}</div>}

        {/* ACTION BUTTONS */}
        <div className="new-room-actions">
          <Link to="/rooms" className="cancel-room-btn">
            Cancel
          </Link>

          <button type="submit" className="save-room-btn" disabled={loading}>
            <Upload size={18} />
            {loading ? "Saving Room..." : "Save Room"}
          </button>
        </div>
      </form>
    </div>
  );
}
