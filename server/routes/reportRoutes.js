
const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../authMiddleware");

router.use(verifyToken);

// Helper function for report summary
async function getSummary(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT
       MAX(value) AS highest,
       MIN(value) AS lowest,
       ROUND(AVG(value)::numeric, 1) AS average,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date < $3`,
    [userId, startDate, endDate]
  );

  return result.rows[0];
}

// 1. DAILY REPORT
router.get("/daily", async (req, res) => {
  try {
    const { date } = req.query;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        message: "Please provide a valid date (YYYY-MM-DD)."
      });
    }

    const [year, month, day] = date.split("-").map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      return res.status(400).json({
        message: "Invalid date."
      });
    }

    const nextDate = new Date(year, month - 1, day + 1);
    const nextDateString =
      `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`;

    const summary = await getSummary(
      req.user.id,
      date,
      nextDateString
    );

    const readings = await pool.query(
      `SELECT id, reading_date, time_slot, value
       FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY
         CASE time_slot
           WHEN 'Morning' THEN 1
           WHEN 'After breakfast' THEN 2
           WHEN 'After lunch' THEN 3
           WHEN 'After dinner' THEN 4
         END`,
      [req.user.id, date]
    );

    res.json({
      report: "Daily Report",
      date,
      summary,
      readings: readings.rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to generate daily report."
    });
  }
});

// 2. MONTH-TO-DATE REPORT
router.get("/month-to-date", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         MAX(value) AS highest,
         MIN(value) AS lowest,
         ROUND(AVG(value)::numeric, 1) AS average,
         COUNT(*)::int AS count
       FROM readings
       WHERE user_id = $1
         AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::date
         AND reading_date <= CURRENT_DATE`,
      [req.user.id]
    );

    res.json({
      report: "Month-to-Date Report",
      summary: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to generate month-to-date report."
    });
  }
});

// 3. PREVIOUS MONTH REPORT
router.get("/previous-month", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         MAX(value) AS highest,
         MIN(value) AS lowest,
         ROUND(AVG(value)::numeric, 1) AS average,
         COUNT(*)::int AS count
       FROM readings
       WHERE user_id = $1
         AND reading_date >=
             (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::date
         AND reading_date <
             DATE_TRUNC('month', CURRENT_DATE)::date`,
      [req.user.id]
    );

    res.json({
      report: "Previous Month Report",
      summary: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to generate previous month report."
    });
  }
});

module.exports = router;
