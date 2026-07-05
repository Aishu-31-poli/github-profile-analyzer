-- GitHub Profile Analyzer — database schema
-- Run this once against your MySQL server before starting the app.

CREATE DATABASE IF NOT EXISTS github_profile_analyzer
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE github_profile_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  username       VARCHAR(255) NOT NULL UNIQUE,
  name           VARCHAR(255),
  public_repos   INT DEFAULT 0,
  followers      INT DEFAULT 0,
  following      INT DEFAULT 0,
  bio            TEXT,
  company        VARCHAR(255),
  location       VARCHAR(255),
  blog           VARCHAR(500),
  created_at     DATETIME,
  profile_url    VARCHAR(500),
  avatar_url     VARCHAR(500),
  analysis_date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_username (username)
) ENGINE=InnoDB;
