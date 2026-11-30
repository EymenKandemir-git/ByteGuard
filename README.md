# ByteGuard Academy

A Duolingo-style cybersecurity learning app for the InfoMatrix Belgium competition (software development category). It runs fully in the browser: there is no server and no account.

## Run it on a new computer

### The easy way (from the zip file)

1. Install **Node.js** (version 22.12 or newer): download the **LTS** version from https://nodejs.org and install it with the default options. This is the only thing you need to download.
2. Unzip the project (right-click → *Extract All*). Do not run it from inside the zip.
3. Double-click:
   - **`start-windows.bat`** on Windows (if Windows shows "Windows protected your PC", click *More info → Run anyway*);
   - **`start-mac.command`** on a Mac (the first time: right-click → *Open*, then *Open*).
4. The first start downloads the tools (about 200 MB, a few minutes, needs internet). Then the app opens at **http://localhost:3001**. Keep the black window open while you use it; close it to stop.

### With a terminal (or Git)

1. Install **Node.js 22.12 or newer**. **Git** is only needed if you clone the project instead of using a zip.
2. Get the project, in one of two ways:
   - **Git:** `git clone <the repository address>`
   - **A zip file:** unzip it. The zip should **not** contain the folders `app/node_modules` and `app/dist`. Those are made on each computer, and `node_modules` holds programs built for one operating system, so a copy from Windows can fail on a Mac.
3. Open a terminal in the `app` folder and run:

   ```
   npm install
   npm run dev
   ```

   `npm install` needs internet the first time (it downloads about 200 MB of tools).
4. Open **http://localhost:3001**.

Other commands (inside `app`):

| Command | What it does |
|---|---|
| `npm run build` | Makes the finished website in `app/dist` |
| `npm run preview` | Shows the finished, installable version at http://localhost:3002 |
| `npm run lint` | Checks the code for mistakes |

## Things that do NOT travel with the code

Everything a person does in the app is saved **in their own browser** (localStorage), not in the project files:

- learning progress, XP, streaks, settings;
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
| `AI_USAGE_LOG.md` | Record of every AI interaction (Responsible AI) |
| `CHANGES_2026-11-29.md` | Checklist of the changes made on 29 November |
