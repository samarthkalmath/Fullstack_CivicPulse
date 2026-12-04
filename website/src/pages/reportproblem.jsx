
import { useRef, useState } from "react";
import "./reportproblem.css";

function readPhotoAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result || file.size <= 200 * 1024) {
        resolve(result);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        } catch {
          resolve(result);
        }
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function ReportProblem({ onAddComplaint }) {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    city: "",
    area: "",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0] || null;
    setPhoto(file);
    setPhotoUrl(null);

    if (file) {
      const dataUrl = await readPhotoAsDataUrl(file);
      setPhotoUrl(dataUrl);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const resolvedPhotoUrl =
      photoUrl || (photo ? await readPhotoAsDataUrl(photo) : null);

    const complaintId = "CP" + Math.floor(10000 + Math.random() * 90000);
    const formattedDate = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const newComplaint = {
      id: complaintId,
      title: formData.title.trim(),
      category: formData.category,
      location: [formData.area.trim(), formData.city.trim()]
        .filter(Boolean)
        .join(", "),
      date: formattedDate,
      status: "Pending",
      approvalStatus: "Pending Approval",
      description: formData.description.trim(),
      photoName: photo ? photo.name : null,
      photoUrl: resolvedPhotoUrl,
    };

    if (onAddComplaint) {
      onAddComplaint(newComplaint);
    }

    alert(
      "Complaint submitted successfully!\nYour Complaint ID: " +
        complaintId
    );

    setFormData({
      title: "",
      category: "",
      city: "",
      area: "",
      description: "",
    });

    setPhoto(null);
    setPhotoUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="report-page">
      <div className="report-header">
        <span className="report-tag">CIVICPULSE / REPORT</span>
        <h1>Report a Problem</h1>
        <p>
          Help us make your city better. Tell us about the civic
          issue you are facing.
        </p>
      </div>

      <form className="report-card" onSubmit={handleSubmit}>
        <h2>Complaint Details</h2>
        <p className="form-subtitle">
          Please provide accurate information about the issue.
        </p>

        <div className="report-group">
          <label>Problem Title</label>
          <input
            type="text"
            name="title"
            placeholder="Example: Road damage near main road"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="report-group">
          <label>Problem Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Garbage">Garbage Overflow</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Street Light">Street Light Issue</option>
            <option value="Drainage">Drainage Problem</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="report-row">
          <div className="report-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              placeholder="Enter your city"
              value={formData.city}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-group">
            <label>Area / Locality</label>
            <input
              type="text"
              name="area"
              placeholder="Enter your area"
              value={formData.area}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="report-group">
          <label>Problem Description</label>
          <textarea
            name="description"
            placeholder="Explain the problem in detail..."
            rows="5"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="report-group">
          <label>Upload Problem Photo</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
          />
          {photo && (
            <p className="selected-photo">
              Selected: {photo.name}
            </p>
          )}
          {photoUrl && (
            <img
              src={photoUrl}
              alt={photo?.name || "Uploaded preview"}
              style={{
                marginTop: "8px",
                maxWidth: "240px",
                maxHeight: "150px",
                borderRadius: "8px",
                border: "1px solid #dce3ed",
                objectFit: "cover",
              }}
            />
          )}
        </div>

        <button type="submit" className="report-submit">
          Submit Complaint →
        </button>
      </form>
    </div>
  );
}

export default ReportProblem;
