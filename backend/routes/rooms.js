// routes/rooms.js — CRUD for ROOM table

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all rooms (optional ?status=Available filter)
router.get('/', async (req, res) => {
  try {
    let query = 'SELECT r.*, h.Name as Hotel_Name FROM ROOM r JOIN HOTEL h ON r.H_id = h.H_id';
    const params = [];
    if (req.query.status) {
      query += ' WHERE r.Status = ?';
      params.push(req.query.status);
    }
    query += ' ORDER BY r.Room_no';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single room
router.get('/:room_no', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ROOM WHERE Room_no = ?', [req.params.room_no]);
    if (!rows.length) return res.status(404).json({ error: 'Room not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — create room
router.post('/', async (req, res) => {
  const { Room_no, Type, Rate, Status, Floor_no, H_id } = req.body;
  try {
    await db.query(
      'INSERT INTO ROOM (Room_no, Type, Rate, Status, Floor_no, H_id) VALUES (?, ?, ?, ?, ?, ?)',
      [Room_no, Type, Rate, Status || 'Available', Floor_no, H_id]
    );
    res.status(201).json({ message: 'Room created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — update room
router.put('/:room_no', async (req, res) => {
  const { Type, Rate, Status, Floor_no, H_id } = req.body;
  try {
    await db.query(
      'UPDATE ROOM SET Type=?, Rate=?, Status=?, Floor_no=?, H_id=? WHERE Room_no=?',
      [Type, Rate, Status, Floor_no, H_id, req.params.room_no]
    );
    res.json({ message: 'Room updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE room
router.delete('/:room_no', async (req, res) => {
  try {
    await db.query('DELETE FROM ROOM WHERE Room_no = ?', [req.params.room_no]);
    res.json({ message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
