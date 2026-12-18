# ByteGuard Academy

ByteGuard Academy is an offline-first, game-like cybersecurity learning platform with browser-sandboxed simulations, 6-language support (EN, TR, FR, DE, ES, RU), and a server-authoritative anti-cheat backend.

It consists of two parts:
- **`app/`** — The React + Vite Progressive Web App (interface, lessons, labs, CTF chains, crisis drills, and duels).
- **`server/`** — The Node.js + built-in SQLite backend (accounts, cloud sync, leaderboards, live duels, and server-side score/anti-cheat validation). Data is stored locally in `server/data/byteguard.db` (created automatically on first start).

## Documentation
- [Project Abstract & Technical Documentation (English PDF)](docs/ByteGuard_Project_Abstract_and_Documentation.pdf)
- [Proje Özeti ve Teknik Dokümantasyon (Türkçe PDF)](docs/ByteGuard_Proje_Ozeti_ve_Teknik_Dokumantasyon.pdf)

---

## Quick Start (Recommended)

1. **Extract the zip** (right-click → *Extract All*). Do not run the launchers from inside the zip preview.
2. **Launch ByteGuard:**
   - **Windows:** Double-click **`start-windows.bat`** *(if Windows SmartScreen appears, click More info → Run anyway)*.
   - **macOS / Linux:** Double-click **`start-mac.command`** *(on macOS the first time: right-click → Open, then Open)*.
3. **Automatic first-time setup (needs internet once):**
   - If **Node.js 22.12+** is not installed on your computer, the launcher automatically downloads a portable copy of the latest **Node.js LTS** into a local `.node` folder (no admin rights required).
   - It then installs the required packages (`npm install`) for `server/` and `app/` (takes 1–2 minutes the first time; subsequent starts are instant).
4. **Use the app:** Your browser opens automatically at **http://localhost:3001**.
   - Click **Create an account** to start (all accounts and progress stay strictly on your local computer).
   - Keep the terminal window(s) open while using ByteGuard; close them to stop the app.

---

## Manual Start (Terminal)

Requires **Node.js 22.12 or newer**. Open two terminals in the extracted folder:

**Terminal 1 — Backend server (port 3003):**
```bash
cd server
npm install
npm start
```

**Terminal 2 — Frontend web app (port 3001):**
```bash
cd app
npm install
npm run dev
```

Then open **http://localhost:3001** in your browser.

---

## Running Automated Security & Verification Tests

To reproduce the backend security, authentication, CSRF, rate-limiting, and anti-cheat test suite:

```bash
cd server
npm test
```

Other useful commands:
- `cd app && npm run build` — Build the production PWA bundle into `app/dist`.
- `cd app && npm run preview` — Preview the production build at `http://localhost:3002`.

---

## Key Features to Explore

- **Two Learning Tracks:** *Track 0 (Everyday Safety)* for general digital hygiene and *Track 1 (Professional Path)* covering Foundations, Network Security, Application Security, IAM, Cloud, Cryptography, GRC, Incident Response, Emerging Tech, and a Capstone.
- **Interactive Practice:** 12 browser-sandboxed defensive labs, 12 multi-tier CTF chains with an in-browser decoder, 53 multi-stage *Daily Zero-Day Crisis* scenarios, and *Phish or Legit?* drills.
- **Multiplayer & Motivation:** Ghost Duels (`/#/duels`), Live Duels (`/#/live`), Weekly Leagues, and Red Team vs. Blue Team competitions — all validated server-side against tampering.
- **6 Languages & Accessibility:** Instant switching between English, Turkish, French, German, Spanish, and Russian, plus light/dark themes and dyslexia-friendly font options.
- **Accounts & Admin Panel:**
  - The **first account** created on a fresh server is automatically granted admin privileges (`/#/admin`) with anonymized class statistics.
  - Every account receives a one-time **recovery code** at sign-up for offline password resets. Optional SMTP e-mail settings can be configured by copying `server/.env.example` to `server/.env`.
