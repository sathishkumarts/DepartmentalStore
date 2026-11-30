# ARASU MALIGAI

Local grocery price search and management app with a Tamil public dashboard and password-protected admin page. Product data stays in local JSON files.

## Run on Windows

1. Install Python 3.10 or newer.
2. Double-click `start.bat`, or open PowerShell in this folder and run:

   ```powershell
   py -m venv .venv
   .venv\Scripts\python -m pip install -r requirements.txt
   .venv\Scripts\python app.py
   ```

3. Open <http://127.0.0.1:5000>.
4. Open **நிர்வாகி உள்நுழைவு** to manage prices. Initial password: `1234`; change it in Admin Settings.

First launch creates `data/products.json`, `data/settings.json`, and `data/search_stats.json`. Price edits make timestamped copies in `backups/`. The app listens on localhost only. For a persistent secret key, set `ARASU_SECRET_KEY` before starting.

## Search

Search by Tamil or English names, partial words, or Tanglish (Tamil written in English letters). For example, `paruppu`, `parup`, or `p` finds Tamil names such as **துவரம் பருப்பு** and **கடலை பருப்பு**. Admins can set an explicit Tanglish spelling for uncommon names. KG prices show calculated 500 g and 250 g amounts; other units show only their base price.

## Features

- Public live search, frequent products, current prices, updated time, and print layout.
- Admin login, add/edit, price history, archive/restore, stats, password change, JSON backup and validated restore.
- UTF-8 JSON storage with atomic writes and local backup copies.

Sample prices are demonstrations. Update them before using the app for shop operations. The system font stack has Tamil fallbacks, and core behavior works offline after Flask is installed.


## Display options

The public dashboard starts in English. Use the top header controls to switch to Tamil or toggle dark theme; your choices are saved in the browser. Product cards show the Tanglish name first and largest (for example, **Pacharisi** or **Thuvaram paruppu**), with Tamil and English names below. The print button creates a compact, table-style price sheet headed ARASU MALIGAI.


## Deploy on Vercel (shared online prices)

Vercel Functions use an ephemeral, read-only app filesystem. The JSON files remain the local/offline store and initial import; they cannot be the shared online database. This project uses PostgreSQL whenever `DATABASE_URL` (or `POSTGRES_URL`) is configured, and automatically creates its tables. On an empty database it imports the checked-in `data/products.json`, `settings.json`, and `search_stats.json` once. Existing database values are kept on later deployments.

1. In Vercel, open **Storage → Marketplace** and install a PostgreSQL provider such as Neon or Supabase, attached to this Vercel project.
2. Confirm the integration adds `DATABASE_URL` to the Vercel project's Production environment. Add `ARASU_SECRET_KEY` as a long random secret as well (recommended).
3. Redeploy. The first request initializes the tables and imports the current JSON seed only if the database has no data yet.
4. Open `/api/health`; it should return `{"ok":true,"storage":"postgres"}`. If it says `local-json`, the database environment variable was not attached.

All devices then read and update the same PostgreSQL data. Product search requests use fresh, non-cached API responses; an open dashboard refreshes the product list every 30 seconds. For a private local copy that shares online data, install the same `DATABASE_URL` and `ARASU_SECRET_KEY` environment variables on the local computer. Without a cloud database connection, the normal local JSON mode remains unchanged.

## Offline use on a phone or computer

Open the app online once so it can save the app shell and current product list, then use **Add to Home Screen** in the browser if desired. The public search screen can show the latest saved list and search by Tanglish, English, and Tamil while disconnected. When online again, it fetches the current shared prices. Admin changes require a connection so they can be written safely to the shared database.

## Vercel static assets

Static assets for the CDN live in `public/static`; the `static` folder is retained for local Flask use. `vercel.json` includes the HTML templates and JSON seed files in the Flask function and excludes the local virtual environment, generated backups, and duplicate local static assets.
