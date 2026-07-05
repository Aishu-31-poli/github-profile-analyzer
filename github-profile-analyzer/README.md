# GitHub Profile Analyzer

A Node.js + Express + MySQL API that fetches a GitHub user's public profile
data from the GitHub REST API and stores it for later lookup.

## Tech Stack
- Node.js + Express
- MySQL (via `mysql2`)
- Axios (for calling the GitHub API)
- dotenv (environment config)

## Endpoints

| Method | Endpoint              | Purpose                                 |
|--------|------------------------|------------------------------------------|
| POST   | `/analyze/:username`   | Fetch a GitHub profile and save/update it in MySQL |
| GET    | `/profiles`            | Get all analyzed profiles               |
| GET    | `/profiles/:username`  | Get one previously analyzed profile     |

### Stored fields
`username`, `name`, `public_repos`, `followers`, `following`, `bio`,
`company`, `location`, `blog`, `created_at`, `profile_url`, `avatar_url`,
`analysis_date`.

## Project Structure
```
github-profile-analyzer/
├── src/
│   ├── config/db.js              # MySQL connection pool
│   ├── controllers/profileController.js  # Business logic
│   ├── routes/profiles.js        # Route definitions
│   └── server.js                 # App entry point
├── schema.sql                    # Database schema
├── postman_collection.json       # Postman collection
├── .env.example
└── package.json
```

## Local Setup

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com/<your-username>/github-profile-analyzer.git
   cd github-profile-analyzer
   npm install
   ```

2. **Create the database**
   Run the schema against your local MySQL server:
   ```bash
   mysql -u root -p < schema.sql
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then fill in your MySQL credentials in `.env`. A `GITHUB_TOKEN` is optional
   but raises GitHub's rate limit from 60 to 5000 requests/hour.

4. **Run the server**
   ```bash
   npm run dev     # with nodemon, auto-restarts on changes
   # or
   npm start
   ```
   The API will be available at `http://localhost:3000`.

5. **Test it**
   ```bash
   curl -X POST http://localhost:3000/analyze/octocat
   curl http://localhost:3000/profiles
   curl http://localhost:3000/profiles/octocat
   ```
   Or import `postman_collection.json` into Postman.

## Deployment (Render example)

You'll need a hosted MySQL database since Render's own database offering is
Postgres. Free/cheap options: [Railway](https://railway.app) MySQL,
[Aiven](https://aiven.io) MySQL free tier, or [Clever Cloud](https://www.clever-cloud.com).

1. **Provision MySQL** on Railway/Aiven and run `schema.sql` against it
   (most providers give you a connection string and a web SQL console, or
   you can connect with the `mysql` CLI using the host/port/user they give you).
2. **Push this repo to GitHub.**
3. **Create a new Web Service on Render**
   - Connect your GitHub repo
   - Build command: `npm install`
   - Start command: `npm start`
   - Add environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`,
     `DB_PASSWORD`, `DB_NAME`, `GITHUB_TOKEN`) under the "Environment" tab,
     matching your hosted MySQL credentials.
4. Deploy. Render gives you a live URL like
   `https://github-profile-analyzer.onrender.com`.
5. Verify with:
   ```bash
   curl -X POST https://github-profile-analyzer.onrender.com/analyze/octocat
   ```

(Railway works the same way — create a MySQL plugin plus a service from your
repo, set the same env vars, and Railway auto-detects `npm start`.)

## Notes on design choices
- **Upsert on analyze**: re-analyzing a username updates the existing row
  instead of creating a duplicate, keyed on the unique `username` column.
- **Connection pooling**: `mysql2/promise`'s pool handles concurrent requests
  and reconnects safely, which is safer than one long-lived connection.
- **Error handling**: a GitHub 404 (user doesn't exist) is passed through as
  a 404 from this API; unexpected failures return a 500 with a generic message
  so internal errors aren't leaked to clients.
