// routes/services.js — Service catalog and booking-service assignments

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all services
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM SERVICE ORDER BY S_No');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — add service
router.post('/', async (req, res) => {
  const { S_Type, Cost, S_Name } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO SERVICE (S_Type, Cost, S_Name) VALUES (?, ?, ?)',
      [S_Type, Cost, S_Name]
    );
    res.status(201).json({ message: 'Service added', S_No: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE service
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM SERVICE WHERE S_No=?', [req.params.id]);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── BOOKING_SERVICE ──────────────────────────────────────────

// GET services for a specific booking
router.get('/booking/:b_id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.* FROM BOOKING_SERVICE bs
      JOIN SERVICE s ON bs.S_No = s.S_No
      WHERE bs.B_id = ?
    `, [req.params.b_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — assign service to booking
router.post('/booking', async (req, res) => {
  const { B_id, S_No } = req.body;
  try {
    await db.query(
      'INSERT IGNORE INTO BOOKING_SERVICE (B_id, S_No) VALUES (?, ?)',
      [B_id, S_No]
    );
    res.status(201).json({ message: 'Service assigned to booking' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
