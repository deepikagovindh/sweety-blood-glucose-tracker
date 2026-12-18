
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddReading() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    reading_date: new Date().toLocaleDateString("en-CA"),
    time_slot: "Morning",
    value: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/readings",
        {
          ...formData,
          value: Number(formData.value)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Reading added successfully!");
      navigate("/dashboard");

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add reading."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Add Reading</h1>
        <p>Enter your blood glucose reading</p>

        {error && <div className="error-message">{error}</div>}

        <label>Reading Date</label>
        <input
          type="date"
          value={formData.reading_date}
          max={new Date().toLocaleDateString("en-CA")}
          onChange={(e) =>
            setFormData({
              ...formData,
              reading_date: e.target.value
            })
          }
          required
        />

        <label>Time Slot</label>
        <select
          value={formData.time_slot}
          onChange={(e) =>
            setFormData({
              ...formData,
              time_slot: e.target.value
            })
          }
        >
          <option>Morning</option>
          <option>After breakfast</option>
          <option>After lunch</option>
          <option>After dinner</option>
        </select>

        <label>Glucose Value (mg/dL)</label>
        <input
          type="number"
          min="40"
          max="600"
          step="1"
          placeholder="Enter value (40–600)"
          value={formData.value}
          onChange={(e) =>
            setFormData({
              ...formData,
              value: e.target.value
            })
          }
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Reading"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          style={{ marginTop: "10px", background: "#718096" }}
        >
          Back to Dashboard
        </button>
      </form>
    </div>
  );
}

export default AddReading;
