// server.js — Express application entry point
// Mounts all route modules and starts the HTTP server

const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors());                         // Allow cross-origin from React (port 5173)
app.use(express.json());                 // Parse JSON request bodies

// ── Route Imports ───────────────────────────────────────────
const customerRoutes  = require('./routes/customers');
const roomRoutes      = require('./routes/rooms');
const staffRoutes     = require('./routes/staff');
const bookingRoutes   = require('./routes/bookings');
const checkinRoutes   = require('./routes/checkin');
const checkoutRoutes  = require('./routes/checkout');
const paymentRoutes   = require('./routes/payment');
const foodRoutes      = require('./routes/food');
const serviceRoutes   = require('./routes/services');
const amenityRoutes   = require('./routes/amenities');

// ── Route Mounting ──────────────────────────────────────────
app.use('/api/customers',  customerRoutes);
app.use('/api/rooms',      roomRoutes);
app.use('/api/staff',      staffRoutes);
app.use('/api/bookings',   bookingRoutes);
app.use('/api/checkin',    checkinRoutes);
app.use('/api/checkout',   checkoutRoutes);
app.use('/api/payment',    paymentRoutes);
app.use('/api/food',       foodRoutes);
app.use('/api/services',   serviceRoutes);
app.use('/api/amenities',  amenityRoutes);

// ── Health Check ────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Hotel Management System API is running!' });
});

// ── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

// ── Start Server ────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
