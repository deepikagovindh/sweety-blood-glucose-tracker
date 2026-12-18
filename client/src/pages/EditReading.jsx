
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function EditReading() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    reading_date: "",
    time_slot: "Morning",
    value: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchReading = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/readings",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const reading = response.data.find(
          (item) => String(item.id) === id
        );

        if (!reading) {
          setError("Reading not found.");
          return;
        }

        setFormData({
          reading_date: String(reading.reading_date).slice(0, 10),
          time_slot: reading.time_slot,
          value: reading.value
        });
      } catch (err) {
        setError("Unable to load reading.");
      } finally {
        setLoading(false);
      }
    };

    fetchReading();
  }, [id, token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await axios.put(
        `http://localhost:5000/api/readings/${id}`,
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

      alert("Reading updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update reading."
      );
    }
  };

  if (loading) return <p>Loading reading...</p>;

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Edit Reading</h1>
        <p>Update your blood glucose reading</p>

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
          value={formData.value}
          onChange={(e) =>
            setFormData({
              ...formData,
              value: e.target.value
            })
          }
          required
        />

        <button type="submit">Update Reading</button>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          style={{ marginTop: "10px", background: "#718096" }}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditReading;
