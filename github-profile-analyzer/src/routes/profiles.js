// src/routes/profiles.js
// Maps HTTP methods + paths to controller functions.
// Keeping routes separate from logic (controllers) makes the app easier to extend/test.

const express = require('express');
const router = express.Router();
const {
  analyzeProfile,
  getAllProfiles,
  getProfileByUsername,
} = require('../controllers/profileController');

router.post('/analyze/:username', analyzeProfile);
router.get('/profiles', getAllProfiles);
router.get('/profiles/:username', getProfileByUsername);

module.exports = router;
