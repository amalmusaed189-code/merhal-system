# Merhal – Saudi Tourism Website

CSC 305 team project (IAU, Semester 1 2026/2027). Implementation of FR01–FR15 as defined in the SRS, refined by the SDD (business rules FRxx.n) and the approved team decisions.

## Technology (decision 20)

| Layer | Technology |
|---|---|
| Presentation | HTML5, CSS3, Vanilla JavaScript (single page, hash routes) |
| Application | Node.js 24 LTS (also runs on newer versions), Express 5 |
| Data | MySQL 8.4, InnoDB, team schema `Merhal1` (19 tables, SDD 6.1), unchanged |
| Libraries | express, mysql2, argon2, express-session, express-mysql-session, express-validator, express-rate-limit, multer, helmet, file-type, sharp |

## Run on Windows (one command)

1. MySQL 8.4 must be running (Windows service) and Node.js must be installed.
2. Double-click **`start.bat`**.
   - First run only: it creates `.env` and opens it in Notepad. Write the MySQL root password in `DB_PASSWORD` and choose an administrator password (12–64 characters) in `ADMIN_PASSWORD`, save, close Notepad and double-click `start.bat` again.
   - It installs the libraries (`npm ci`, first run only), creates the database from `db/schema.sql` if it does not exist, creates the administrator account and loads the demo data (only when the database has no accounts yet), starts the server and opens http://localhost:3000.
3. Keep the black window open while using the site. `Ctrl+C` stops it.

Other files:
- `reset-database.bat` deletes all data and loads the demo data again.
- `backup-now.bat` makes a backup set immediately (the same as the automatic daily backup).
- `restore-backup.bat` restores the latest backup set (stop the website first).
- `run-tests.bat` runs the automated tests on a separate database `Merhal_test` and prints the line-coverage report (STS 5.8, target ≥ 75 %).

Manual commands: `npm run setup-db`, `npm start`, `npm test`, `npm run coverage`.

## Run on macOS or Linux

1. Install Node.js 24 LTS (or newer) and MySQL 8.4, and start MySQL.
2. In a terminal, inside this folder:
   ```
   cp .env.example .env        # then edit .env: DB_PASSWORD and ADMIN_PASSWORD
   npm ci --ignore-scripts
   npm run setup-db            # creates the database (if missing), admin account and demo data
   npm start                   # http://localhost:3000
   ```
3. `npm test` runs the automated tests and `npm run coverage` prints the coverage report (both use the separate database `Merhal_test`).

## Share the site from this computer (optional)

To let others open the site running on this computer, for example during a team review, use Cloudflare Tunnel:

1. Install it once: `winget install --id Cloudflare.cloudflared` (Windows) or `brew install cloudflared` (macOS).
2. In `.env` set `TRUST_PROXY=true` (each visitor is then counted separately in the login limit, FR02.3), then start the site.
3. In a second window run `cloudflared tunnel --url http://127.0.0.1:3000` and share the `https://….trycloudflare.com` link it prints.

The link works only while this computer, the site and the tunnel window are running, and it changes every time. Set `TRUST_PROXY=false` again when the tunnel is not used.

## Deploy online (Railway)

The repository contains `railway.json` (start command `npm run start:hosted`: database setup, then the server).

1. On railway.com create a project, add **Database > MySQL**, then add **GitHub Repository** (this repository).
2. In the web service, open **Variables > Raw Editor** and set:
   ```
   HOST=0.0.0.0
   HTTPS=true
   TRUST_PROXY=1
   NODE_ENV=production
   DB_HOST=${{MySQL.MYSQLHOST}}
   DB_PORT=${{MySQL.MYSQLPORT}}
   DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   DB_NAME=${{MySQL.MYSQLDATABASE}}
   DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
   ADMIN_USERNAME=admin_merhal
   ADMIN_PASSWORD=<12-64 characters>
   SEED_DEMO=true
   SESSION_SECRET=<at least 32 random characters>
   ```
3. **Settings > Networking > Generate Domain** gives the public `https://….up.railway.app` link.
4. Optional: add a **Volume** to the web service mounted at `/app/uploads` so uploaded images survive redeploys.

On the first start the 19 tables are created in the empty Railway database and the demo data is loaded. There is no `.env` file on the host; secrets live only in the Railway variables. The automatic daily backup is off there (no `BACKUP_KEY`, no `mysqldump`); the hosted database is separate from any local database.

## Demo accounts (demo data only)

All demo users have the password `MerhalDemo2026!`. The administrator uses `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`.

| Username | Type | Notes |
|---|---|---|
| sara_user, fahad_traveler, omar_explorer | Registered User | Sara has plans, favorites, requests, notifications |
| guide_noura, guide_khalid, guide_lama | Tour Guide | complete profiles, services, availability |
| new_guide | Tour Guide | profile not created yet (FR10 first-login flow) |
| rana_away | Registered User | deactivated by herself (reactivation on login) |
| blocked_user | Registered User | deactivated by the administrator |

## Backup and recovery (SDD 3.5.3, NFR-R02, NFR-R07)

- Every day at **02:00 Saudi time**, while the server is running, one backup set is created: a `mysqldump` of the database plus all uploaded images, compressed and encrypted (AES-256-GCM) with `BACKUP_KEY`.
- Sets are written to `BACKUP_DIR` (default `../merhal_backups`, outside the project folder). The latest **7** successful sets are kept; older sets are removed only after a new set succeeds. Each run is recorded in `backup-log.jsonl`.
- During the few seconds of a backup, changes through the website wait (HTTP 503 message) so the database and images match.
- Critical changes (account deletion/deactivation/reactivation, password resets, request status changes, content deletion, moderation) are also written to an encrypted recovery change log in `BACKUP_DIR/changes`.
- Restore: `restore-backup.bat` replaces the database and images, clears all sessions (everyone logs in again) and lists the critical changes recorded after the backup for manual reconciliation.
- **Keep a copy of `BACKUP_KEY` from `.env` in a safe place.** Without it the backups cannot be opened.
- `mysqldump.exe` is found in `C:\Program Files\MySQL\MySQL Server 8.4\bin`; set `MYSQL_BIN` in `.env` if MySQL is installed elsewhere.

