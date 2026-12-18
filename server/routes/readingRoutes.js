
const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../authMiddleware");

router.use(verifyToken);

const allowedSlots = [
  "Morning",
  "After breakfast",
  "After lunch",
  "After dinner"
];

// Validate reading details
function validateReading(reading_date, time_slot, value) {
  if (!reading_date || !time_slot || value === undefined || value === "") {
    return "All fields are required.";
  }

  if (!allowedSlots.includes(time_slot)) {
    return "Invalid time slot.";
  }

  if (
    !Number.isInteger(value) ||
    value < 40 ||
    value > 600
  ) {
    return "Value must be a whole number between 40 and 600.";
  }

  if (
    typeof reading_date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
  ) {
    return "Invalid reading date.";
  }

  const [year, month, day] = reading_date.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "Invalid reading date.";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date > today) {
    return "Future dates are not allowed.";
  }

  return null;
}

// 1. ADD READING
router.post("/", async (req, res) => {
  try {
    const { reading_date, time_slot, value } = req.body;

    const validationError = validateReading(
      reading_date,
      time_slot,
      value
    );

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const result = await pool.query(
      `INSERT INTO readings
       (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, reading_date, time_slot, value]
    );

    res.status(201).json({
      message: "Reading added successfully.",
      reading: result.rows[0]
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date."
      });
    }

    console.error(error);
    res.status(500).json({
      message: "Unable to add reading."
    });
  }
});

// 2. VIEW ALL READINGS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, id DESC`,
      [req.user.id]
    );

    res.status(200).json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to fetch readings."
    });
  }
});

// 3. UPDATE READING
router.put("/:id", async (req, res) => {
  try {
    const { reading_date, time_slot, value } = req.body;

    const validationError = validateReading(
      reading_date,
      time_slot,
      value
    );

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [
        reading_date,
        time_slot,
        value,
        req.params.id,
        req.user.id
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Reading not found."
      });
    }

    res.status(200).json({
      message: "Reading updated successfully.",
      reading: result.rows[0]
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date."
      });
    }

    console.error(error);
    res.status(500).json({
      message: "Unable to update reading."
    });
  }
});

// 4. DELETE READING
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Reading not found."
      });
    }

    res.status(200).json({
      message: "Reading deleted successfully."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to delete reading."
    });
  }
});

module.exports = router;
