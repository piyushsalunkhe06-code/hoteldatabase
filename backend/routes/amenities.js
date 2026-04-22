// routes/amenities.js — Amenities CRUD + hotel-amenity assignments

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all amenities
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM AMENITIES ORDER BY A_ID');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — add amenity
router.post('/', async (req, res) => {
  const { A_Name, Description } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO AMENITIES (A_Name, Description) VALUES (?, ?)',
      [A_Name, Description]
    );
    res.status(201).json({ message: 'Amenity added', A_ID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE amenity
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM AMENITIES WHERE A_ID=?', [req.params.id]);
    res.json({ message: 'Amenity deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET amenities for a hotel
router.get('/hotel/:h_id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.* FROM HOTEL_AMENITIES ha
      JOIN AMENITIES a ON ha.A_ID = a.A_ID
      WHERE ha.H_id = ?
    `, [req.params.h_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