## Folder structure

```
start.bat, reset-database.bat, run-tests.bat, backup-now.bat, restore-backup.bat   one-click scripts for Windows
.env.example          settings template (copied to .env; .env is never shared)
db/schema.sql         team schema (copy of Merhal_schema_clean.sql)
db/setup.js           creates database, administrator and demo data
db/seed-demo.js       demo data (Arabic content, Wikimedia Commons photos)
data/common-passwords.txt   SecLists 10k-most-common.txt (MIT licence)
src/server.js         starts the web server
src/app.js            Express app: security headers, sessions, CSRF, routes, static files
src/config.js         settings from .env and fixed business limits
src/db.js             MySQL connection pool and transaction helper
src/middleware/       session store, login/role checks, CSRF, error handler
src/lib/              passwords (Argon2id), validation, images, time, notifications, logs
src/modules/          one folder per SDD module:
   accounts/          FR01, FR02 (+ lifecycle.js: deactivate / reactivate / delete rules)
   discovery/         FR03, FR04
   plans/             FR05
   favorites/         FR06
   reviews/           FR07
   guides/            FR08 (search, public profiles)
   requests/          FR09 (+ scheduling.js: coverage, overlap, automatic rejection)
   guide/             FR10 - FR13 (profile, services, availability, received requests)
   admin/             FR14, FR15
   notifications/     in-app notifications
src/tasks.js          background jobs (automatic rejection every minute, clean-up, daily backup)
src/backup.js         backup set creation, retention and schedule (db/backup.js, db/restore.js run it by hand)
public/               web pages: index.html, css/, js/ (core, ui, i18n, views per user type), img/
.prettierrc.json      code formatting settings (Prettier) used for the front-end files
tests/                automated tests (node:test) with a separate test database
uploads/images/       uploaded images (created at run time)
logs/                 technical logs, kept 30 days
```

## API overview (all under `/api`, JSON)

Every request that changes data needs the `X-CSRF-Token` header (token from `GET /api/session`). Role checks are done on the server for every route.

| Area | Routes | Who |
|---|---|---|
| Session and accounts (FR01, FR02) | `GET /session`, `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/reactivate`, `GET /account`, `POST /account/deactivate`, `/account/delete` | guest / logged in |
| Discovery (FR03, FR04) | `GET /cities`, `/cities/:id`, `/content/:id`, `/search`, `/languages` | everyone |
| Travel plans (FR05) | `GET, POST /plans`, `GET, PUT, DELETE /plans/:id`, `POST /plans/:id/items`, `PATCH, DELETE /plans/:id/items/:itemId` | user |
| Favorites (FR06) | `GET, POST /favorites`, `DELETE /favorites/:contentId` | user |
| Reviews (FR07) | `PUT, DELETE /content/:id/review`, `DELETE /content/:id/review/text` | user |
| Guides and requests (FR08, FR09) | `GET /guides`, `/guides/:id`, `POST /requests`, `GET /my-requests`, `POST /my-requests/:id/cancel` | everyone / user |
| Guide area (FR10 - FR13) | `GET /guide/dashboard`, `GET, PUT /guide/profile`, `GET, POST /guide/services`, `PUT, DELETE /guide/services/:id`, `GET, POST /guide/availability`, `PUT, DELETE /guide/availability/:id`, `GET /guide/requests`, `POST /guide/requests/:id/accept`, `/reject` | tour guide |
| Administration (FR14, FR15) | `GET /admin/summary`, `GET, POST /admin/accounts`, `PATCH /admin/accounts/:id/username`, `POST /admin/accounts/:id/reset-password`, `/deactivate`, `/reactivate`, `DELETE /admin/accounts/:id`, `GET, POST /admin/cities`, `PUT, DELETE /admin/cities/:id`, `GET, POST /admin/content`, `GET, PUT, DELETE /admin/content/:id`, `GET /admin/reviews`, `POST /admin/reviews/:id/remove-text`, `GET /admin/moderation` | administrator |
| Notifications | `GET /notifications`, `/notifications/unread-count`, `POST /notifications/:id/read`, `/notifications/read-all` | logged in |

Errors are returned as `{ "error": { "code", "params", "fields" } }`; the page shows the message in the chosen language. Server errors never include SQL or stack traces (decision 33).

## Documented deviations

| Item | Implementation | Reason |
|---|---|---|
| Secure cookie flag | On only when `HTTPS=true` | The local demo runs on http://localhost; browsers drop Secure cookies there. Set `HTTPS=true` on an HTTPS server. |
| Availability coverage | A request may be covered by one period or consecutive periods without gaps | SDD FR09.5 / FR12.5 and STS TC-65(b); decision 13 mentions a single period (conflict left to the team). |
| Content language | Stored in Arabic; interface in Arabic and English | Schema unchanged (amal, 5 Dec 2026). |
| Backup scheduling and storage | Runs inside the Node.js server (only while it is running); stored in a separate folder, encrypted | SDD plans a Linux server with systemd and separate encrypted storage. On the Windows demo laptop, use another drive or USB disk for `BACKUP_DIR` where possible. |
| Notification text | Stored as a message key + values (JSON) in `notifications.message` | Shown in the reader's chosen language. |

Images: Wikimedia Commons photos with credits on the "Image credits" page; some original illustrations are marked as such.
