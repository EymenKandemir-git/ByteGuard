# ByteGuard Academy

A game-like cybersecurity learning app for the InfoMatrix Belgium competition, with its own "circuit board" design (software development category). It has two parts:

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

## Accounts: forgotten passwords and admins

- **Reset by e-mail.** When the server has an e-mail account set up, *Log in → Forgot password?* asks for the e-mail address and sends a link that works once, for 30 minutes. To set it up, put these two lines in `server/.env` (this file is never in Git or the zip) and restart the server:

  ```
  SMTP_USER=your.address@gmail.com
  SMTP_PASSWORD=the 16-letter app password
  ```

  Use a Gmail **app password** (*Google account → Security → 2-Step Verification → App passwords*), not the normal Gmail password. Without these lines the app uses recovery codes only. Gmail sends at most about 500 e-mails a day, and the first ones may land in the spam folder.
- **Recovery code.** After signing up, the app shows a **recovery code** (like `AB3D-7KQP-9XYZ-M2TW`) once. Learners must write it down or download it. If they forget their password, *Log in → Forgot password?* asks for the e-mail, the recovery code and a new password. It works even when no e-mail is set up. Each code works once; a new one is shown right after.
- **Lost the code too?** While logged in, *Settings → Account → Make a new recovery code* gives a new one (it needs the password). The same place lets learners change their password.
- **Admins.** The **first account** made on a server is the admin. Only admins can open the admin panel (`/#/admin`), and their changes are saved **on the server for every learner**. To make someone else an admin, stop the server and run, in the `server` folder:

  ```
  npm run make-admin -- their@e-mail.com
  npm run make-admin -- their@e-mail.com --remove
  ```

  Without the server (`VITE_API=off`), the admin panel still uses a PIN saved in the browser.
- **Several devices.** A learner can use a phone and a computer with the same account. Each save says which version of the account it started from. If the other device saved in between, the website combines both (finished lessons, XP, gems, settings) instead of overwriting them. A tab that comes back into view downloads newer progress from the other device.
- **Class statistics.** *Admin → Statistics* shows totals over **every account** on the server: how many accounts there are, how many learned in the last 7 days, how well each unit goes and the 10 hardest questions. It shows no names.

## What learners study

- **Track 0: Everyday Safety.** Six units for everyone: accounts, scams, devices, home network, money and family.
- **Track 1: Professional Path.** 18 units grouped into security domains, each with a heading on the *Learn* page:
  - Foundations
  - Network Security
  - Application Security
  - Identity & Access Management
  - Cloud & Infrastructure Security
  - Cryptography & Data Protection
  - Governance, Risk & Compliance
  - Threat Intelligence & Incident Response
  - Emerging & Specialised Areas (AI, IoT, industrial systems, blockchain, insiders)
  - the Capstone project

  After Foundations, every domain opens, so learners can start with the one they like. Inside a domain, the units go in order. The capstone opens once everything else is done.
- **Where things are:** the list of units and steps is in `app/src/shared/course.js`. The lesson texts are in `app/src/content/<language>.json`, and the unit and domain names are in `app/src/i18n/locales/<language>.json`. A new unit also needs an icon (`app/src/data/unitThemes.js`) and a CV line (`app/src/data/interview.js`, plus `app/src/data/translations/`).

## Playing against other learners

These need the server. Without it (`VITE_API=off`), duels are played against Byte and the crisis works alone, without everyone's numbers.

- **Ghost Duels** (`/#/duels`). A *Phish or Legit?* race of 8 messages against the recorded run of another learner (their "ghost", shown as a second progress bar). More right answers wins; with the same number right, the faster run wins. After a duel, *Challenge a friend* gives a link: the friend plays the same 8 messages against that run. Random ghosts have no name; a shared link shows the sharer's display name. The server keeps the newest 2000 runs.
- **Live Duels** (`/#/live`, or *Play live* on the Ghost Duels page). The same race, but against a learner who is online **at the same time**: each player sees the other's progress bar move as they answer. *Find an opponent* plays the next learner who is looking (no names shown). *Make a room* gives a 6-letter code and a link (`/#/live/CODE`) for a friend, who then sees your display name. A duel lasts at most 2 minutes. If a player closes the page for more than 15 seconds, the other one wins. The server measures when each answer arrives, so nobody can fake their speed. Finished live runs also become ghosts for the Ghost Duels.
- **Daily Zero-Day Crisis** (`/#/crisis`). A short incident story with three decisions; everyone gets the same story on the same day. Only the first try counts, and the result is compared with everyone who played that day. The stories are in `app/src/data/crises.js`, in all six languages.
- **Weekly leagues** (on *Leagues & Quests*, and in the left panel). Opening the page puts a learner in a group of up to 30 for the week (Monday to Sunday). The table ranks the group by this week's XP. After the week, the top 5 move up a league (Bronze, Silver, Gold, Platinum, Diamond) and the bottom 5 move down; a learner with 0 XP that week also moves down. Other learners appear as "Learner" unless they switch on *Settings → Show my name in the league*. At most 2,000 XP a day counts.
- **Red Team vs Blue Team** (on *Leagues & Quests*). Each week every learner who opens the page joins the smaller team. The XP earned that week pulls a rope; the team with the higher **average** XP per member wins, so a smaller team can still win. Only counts and averages are shown, never names.

