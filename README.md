# Digital Vyapari v2.0 (React + Node/Express + PostgreSQL)

A modern **React + Vite** web application backed by **Node.js + Express + PostgreSQL** — designed so you can inspect and manage all tables (`users`, `farmer_data`, `orders`) directly in **DBeaver** or **pgAdmin**.

**Live demo:** https://sahiltikande.github.io/Digital-Vyapari/ (GitHub Pages, Demo Mode: sample data stays in your browser; real accounts need the API and PostgreSQL running locally). Rebuild it with `npm run build:pages`; the output in `dist-pages/` is published on the `gh-pages` branch.

The original JavaFX + Firebase desktop version is kept at the git tag `v1-javafx`.

## Features

- **Role-based portals** — Separate **Vyapari** and **Shopkeeper** accounts with `scrypt` password hashing and signed session tokens
- **Vyapari Dashboard** — KPI cards, stock bar chart, smart insights, recent entries, and low-stock alerts
- **New Supply Entry** — Farmer & produce form with live total summary, validation, and **PDF invoice download** (`jsPDF`)
- **Inventory** — Searchable, category-filtered, sortable table with **CSV export**
- **Marketplace** — Responsive produce grid with category chips, search, and **PostgreSQL transactional order placement** (`SELECT ... FOR UPDATE`)
- **Orders** — Status filter chips with counts, search, sortable table, **CSV export**, and status updates for Vyaparis (`Pending` / `Completed` / `Cancelled`)
- **Analytics** — Value pie chart, stock by category bar chart, top produce chart, and ranked cards
- **About** — Product overview, features, team cards, and tech stack
- **Light & Dark Mode** — Persisted theme toggle in the sidebar
- **Demo Mode** — Optional local browser mode (`localStorage`) for instant offline exploration

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js            # Proxies /api to http://127.0.0.1:4000
├── .env.example              # Copy to .env and set your PostgreSQL password
├── public/assets/images/     # front_welcome.jpg, logo.jpg, sahil.png, gaurav.jpg, kiran.jpg
├── server/
│   ├── config.js             # Env config (PostgreSQL, API_PORT, JWT_SECRET)
│   ├── schema.sql            # PostgreSQL schema (users, farmer_data, orders)
│   ├── db.js                 # Auto-creates database & runs schema.sql
│   ├── auth.js               # scrypt password hashing + HMAC-SHA256 bearer tokens
│   ├── seed.js               # Optional sample data seeder
│   └── index.js              # Express REST API (/api/*) + static dist serving
└── src/                      # React frontend (Vite)
```

## Setup & Run

### 1. Configure `.env`

Copy `.env.example` to `.env` and fill in your local PostgreSQL password (and port if you use PG 18 or 16):

```env
PGHOST=127.0.0.1
PGPORT=5432        # PG 17: 5432 | PG 18: 5433 | PG 16: 5434
PGUSER=postgres
PGPASSWORD=YOUR_PASSWORD
PGDATABASE=digital_vyapari

API_PORT=4000
JWT_SECRET=a-long-random-secret
```

### 2. Install & initialize

```bash
npm install
npm run seed      # Optional: creates DB/tables and adds sample inventory & orders
```

### 3. Run backend + frontend

```bash
npm run dev:all   # Runs Express API (port 4000) + Vite (port 5173)
```

Or separately:

```bash
npm run server    # Terminal 1: API at http://127.0.0.1:4000
npm run dev       # Terminal 2: UI  at http://127.0.0.1:5173
```

## Connect in DBeaver

1. Start the server once (or run `npm run seed`) so the `digital_vyapari` database and tables are created automatically.
2. In **DBeaver**, click **New Database Connection → PostgreSQL**:
   - **Host:** `127.0.0.1`
   - **Port:** `5432` *(or whichever `PGPORT` you set in `.env`)*
   - **Database:** `digital_vyapari`
   - **Username:** `postgres`
   - **Password:** your PostgreSQL password
3. Click **Test Connection → Finish**. Expand **`digital_vyapari → Schemas → public → Tables`**:
   - `users`
   - `farmer_data`
   - `orders`

## Team

- **Sahil Tikande** — Main Developer (Backend & API)
- **Gaurav Kate** — Frontend Developer
- **Kiran Jathar** — Database Developer
