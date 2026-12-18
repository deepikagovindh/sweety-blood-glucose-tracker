
const pool = require("./config/db");
const bcrypt = require("bcrypt");

async function seedDatabase() {
  try {
    const passwordHash = await bcrypt.hash("Demo@12345", 10);

    const userResult = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      ["Demo User", "demo@sweety.com", passwordHash]
    );

    const userId = userResult.rows[0].id;

    const readings = [
      ["2026-12-15", "Morning", 110],
      ["2026-12-15", "After breakfast", 145],
      ["2026-12-16", "Morning", 105],
      ["2026-12-16", "After lunch", 138],
      ["2026-12-17", "Morning", 115],
      ["2026-12-17", "After dinner", 130]
    ];

    for (const [date, slot, value] of readings) {
      await pool.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO NOTHING`,
        [userId, date, slot, value]
      );
    }

    console.log("Sample data inserted successfully.");
    console.log("Demo email: demo@sweety.com");
    console.log("Demo password: Demo@12345");

  } catch (error) {
    console.error("Seed failed:", error.message);
  } finally {
    await pool.end();
  }
}

seedDatabase();
