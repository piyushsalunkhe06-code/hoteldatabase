// routes/checkout.js — Check-out management

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all check-outs
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT co.*, c.Name AS Customer_Name, b.Room_no
      FROM CHECK_OUT co
      JOIN BOOKING  b  ON co.B_id = b.B_id
      JOIN CUSTOMER c  ON b.C_id  = c.C_id
      ORDER BY co.Date DESC, co.Time DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET bookings that are checked-in but not yet checked out
router.get('/pending', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ci.B_id, ci.C_id, ci.Date AS CI_Date, b.Room_no, b.CO_date,
             c.Name AS Customer_Name
      FROM CHECK_IN ci
      JOIN BOOKING  b ON ci.B_id = b.B_id
      JOIN CUSTOMER c ON ci.C_id = c.C_id
      WHERE ci.B_id NOT IN (SELECT B_id FROM CHECK_OUT)
      ORDER BY ci.Date
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — perform check-out and free the room
router.post('/', async (req, res) => {
  const { B_id } = req.body;
  if (!B_id) return res.status(400).json({ error: 'B_id is required' });

  const now  = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Insert checkout record
    await conn.query(
      'INSERT INTO CHECK_OUT (B_id, Date, Time) VALUES (?, ?, ?)',
      [B_id, date, time]
    );

    // Free the room
    const [bookingRows] = await conn.query('SELECT Room_no FROM BOOKING WHERE B_id=?', [B_id]);
    if (bookingRows.length) {
      await conn.query(
        "UPDATE ROOM SET Status='Available' WHERE Room_no=?",
        [bookingRows[0].Room_no]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Checked out successfully', date, time });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
