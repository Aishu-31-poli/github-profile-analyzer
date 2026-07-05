// src/config/db.js
// Sets up a reusable MySQL connection pool (promise-based) using mysql2.
// A pool is preferred over a single connection because it automatically
// handles multiple simultaneous requests and reconnects dropped connections.

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Quick sanity check on startup so failures are obvious instead of silent.
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    connection.release();
  } catch (err) {
    console.error('❌ Unable to connect to MySQL:', err.message);
  }
}

module.exports = { pool, testConnection };