Every score is worked out again by the server from the answers (with the same files the website uses, in `app/src/shared/`), so a changed browser cannot fake a duel or crisis score. None of these give gems; each finished duel or crisis gives the normal practice XP.

## Things that do NOT travel with the code

Some things are saved **in a browser** (localStorage) or in the server's database file, not in the project files:

- learning progress, XP, streaks, settings (with an account, progress, Byte's look and the admin settings are kept in `server/data/byteguard.db` on the computer that runs the server; that file is not in Git or the zip);
- without the server: the **admin PIN** and every change made in the admin panel;
- problem reports.

To put admin changes into the project itself (so a new computer starts with them), open *Admin → Backup → Download defaults.json* and put the file in `app/src/admin/defaults.json`. Progress can be moved with *Settings → Your data → Export / Import*.

## Known limits

- **Installed app icon.** The browser-tab icon follows Byte's look at once. An app installed on a phone or computer gets its new icon only when the device decides to check again (Android: usually within a day; iPhone and Windows: often only after reinstalling). Websites cannot force this.
- **XP and gems are checked, lesson answers are not.** The server checks every save. XP can only grow by what the newly finished lessons, labs, threats and CTF flags give the first time (each one pays only once per account), plus at most 1,000 XP a day from replays and practice. Gems can only grow by what quests and unit chests give, and shop items must be paid for. A save that claims more is corrected. What the server does not do is mark each lesson answer again, so someone who fakes the answers still gets each lesson's XP once. A new account, or one that was just reset, may bring progress made earlier (for example an imported backup file) with up to 1,000 XP of replays and practice for each day in its history. To import a backup into an account, first use *Settings → Reset*, or the replay XP above today's 1,000 is not counted.
- **Live duels live in the server's memory.** Restarting the server ends the duels in progress and closes open rooms. It works with one server program, which is how ByteGuard runs now.
- **Team and league XP** come from the same checked XP, so the limit above applies to them too. The league also counts at most 2,000 XP a day.
- **Without e-mail set up** (for example on a friend's copy), a learner who loses both the password and the recovery code cannot get back in and has to make a new account.
- **E-mailed links** point to the address the learner used (for example `http://localhost:3001`), so they only open on a device that can reach the website. Set `APP_URL` in `server/.env` once the site is online.
- **Russian letters** use the Inter font, because the main font (Plus Jakarta Sans) has no Russian letters.

## Where things are

| Folder / file | Contents |
|---|---|
| `app/src/content/*.json` | Lesson cards and questions in 6 languages (French, German, Spanish and Russian download only when picked) |
| `app/src/data/translations/*.js` | Glossary, Phish or Legit, CTF, cheat sheets, careers and interview texts in the other 5 languages |
| `app/src/i18n/locales/*.json` | Interface text in 6 languages |
| `app/src/data/` | Course structure (`units.js`), labs, CTF, badges, careers… |
| `app/src/pages/`, `app/src/components/` | The screens |
| `app/src/admin/` | The admin panel and question pool |
| `app/src/learn/` | The circuit-board Learn page |
| `app/src/components/layout/` | The frame of every page: top bar (profile card, language, theme, log-out), one-row menu (main pages + "More" list), left panel |
| `app/src/index.css` | The colours and fonts of the design (light and dark) |
| `app/src/auth/`, `app/src/sync/`, `app/src/pages/AuthPage.jsx` | Log-in on the website, and saving progress to the account |
| `app/src/shared/` | Code used by both the website and the server (Byte's drawing, the form rules, the course list, the gem prices) |
| `server/` | The accounts server (`src/routes/` = what it answers, `src/schema.sql` = the database tables) |
| `AI_USAGE_LOG.md` | Record of every AI interaction (Responsible AI) |
| `CHANGES_2026-11-29.md` | Checklist of the changes made on 29 November |
