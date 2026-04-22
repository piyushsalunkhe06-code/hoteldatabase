// routes/food.js — Menu items and food orders

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// ── MENU ────────────────────────────────────────────────────

// GET all menu items
router.get('/menu', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM MENU_ITEM ORDER BY Category, Item_Name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — add menu item
router.post('/menu', async (req, res) => {
  const { Item_Name, Price, Category } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO MENU_ITEM (Item_Name, Price, Category) VALUES (?, ?, ?)',
      [Item_Name, Price, Category]
    );
    res.status(201).json({ message: 'Menu item added', Item_ID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── FOOD ORDERS ─────────────────────────────────────────────

// GET all food orders
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT fo.*, c.Name AS Customer_Name, b.Room_no
      FROM FOOD_ORDER fo
      JOIN BOOKING  b ON fo.B_id = b.B_id
      JOIN CUSTOMER c ON b.C_id  = c.C_id
      ORDER BY fo.Order_No DESC
    `);

    // Attach items to each order
    for (const order of orders) {
      const [items] = await db.query(`
        SELECT foi.Quantity, mi.Item_Name, mi.Price, mi.Category
        FROM FOOD_ORDER_ITEMS foi
        JOIN MENU_ITEM mi ON foi.Item_ID = mi.Item_ID
        WHERE foi.Order_No = ?
      `, [order.Order_No]);
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — place food order
// Body: { B_id, items: [{ Item_ID, Quantity }] }
router.post('/orders', async (req, res) => {
  const { B_id, items } = req.body;
  if (!B_id || !items || !items.length)
    return res.status(400).json({ error: 'B_id and items are required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Calculate total
    let total = 0;
    for (const item of items) {
      const [rows] = await conn.query('SELECT Price FROM MENU_ITEM WHERE Item_ID=?', [item.Item_ID]);
      if (rows.length) total += rows[0].Price * (item.Quantity || 1);
    }

    // Create food order
    const [orderResult] = await conn.query(
      'INSERT INTO FOOD_ORDER (B_id, T_Amount) VALUES (?, ?)',
      [B_id, total]
    );
    const Order_No = orderResult.insertId;

    // Insert order items
    for (const item of items) {
      await conn.query(
        'INSERT INTO FOOD_ORDER_ITEMS (Order_No, Item_ID, Quantity) VALUES (?, ?, ?)',
        [Order_No, item.Item_ID, item.Quantity || 1]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Food order placed', Order_No, T_Amount: total });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// PUT — update order status
router.put('/orders/:id/status', async (req, res) => {
  const { Order_Status } = req.body;
  try {
    await db.query('UPDATE FOOD_ORDER SET Order_Status=? WHERE Order_No=?',
      [Order_Status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
