// src/controllers/profileController.js
// Contains the actual logic for each route: talking to the GitHub API,
// and reading/writing rows in the `profiles` MySQL table.

const axios = require('axios');
const { pool } = require('../config/db');

const GITHUB_API_BASE = 'https://api.github.com/users';

// Build headers for the GitHub request. Adding a token (if present)
// raises the rate limit from 60/hour to 5000/hour — not required to work.
function githubHeaders() {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

/**
 * POST /analyze/:username
 * Fetches a GitHub user's public profile and saves/updates it in MySQL.
 */
async function analyzeProfile(req, res) {
  const { username } = req.params;

  try {
    const response = await axios.get(`${GITHUB_API_BASE}/${username}`, {
      headers: githubHeaders(),
    });

    const gh = response.data;

    const profileData = {
      username: gh.login,
      name: gh.name || null,
      public_repos: gh.public_repos || 0,
      followers: gh.followers || 0,
      following: gh.following || 0,
      bio: gh.bio || null,
      company: gh.company || null,
      location: gh.location || null,
      blog: gh.blog || null,
      created_at: gh.created_at ? new Date(gh.created_at) : null,
      profile_url: gh.html_url,
      avatar_url: gh.avatar_url,
    };

    // Upsert: insert a new row, or update the existing one if this
    // username was already analyzed before (keeps the table deduplicated).
    const sql = `
      INSERT INTO profiles
        (username, name, public_repos, followers, following, bio, company,
         location, blog, created_at, profile_url, avatar_url, analysis_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        public_repos = VALUES(public_repos),
        followers = VALUES(followers),
        following = VALUES(following),
        bio = VALUES(bio),
        company = VALUES(company),
        location = VALUES(location),
        blog = VALUES(blog),
        created_at = VALUES(created_at),
        profile_url = VALUES(profile_url),
        avatar_url = VALUES(avatar_url),
        analysis_date = NOW()
    `;

    await pool.execute(sql, [
      profileData.username,
      profileData.name,
      profileData.public_repos,
      profileData.followers,
      profileData.following,
      profileData.bio,
      profileData.company,
      profileData.location,
      profileData.blog,
      profileData.created_at,
      profileData.profile_url,
      profileData.avatar_url,
    ]);

    const [rows] = await pool.execute(
      'SELECT * FROM profiles WHERE username = ?',
      [profileData.username]
    );

    return res.status(201).json({
      success: true,
      message: `Profile for '${username}' analyzed and saved.`,
      data: rows[0],
    });
  } catch (err) {
    if (err.response && err.response.status === 404) {
      return res.status(404).json({
        success: false,
        message: `GitHub user '${username}' not found.`,
      });
    }

    console.error('analyzeProfile error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong while analyzing the profile.',
    });
  }
}

/**
 * GET /profiles
 * Returns every profile that has been analyzed so far.
 */
async function getAllProfiles(req, res) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM profiles ORDER BY analysis_date DESC'
    );
    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('getAllProfiles error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch profiles.' });
  }
}

/**
 * GET /profiles/:username
 * Returns a single previously-analyzed profile from the database.
 */
async function getProfileByUsername(req, res) {
  const { username } = req.params;

  try {
    const [rows] = await pool.execute(
      'SELECT * FROM profiles WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No stored analysis found for '${username}'. Try POST /analyze/${username} first.`,
      });
    }

    return res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('getProfileByUsername error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
}

module.exports = { analyzeProfile, getAllProfiles, getProfileByUsername };
