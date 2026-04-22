// routes/staff.js — CRUD for STAFF table

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all staff
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT s.*, h.Name as Hotel_Name FROM STAFF s JOIN HOTEL h ON s.H_id = h.H_id ORDER BY s.Staff_id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — create staff
router.post('/', async (req, res) => {
  const { Name, Role, Salary, Phone, Join_date, H_id } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO STAFF (Name, Role, Salary, Phone, Join_date, H_id) VALUES (?, ?, ?, ?, ?, ?)',
      [Name, Role, Salary, Phone, Join_date, H_id]
    );
    res.status(201).json({ message: 'Staff added', Staff_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — update staff
router.put('/:id', async (req, res) => {
  const { Name, Role, Salary, Phone, Join_date, H_id } = req.body;
  try {
    await db.query(
      'UPDATE STAFF SET Name=?, Role=?, Salary=?, Phone=?, Join_date=?, H_id=? WHERE Staff_id=?',
      [Name, Role, Salary, Phone, Join_date, H_id, req.params.id]
    );
    res.json({ message: 'Staff updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE staff
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM STAFF WHERE Staff_id = ?', [req.params.id]);
    res.json({ message: 'Staff deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
