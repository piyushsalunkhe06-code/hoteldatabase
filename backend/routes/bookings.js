// routes/bookings.js — Create and fetch bookings

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all bookings with customer & room info
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, c.Name AS Customer_Name, c.Mobile,
             r.Type AS Room_Type, r.Rate
      FROM BOOKING b
      JOIN CUSTOMER c ON b.C_id   = c.C_id
      JOIN ROOM     r ON b.Room_no = r.Room_no
      ORDER BY b.B_id DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — create booking and mark room as Booked
router.post('/', async (req, res) => {
  const { C_id, Room_no, B_date, CI_date, CO_date, Count } = req.body;
  if (!C_id || !Room_no || !CI_date || !CO_date)
    return res.status(400).json({ error: 'C_id, Room_no, CI_date, CO_date are required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Check room availability
    const [roomRows] = await conn.query(
      'SELECT Status FROM ROOM WHERE Room_no = ?', [Room_no]
    );
    if (!roomRows.length)       throw new Error('Room not found');
    if (roomRows[0].Status !== 'Available') throw new Error('Room is not available');

    // Insert booking
    const [result] = await conn.query(
      'INSERT INTO BOOKING (C_id, Room_no, B_date, CI_date, CO_date, Count) VALUES (?, ?, ?, ?, ?, ?)',
      [C_id, Room_no, B_date || new Date().toISOString().split('T')[0], CI_date, CO_date, Count || 1]
    );

    // Update room status
    await conn.query("UPDATE ROOM SET Status='Booked' WHERE Room_no=?", [Room_no]);

    await conn.commit();
    res.status(201).json({ message: 'Booking created', B_id: result.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// DELETE booking
router.delete('/:id', async (req, res) => {
  try {
    // Get room_no before deleting
    const [rows] = await db.query('SELECT Room_no FROM BOOKING WHERE B_id=?', [req.params.id]);
    if (rows.length) {
      await db.query("UPDATE ROOM SET Status='Available' WHERE Room_no=?", [rows[0].Room_no]);
    }
    await db.query('DELETE FROM BOOKING WHERE B_id=?', [req.params.id]);
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
