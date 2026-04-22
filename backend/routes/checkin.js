// routes/checkin.js — Check-in management

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all check-ins
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ci.*, c.Name AS Customer_Name, b.Room_no, b.CO_date
      FROM CHECK_IN ci
      JOIN BOOKING  b ON ci.B_id = b.B_id
      JOIN CUSTOMER c ON ci.C_id = c.C_id
      ORDER BY ci.Date DESC, ci.Time DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET bookings that are ready for check-in (not yet checked in)
router.get('/pending', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.B_id, b.C_id, b.Room_no, b.CI_date, b.CO_date,
             c.Name AS Customer_Name
      FROM BOOKING b
      JOIN CUSTOMER c ON b.C_id = c.C_id
      WHERE b.B_id NOT IN (SELECT B_id FROM CHECK_IN)
      ORDER BY b.CI_date
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — perform check-in
router.post('/', async (req, res) => {
  const { B_id, C_id } = req.body;
  if (!B_id || !C_id) return res.status(400).json({ error: 'B_id and C_id are required' });

  const now  = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];

  try {
    await db.query(
      'INSERT INTO CHECK_IN (B_id, C_id, Date, Time) VALUES (?, ?, ?, ?)',
      [B_id, C_id, date, time]
    );
    res.status(201).json({ message: 'Checked in successfully', date, time });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
