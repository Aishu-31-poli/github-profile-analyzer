// src/server.js
// Entry point: sets up Express, middleware, routes, and starts the server.

require('dotenv').config();
const express = require('express');
const { testConnection } = require('./config/db');
const profileRoutes = require('./routes/profiles');

const app = express();

app.use(express.json());

// Simple health check — useful for confirming a deployment is live.
app.get('/', (req, res) => {
  res.json({
    message: 'GitHub Profile Analyzer API is running.',
    endpoints: [
      'POST /analyze/:username',
      'GET /profiles',
      'GET /profiles/:username',
    ],
  });
});

app.use('/', profileRoutes);

// Catch-all 404 for anything else.
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await testConnection();
});
