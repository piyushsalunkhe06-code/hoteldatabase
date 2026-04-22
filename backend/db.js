// db.js — MySQL connection pool using mysql2
// Change credentials in .env file

const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'hotel_management',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0
});

// Export promise-based pool for async/await usage
module.exports = pool.promise();
