// routes/customers.js — CRUD for CUSTOMER table

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all customers
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM CUSTOMER ORDER BY C_id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single customer
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM CUSTOMER WHERE C_id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — create customer
router.post('/', async (req, res) => {
  const { Name, Email, Mobile, ID_proof } = req.body;
  if (!Name || !Mobile) return res.status(400).json({ error: 'Name and Mobile are required' });
  try {
    const [result] = await db.query(
      'INSERT INTO CUSTOMER (Name, Email, Mobile, ID_proof) VALUES (?, ?, ?, ?)',
      [Name, Email, Mobile, ID_proof]
    );
    res.status(201).json({ message: 'Customer created', C_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — update customer
router.put('/:id', async (req, res) => {
  const { Name, Email, Mobile, ID_proof } = req.body;
  try {
    await db.query(
      'UPDATE CUSTOMER SET Name=?, Email=?, Mobile=?, ID_proof=? WHERE C_id=?',
      [Name, Email, Mobile, ID_proof, req.params.id]
    );
    res.json({ message: 'Customer updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE customer
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM CUSTOMER WHERE C_id = ?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
