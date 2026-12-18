
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

function Reports() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const [daily, setDaily] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchReports = async () => {
    setLoading(true);
    setError("");

    try {
      const [dailyResponse, monthlyResponse, previousResponse] =
        await Promise.all([
          axios.get(
            `http://localhost:5000/api/reports/daily?date=${date}`,
            { headers }
          ),
          axios.get(
            "http://localhost:5000/api/reports/month-to-date",
            { headers }
          ),
          axios.get(
            "http://localhost:5000/api/reports/previous-month",
            { headers }
          )
        ]);

      setDaily(dailyResponse.data);
      setMonthly(monthlyResponse.data.summary);
      setPrevious(previousResponse.data.summary);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchReports();
  }, [date]);

  const SummaryCard = ({ title, data }) => (
    <div className="summary-card">
      <h3>{title}</h3>
      <div className="summary-grid">
        <p>Highest: <strong>{data?.highest ?? "-"}</strong></p>
        <p>Lowest: <strong>{data?.lowest ?? "-"}</strong></p>
        <p>Average: <strong>{data?.average ?? "-"}</strong></p>
        <p>Total readings: <strong>{data?.count ?? 0}</strong></p>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Sweety</h1>
          <p>Blood Glucose Reports</p>
        </div>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-content">
        <h2>Glucose Reports</h2>

        <div className="report-date">
          <label>Select Date: </label>
          <input
            type="date"
            value={date}
            max={new Date().toLocaleDateString("en-CA")}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {loading && <p>Loading reports...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && daily && (
          <>
            <SummaryCard
              title="Daily Summary"
              data={daily.summary}
            />

            <SummaryCard
              title="Month-to-Date Summary"
              data={monthly}
            />

            <SummaryCard
              title="Previous Month Summary"
              data={previous}
            />

            <div className="summary-card">
              <h3>Daily Glucose Readings</h3>

              {daily.readings.length === 0 ? (
                <p>No readings available for this date.</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={daily.readings}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time_slot" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3578c8" />
                    </BarChart>
                  </ResponsiveContainer>

                  <table>
                    <thead>
                      <tr>
                        <th>Time Slot</th>
                        <th>Value (mg/dL)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {daily.readings.map((reading) => (
                        <tr key={reading.id}>
                          <td>{reading.time_slot}</td>
                          <td>{reading.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Reports;
