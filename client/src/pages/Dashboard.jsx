
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchReadings = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/readings",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setReadings(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load readings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchReadings();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reading?")) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5000/api/readings/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Reading deleted successfully!");
      fetchReadings();
    } catch (err) {
      alert("Unable to delete reading.");
    }
  };

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Sweety</h1>
          <p>Blood Glucose Tracker</p>
        </div>

        <div>
          <span>Welcome, {user.name || "User"}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-content">

        <div className="dashboard-title">
          <div>
            <h2>My Glucose Readings</h2>
            <p>Track and manage your daily readings.</p>
          </div>

          <div>
            <button onClick={() => navigate("/add-reading")}>
              + Add Reading
            </button>

            <button
              onClick={() => navigate("/reports")}
              style={{ marginLeft: "10px" }}
            >
              View Reports
            </button>
          </div>
        </div>

        {loading && <p>Loading readings...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <div className="reading-list">

            {readings.length === 0 ? (
              <p>No readings available. Add your first reading.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Glucose Value (mg/dL)</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {readings.map((reading) => (
                    <tr key={reading.id}>

                      <td>
                        {new Date(reading.reading_date).toLocaleDateString(
                          "en-GB",
                          {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric"
                          }
                        )}
                      </td>

                      <td>{reading.time_slot}</td>

                      <td>{reading.value}</td>

                      <td>
                        <button
                          onClick={() =>
                            navigate(`/edit-reading/${reading.id}`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(reading.id)}
                          style={{
                            marginLeft: "8px",
                            background: "#e34b4b"
                          }}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            )}

          </div>
        )}

      </main>
    </div>
  );
}

export default Dashboard;
