# ByteGuard Academy

A Duolingo-style cybersecurity learning app for the InfoMatrix Belgium competition (software development category). It has two parts:

- **`app/`** — the website (React). Everything you see.
- **`server/`** — a small server for **accounts**: sign up, log in, and saving progress and Byte's look to the account, so they follow the learner to any device. It also makes the app icons in the learner's Byte colours. The data is kept in one file on this computer (`server/data/byteguard.db`).

When the server is running, learners must log in. Without it (for example the Netlify website, built with `VITE_API=off`) the app works as before: no accounts, progress only in the browser.

## Run it on a new computer

### The easy way (from the zip file)

1. Install **Node.js** (version 22.12 or newer): download the **LTS** version from https://nodejs.org and install it with the default options. This is the only thing you need to download.
2. Unzip the project (right-click → *Extract All*). Do not run it from inside the zip.
3. Double-click:
   - **`start-windows.bat`** on Windows (if Windows shows "Windows protected your PC", click *More info → Run anyway*);
   - **`start-mac.command`** on a Mac (the first time: right-click → *Open*, then *Open*).
4. The first start downloads the tools (about 200 MB, a few minutes, needs internet). Then the app opens at **http://localhost:3001**. On Windows a second window, *ByteGuard server*, opens too. Keep the windows open while you use the app; close them to stop.
5. The first time, click *Create an account*. The account only exists on this computer.

### With a terminal (or Git)

1. Install **Node.js 22.12 or newer**. **Git** is only needed if you clone the project instead of using a zip.
2. Get the project, in one of two ways:
   - **Git:** `git clone <the repository address>`
   - **A zip file:** unzip it. The zip should **not** contain the folders `app/node_modules` and `app/dist`. Those are made on each computer, and `node_modules` holds programs built for one operating system, so a copy from Windows can fail on a Mac.
3. Open **two** terminals.
   - In the `server` folder (accounts):

     ```
     npm install
     npm start
     ```

   - In the `app` folder (the website):

     ```
     npm install
     npm run dev
     ```

   `npm install` needs internet the first time (it downloads about 200 MB of tools).
4. Open **http://localhost:3001** (not 3003: that is the server, which the website talks to by itself).

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Makes the finished website in `app/dist` |
| `npm run preview` | Shows the finished, installable version at http://localhost:3002 |
| `npm run lint` | Checks the code for mistakes |
| `npm test` (inside `server`) | Runs the server's automatic checks |

The server needs no settings. To change one (port, how long a log-in lasts…), copy `server/.env.example` to `server/.env` and edit it.

## Things that do NOT travel with the code

Everything a person does in the app is saved **in their own browser** (localStorage), not in the project files:

- learning progress, XP, streaks, settings (with an account, progress and Byte's look are also kept in `server/data/byteguard.db` on the computer that runs the server; that file is not in Git or the zip);
- the **admin PIN** and every change made in the admin panel (`/#/admin`);
- problem reports.

To give admin changes to someone else (or to everyone), open *Admin → Backup and PIN → Download defaults.json* and put the file in `app/src/admin/defaults.json`. Progress can be moved with *Settings → Your data → Export / Import*.

## Where things are

| Folder / file | Contents |
|---|---|
| `app/src/content/en.json`, `tr.json` | Lesson cards and questions |
| `app/src/i18n/locales/*.json` | Interface text in 6 languages |
| `app/src/data/` | Course structure (`units.js`), labs, CTF, badges, careers… |
| `app/src/pages/`, `app/src/components/` | The screens |
| `app/src/admin/` | The admin panel and question pool |
| `app/src/learn/` | The circuit-board Learn page |
| `app/src/auth/`, `app/src/sync/`, `app/src/pages/AuthPage.jsx` | Log-in on the website, and saving progress to the account |
| `app/src/shared/` | Code used by both the website and the server (Byte's drawing, the form rules) |
| `server/` | The accounts server (`src/routes/` = what it answers, `src/schema.sql` = the database tables) |
| `AI_USAGE_LOG.md` | Record of every AI interaction (Responsible AI) |
| `CHANGES_2026-11-29.md` | Checklist of the changes made on 29 November |
