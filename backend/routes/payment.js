// routes/payment.js — Payment management

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all payments
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, b.Room_no, c.Name AS Customer_Name
      FROM PAYMENT  p
      JOIN BOOKING  b ON p.B_id = b.B_id
      JOIN CUSTOMER c ON b.C_id = c.C_id
      ORDER BY p.P_id DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — create payment record
router.post('/', async (req, res) => {
  const { Amount, T_id, Status, B_id } = req.body;
  if (!Amount || !B_id) return res.status(400).json({ error: 'Amount and B_id are required' });
  try {
    const [result] = await db.query(
      'INSERT INTO PAYMENT (Amount, T_id, Status, B_id) VALUES (?, ?, ?, ?)',
      [Amount, T_id || null, Status || 'Paid', B_id]
    );
    res.status(201).json({ message: 'Payment recorded', P_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — update payment status
router.put('/:id', async (req, res) => {
  const { Status } = req.body;
  try {
    await db.query('UPDATE PAYMENT SET Status=? WHERE P_id=?', [Status, req.params.id]);
    res.json({ message: 'Payment status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
