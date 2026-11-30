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
