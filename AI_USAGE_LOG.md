# AI Usage Log — InfoMatrix (Software Development category)

Project: Duolingo-style cybersecurity learning platform (working name: **HackByte** or **ByteGuard**, undecided)
AI tool: Claude Code (VS Code extension), model Claude Opus 5.5 (`claude-opus-5-5`)

## How this log works

One entry per AI interaction. Each entry records:

| Field | Meaning |
|---|---|
| Date / time | Local time (UTC+03:00) when the prompt was sent |
| Prompt | What the team asked (verbatim or close summary) |
| Inputs given | Files or documents attached |
| Output | What the AI produced, in brief |
| Files changed | Created / edited / deleted files |
| Tokens | Copied from Claude Code `/cost` (or `/usage`) after the session. The AI cannot see its own token count, so a team member fills this in. |
| Duration | Wall-clock time from prompt to final answer |
| Human review | Who checked the output and what they changed or rejected |

---

## Entry 001 — Understanding check of the project guides

- **Date / time:** 2026-11-24 22:39 (UTC+03:00)
- **Prompt (summary):** Team explained the project (InfoMatrix Belgium, software development category; a Duolingo-style platform for every device that teaches cybersecurity, including SQL and firewall lessons; name HackByte or ByteGuard). Attached two PDFs and asked the AI to explain what it understood from them before any work starts, and asked that all AI use be logged for the Responsible AI Usage criterion.
- **Inputs given:** `Cybersecurity Academy Full Curriculum.pdf` (14 pages), `Cybersecurity_Academy_Blueprint.pdf` (22 pages)
- **Output:** A summary of both documents, a list of points where the documents are larger than a competition project needs, and clarifying questions for the team. No code written.
- **Files changed:** Created `AI_USAGE_LOG.md` (this file).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_ (approx. 1–2 minutes)
- **Human review:** _fill in_

---

## Entry 002 — Scope planning for a 2-person beginner team

- **Date / time:** 2026-11-28 15:12 (UTC+03:00)
- **Prompt (summary):** Team answered the AI's questions: deadline in January, 2 team members with no programming experience, unsure what "scope" means, app in six languages (popular ones plus Turkish), report in English and Turkish.
- **Inputs given:** None (answers in chat)
- **Output:** Plain-language explanation of "scope", a recommended reduced scope, a beginner-friendly technology choice, a language proposal, a weekly plan to January, and remaining decisions for the team.
- **Files changed:** Edited `AI_USAGE_LOG.md` (added this entry).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 003 — Analysing the friend's prototype for design reference

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt (summary):** Deadline confirmed as 1 January 2027. Languages changed: Dutch replaced by Russian. Team shared the friend's prototype https://deney2.netlify.app/ and asked to reuse its look and menu style, but rebuild all code from zero because many parts don't work.
- **Inputs given:** URL of the prototype
- **What the AI did:**
  1. A helper agent fetched the page as text. It got the content but no styles (about 15k tokens, 22 s).
  2. Downloaded the raw HTML with PowerShell into a temporary folder.
  3. Read the Tailwind config, header, sidebar, bottom navigation and lesson-player markup.
- **Output:** Design summary (fonts, colours, layout, navigation), a list of problems in the prototype, an updated 5-week plan.
- **Files changed:** Created `DESIGN_NOTES.md`; edited `AI_USAGE_LOG.md`.
- **Tokens:** helper agent ≈ 14.9k tokens; main session: _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 004 — Node.js installation guide

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt:** "How to install node.js exactly"
- **What the AI did:** Checked the computer. Node.js and Git are not installed, and Windows is 64-bit. Wrote step-by-step install instructions.
- **Output:** Installation steps for Node.js LTS on Windows 10 and how to verify the install.
- **Files changed:** Edited `AI_USAGE_LOG.md`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 005 — Help with the Node.js "Custom Setup" screen

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt:** Screenshot of the installer's Custom Setup screen: "What should I do here"
- **Inputs given:** 1 screenshot
- **Output:** Explained that the defaults are correct (all four features enabled, including Add to PATH) and that the user should click Next.
- **Follow-up 2:** The user finished installing. The AI checked: Node.js v26.13.1 and npm 11.20.0 work; Git is not installed yet. It gave Git installation steps.
- **Follow-up:** A second screenshot showed the "Tools for Native Modules" screen. The AI advised leaving the checkbox unticked, because the project doesn't need C/C++ build tools or Chocolatey, and clicking Next.
- **Files changed:** Edited `AI_USAGE_LOG.md`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 006 — Help with the Git installer

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt:** Screenshot of the Git 2.56.1 "Select Components" screen: "Which ones should I install"
- **Inputs given:** 1 screenshot
- **Output:** The AI advised keeping the default selection and clicking Next, and explained what the ticked components do.
- **Follow-up:** On the "initial branch name" screen, the AI advised choosing "Override" with `main`, the current standard used by GitHub. On the PATH screen, the AI advised keeping the recommended option, "Git from the command line and also from 3rd-party software", so that VS Code and PowerShell can use Git. On the SSH screen, the AI advised keeping "Use bundled OpenSSH". On the HTTPS transport screen, the AI first claimed OpenSSL was the default. **The user corrected this:** in this Git version, "native Windows Secure Channel" is the default. The AI then advised keeping that default, since both options work. (An example of human oversight catching an AI mistake.) The AI then advised keeping the defaults on the following screens: line endings "Checkout Windows-style, commit Unix-style", terminal "MinTTY", and git pull "Fast-forward or merge". Credential helper: Git Credential Manager. Extra options: file system caching on, symbolic links off; no experimental options.
- **Follow-up 2:** The AI verified the install: Git 2.56.1 is installed in `C:\Program Files\Git`. It is not on PATH yet because the installer window was still open, so the user must click Finish and restart VS Code.
- **Follow-up 3:** After Finish, the AI verified that `git` 2.56.1, `node` v26.13.1 and `npm` 11.20.0 all run from the terminal. Setup is complete.

---

## Entry 007 — Git identity and project creation

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt (summary):** The user restarted VS Code and gave the name and email to use for Git commits. When the AI suggested the email of the user's Claude account, the user **declined** and chose a different email. (This is a human decision about personal data.)
- **What the AI did:**
  1. Set the global Git name, email and default branch (`main`).
  2. Ran `git init` in the project folder.
  3. Created a React + Vite project in `app/`, using create-vite 9.4.0 (React 19, Vite 8).
  4. Ran `npm install`: 25 packages, 0 vulnerabilities.
  5. Test-built the project with `npm run build`. It built in 0.5 s.
- **Files changed:** Created `.git/` and the `app/` folder (starter template files from Vite); edited `AI_USAGE_LOG.md`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_ (about 1 minute, including a 24 s package install)
- **Human review:** _fill in_
- **Follow-up:** The user approved the first commit. The AI committed 18 files as `da6a28a`. `node_modules` and `dist` were excluded by `.gitignore`. Commits made with AI help carry a `Co-Authored-By: Claude` line, so the Git history itself shows where AI was involved.
- **Files changed:** Edited `AI_USAGE_LOG.md`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 008 — Building the app layout

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt:** "yes start building the layout"
- **What the AI did:**
  1. Installed Tailwind CSS 4 (styling), lucide-react (icons), react-router 8 (pages) and Fontsource fonts (Nunito, Inter, JetBrains Mono). 0 vulnerabilities.
  2. Removed Vite's demo files.
  3. Rebuilt the prototype's look from scratch, following `DESIGN_NOTES.md`:
     - a sticky header with the logo, phone-only stat pills, a language picker and a theme toggle
     - a left sidebar (icons only on tablets, icons with labels on wide screens)
     - a bottom tab bar on phones
     - a right panel on big screens with streak, XP, shields, daily goal and rank
     - the Learn page with a unit banner and a winding path of lesson nodes (current one pulsing, the rest locked)
     - a "Coming soon" page for the parts not built yet
  4. Wrote a small translation system and the layout text in 6 languages.
  5. Test-built the app (OK in 2.35 s) and ran the code checker (1 harmless warning).
- **Decisions the AI made (for the team to review):**
  - Fonts are stored inside the project, not loaded from Google, so no visitor data goes to Google (privacy/GDPR).
  - The "correct" green is `#22C55E`, not Duolingo's `#58CC02`.
  - All stats start at **0**. No fake numbers like in the prototype.
  - Menu: Learn, Practice, Labs, Profile. Leagues and Gem Shop were dropped (out of scope).
  - The mascot "Byte" was redrawn as new SVG code in a similar style. **The team should confirm the friend agrees to reusing the idea.**
  - Working app name `ByteGuard`, set in one place (`src/config.js`).
  - Accessibility: a skip-to-content link, screen-reader labels, honouring the OS "reduce motion" setting, and the page's `lang` updated with the language.
- **Translations:** English and Turkish written by the AI; **the team must check the Turkish.** Russian, French, German and Spanish are **AI translations** and are not yet checked by a human.
- **Files changed:** `vite.config.js`, `index.html`, `public/favicon.svg`, `src/index.css`, `src/main.jsx`, `src/App.jsx`; new: `src/config.js`, `src/theme.js`, `src/progress.js`, `src/data/units.js`, `src/i18n/I18nProvider.jsx`, `src/i18n/locales/*.json` (6 files), `src/components/Mascot.jsx`, `src/components/layout/*` (6 files), `src/pages/LearnPage.jsx`, `src/pages/ComingSoonPage.jsx`. Deleted: Vite demo files.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after testing in the browser_

---

## Entry 009 — Home page redesigned to match the team's reference screenshot

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt:** A screenshot of the friend's prototype home page: "This will how the homenu will look. The side bar features all must be added."
- **Inputs given:** 1 screenshot
- **Human decision:** The team **overrode** the AI's earlier suggestion to drop Leagues and Gem Shop. All 7 sidebar items are kept.
- **What the AI did:**
  - **Sidebar:** 7 items (Learn, Practice Hub, Hands-On Labs, Threat of the Week, Leagues & Quests, Gem Shop, Profile & Certificates); a review badge on Practice that shows only when reviews are waiting; Byte's tip card.
  - **Phone bottom bar:** 4 items plus a "More" pop-up for Leagues, Shop and Profile, because 7 items don't fit on a phone.
  - **Header:** added the "Academy" pill.
  - **Learn page:** a track card with Track 0 / Track 1 tabs (choice remembered), unit and lesson counts, outcome, and a Rules of Engagement link; a gradient unit banner with stage, title, description and Guidebook button; path nodes with "STATUS • +XP" pills.
  - **Content:** added the Track 1 "Security Mindset" unit (7 lessons and a checkpoint) from the curriculum PDF.
  - **Right panel:** a 2×2 stats grid (streak, XP, shields, gems), a rank bar, 3 daily quests and a league card.
  - **Numbers:** formatted per language (1,240 / 1.240).
  - New "Coming soon" pages: Threat, Leagues, Shop, Rules, Guidebook.
  - Ran a script check: all 6 language files have identical keys (0 missing).
- **Differences from the screenshot, on purpose:**
  - No fake numbers. The screenshot's 12-day streak, 1,240 XP and invented league players (Alex Rivera, Mina Patel…) are replaced by the learner's real values, all 0 for now.
  - The league card shows only "You" and says leagues are coming soon. Real leagues would need a server with other players.
  - Removed the broken "Packaging ZIP…" button and the "Career Switch" goal button (onboarding comes later).
  - "Install app" is left out until the app is installable (PWA step).
- **Translations:** English and Turkish by AI (Turkish to be checked by the team); Russian, French, German and Spanish are AI translations not yet checked by a human.
- **Files changed:** `src/data/units.js`, `src/progress.js`, `src/App.jsx`, `src/i18n/I18nProvider.jsx`, all 6 `locales/*.json`, `components/layout/navItems.js`, `Header.jsx`, `Sidebar.jsx`, `BottomNav.jsx`, `RightRail.jsx`, `pages/LearnPage.jsx`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after comparing with the screenshot_

---

## Entry 010 — Running the app on a local port

- **Date / time:** 2026-11-28 (UTC+03:00)
- **Prompt (summary):** Asked the AI to run the website so it opens in Chrome at a localhost address, like the team's other project on `localhost:3000`.
- **What the AI did:**
  1. Started the dev server on port 3000, then found that the team's other project ("ChessPark") already uses port 3000, so Chrome could open the wrong site.
  2. Moved the app to port **3001** and made that permanent in `vite.config.js`.
  3. The first server (on port 3000) kept running after its task was stopped. The AI tried to close it, but **Claude Code's safety system blocked the action** (closing a process counts as possibly destructive), so the decision was left to the user.
  4. Started the server on 3001 and confirmed the page loads.
- **Files changed:** `app/vite.config.js` (port 3001).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 011 — Making every button work

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Can you start making every button interactive?"
- **What the AI did:**
  1. **Real progress saving** (`src/progress.jsx`). XP, streak, shields, gems, finished lessons and mistakes are now saved in the browser (localStorage).
     - A new day resets the daily quests and refills the shields.
     - The streak goes up once per day, and a "streak freeze" can save it.
     - Daily quests give gems automatically.
  2. **Lesson player** (`components/lesson/`). Four exercise types plus teaching cards: multiple choice, fill the gap, true/false and match the pairs.
     - A wrong answer costs a shield and the question comes back at the end. It is also saved for the Practice Hub.
     - At 0 shields the lesson stops.
     - The end screen shows XP, accuracy, streak and any finished quests.
  3. **Lesson content** (`src/content/en.json`, `tr.json`): 12 lessons, 1 lab ("Audit an account") and 1 Threat of the Week (fake parcel texts). There are about 80 cards and questions, in English and Turkish.
     - Unit checkpoints pick 8 random questions from the unit.
  4. **Pages built:** Practice Hub (redo mistakes / quick review, wins back a shield), Hands-On Labs, Threat of the Week, Leagues & Quests, Gem Shop (shield refill, streak freeze), Profile (stats, 5 badges, track certificates, reset), Guidebook and Rules of Engagement. The old "Coming soon" page was removed.
  5. The Learn path now unlocks steps one by one. Typing the address of a locked lesson sends you back to Learn.
  6. Added about 90 new interface texts in all 6 languages.
- **Checks run:**
  - A script confirmed all 6 language files have the same keys (0 missing).
  - The English and Turkish lessons have the same questions and answers.
  - Every text key used in the code exists.
  - The linter found 0 errors.
  - The production build succeeded.
  - Every page was loaded in a hidden Chrome window to confirm it shows content.
- **Self-correction:** the AI noticed it had used different Turkish, French and German words for "gems" and "Practice Hub" than the menu already used, and made them consistent.
- **Not done yet / limits (stated honestly):**
  - Lesson *content* is only in English and Turkish so far. In Russian, French, German and Spanish, the lessons show in English with a notice. The menus and buttons are in all 6 languages.
  - The firewall and SQL labs are shown as "Coming next".
  - The league has no other players because there is no server.
  - Progress is saved only on the device being used.
- **Translations:** all AI-written. Turkish should be checked by the team; the other languages have not been checked by a human yet.
- **Files changed:**
  - New: `src/progress.jsx` (renamed from `progress.js`), `src/content/index.js`, `src/content/en.json`, `src/content/tr.json`, `src/components/ui.jsx`, `src/components/lesson/Exercises.jsx`, `src/components/lesson/LessonPlayer.jsx`, `src/pages/LessonPage.jsx`, `PracticePage.jsx`, `LabsPage.jsx`, `ThreatPage.jsx`, `LeaguesPage.jsx`, `ShopPage.jsx`, `ProfilePage.jsx`, `GuidebookPage.jsx`, `RulesPage.jsx`.
  - Changed: `src/data/units.js`, `src/App.jsx`, `src/main.jsx`, `pages/LearnPage.jsx`, `components/layout/RightRail.jsx`, `Header.jsx`, `Sidebar.jsx`, all 6 `locales/*.json`.
  - Deleted: `pages/ComingSoonPage.jsx`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the lessons_

---

## Entry 012 — Four new units and the firewall lab

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Please add more units first and we will translate at the end of everything. You may also try to build the firewall lab."
- **Human decision:** the team chose to write new content in English only and translate everything in one final step.
- **What the AI did:**
  1. **4 new units (English):**
     - Track 0: *Spot the Scam* (phishing, reading links, pressure tricks, fake calls, "I clicked", a phishing inbox lab) and *Safe Devices* (updates, screen locks, public Wi-Fi, backups, app permissions).
     - Track 1: *Networks and Firewalls* (packets and IP addresses, ports, firewalls, firewall lab) and *Web Apps and SQL* (client/server, databases, SQL basics, SQL injection, defences).
     - That makes 19 new lessons/labs, about 110 new cards and questions, plus a checkpoint for every unit.
  2. **Units unlock in order:** a unit stays locked until the earlier units in the same track are finished.
  3. **Interactive firewall lab** (`components/lab/FirewallLab.jsx`, `data/firewallLab.js`). The learner writes allow/block rules (service + source), changes their order, and runs test traffic. Each result shows which rule decided it.
     - 4 missions: open the website, SSH for admins only, block an attacker (teaches that rule order matters), lock down the database (teaches being exact).
     - The rules work like real firewalls: top to bottom, the first match wins, and anything left over is blocked by default ("default deny").
  4. The SQL injection lab stays "Coming next".
- **Checks run:**
  - A script solved all 4 firewall missions and confirmed that the typical mistakes (wrong rule order, too-wide source) fail as intended.
  - A content check of 186 items found 0 problems (answers, gaps, duplicates, titles).
  - The linter found 0 errors, and the build succeeded.
  - **New: click-through test.** A script drove a hidden Chrome window: it completed firewall mission 1, played a full lesson with wrong and right answers, and reached the "Out of shields" screen in another run. The saved progress was checked afterwards (XP 100, streak 1, mistakes saved, quest gems given).
- **Accuracy note for reviewers:** the security facts follow standard guidance (port numbers, the 3-2-1 backup rule, parameterized queries against SQL injection, HTTPS not proving a site is honest). A human should still read the lessons before the competition.
- **Files changed:**
  - New: `src/components/lab/FirewallLab.jsx`, `src/data/firewallLab.js`.
  - Changed: `src/data/units.js`, `src/content/en.json`, `src/i18n/locales/*.json` (English names and firewall text added; the old "firewall coming soon" text removed), `src/pages/LessonPage.jsx`, `LabsPage.jsx`, `GuidebookPage.jsx`, `src/components/lesson/LessonPlayer.jsx`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the firewall lab_

---

## Entry 013 — Demo mode ("unlock everything" switch)

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Yes commit it and add the unlock everything switch."
- **What the AI did:**
  1. Committed Entry 012's work (`82920a4`).
  2. Added **demo mode**: a hidden switch under *Profile → Developer options*. When it is on, every lesson, lab and checkpoint can be opened in any order. Locked steps show as "Unlocked".
  3. A yellow banner on the Learn page reminds you that demo mode is on, so it isn't left on by accident during judging.
  4. XP and progress still count normally in demo mode. Nothing is faked.
- **Checks run:** the linter found 0 errors, and the build succeeded. A click test in a hidden Chrome window showed:
  - before: a locked lesson redirects to Learn;
  - switch on: the SQL lesson, the firewall lab and all 3 labs open, and the banner shows;
  - switch off: locked again.
- **Files changed:** `src/progress.jsx`, `src/data/units.js`, `src/pages/LearnPage.jsx`, `LessonPage.jsx`, `LabsPage.jsx`, `ProfilePage.jsx`, `src/i18n/locales/en.json` (other languages: in the final translation step).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_

---

## Entry 014 — SQL injection lab

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Build the SQL injection lab next."
- **Safety design:** the lab is a pretend login ("SchoolPortal") with a tiny pretend database written in JavaScript, running only inside the page. It never contacts a real database or website.
  - A notice on screen says that trying this on real sites without written permission is illegal.
  - The lab ends by teaching the fix, so the learner finishes as a defender.
- **What the AI did:**
  1. Wrote a mini SQL engine (`data/sqlLab.js`): text in quotes (including `''`), numbers, columns, `=`, `AND`/`OR` (AND checked first, like real SQL), brackets and `--`/`#` comments.
     - It gives realistic error messages (for example, an unclosed quotation mark).
     - It refuses commands such as DROP or UNION, and more than one statement at a time.
  2. Built the lab screen (`components/lab/SqlLab.jsx`). The query the server builds updates live as you type, with your input highlighted. There are 4 missions:
     - log in normally;
     - cause a database error with a quote;
     - log in as admin without the password (`admin' --`);
     - switch to a parameterized query and show that the same attack now fails.
  3. Added the lab to Unit 3 (*Web Apps and SQL*) and to the Labs page. The "coming next" section was removed, because both planned labs now exist.
- **Checks run:**
  - The engine was tested with 15 inputs. Classic attacks work, and `' OR '1'='1` without `--` fails because of AND/OR order, as in real databases. Stacked `DROP TABLE` is blocked, and the safe mode blocks every attack.
  - The linter found 0 errors, and the build succeeded.
  - A click test in a hidden Chrome window typed into the form and completed all 4 missions. The lab finished with +200 XP, and progress saved correctly.
- **Files changed:**
  - New: `src/data/sqlLab.js`, `src/components/lab/SqlLab.jsx`.
  - Changed: `src/data/units.js`, `src/pages/LessonPage.jsx`, `src/pages/LabsPage.jsx`, `src/i18n/locales/*.json` (English lab text; unused "coming next" text removed).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the lab_

---

## Entry 015 — Installable app (PWA) and offline use

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Make it installable as an app first."
- **What the AI did:**
  1. Installed `vite-plugin-pwa` 2.0.0, the standard tool for this (after checking that it supports Vite 8).
     - It creates the **web app manifest** (name, icon, colours, opens in its own window).
     - It also creates a **service worker** that saves the app's files (about 1.1 MB) on the device, so it works offline.
  2. Generated the app icons (64, 192, 512 px, a "maskable" icon for Android and an Apple touch icon) from the Byte mascot with `@vite-pwa/assets-generator`.
  3. Added an **"Install app"** button to the header. It only appears when the browser says the app can be installed (Chrome, Edge, Android). On iPhone/iPad, Safari uses Share → "Add to Home Screen" instead.
  4. The app updates itself automatically when a new version is published.
  5. Added `npm run preview` on port 3002 to try the finished, installable version. The development server (3001) does not install, on purpose.
- **Checks run:**
  - The linter found 0 errors, and the build succeeded.
  - In a hidden Chrome window: the service worker was active, the manifest had 0 errors, and Chrome reported **0 installability errors**.
  - With the network switched off, the app and a lesson still opened.
- **Security note (human-readable):** `npm audit` reports 4 "moderate" issues in `glob`/`minimatch`. These are only used while *building* the app on the team's computer (to list files to cache), and they never reach users. The suggested automatic "fix" would downgrade the plugin to a version that may not support Vite 8, so the AI kept the current version. This should be re-checked when a newer plugin version is released.
- **Files changed:**
  - `app/vite.config.js`, `app/index.html`, `app/package.json`, `app/package-lock.json`, `src/components/layout/Header.jsx`, `src/i18n/locales/en.json`.
  - New: `src/install.js`, `public/` icons (`pwa-*.png`, `maskable-icon-512x512.png`, `apple-touch-icon-180x180.png`, `favicon.ico`).
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after installing it_

---

## Entry 016 — Blueprint features batch and a Duolingo-like feel

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Can you also add most of the features shown in the blueprint at once, also try to imitate Duolingo please, we really are trying to make something good here."
- **How the AI approached it:**
  - It extracted the text of the Blueprint PDF from the session record (with `pdfjs-dist`, installed only in a temporary folder) and read all 100 features.
  - It separated the features that need a server, which the project doesn't have, from those that can run inside the app.
  - It copied Duolingo's *mechanics and feel* but not its owl, name, art or exact look, so the product stays original.
- **Built (blueprint feature numbers in brackets):**
  - **Exercise types:**
    - phishing inspector with a SIMULATION ribbon [12];
    - put-in-order [13];
    - build-a-command/query word tiles [15];
    - spot the vulnerable code line / suspicious log lines [16, 19];
    - branching-style scenarios where every choice shows its consequence [20].
    - 18 of these were added to 13 English lessons.
  - **Duolingo feel [40]:**
    - sound effects made with Web Audio (no audio files), off by default as the blueprint says;
    - confetti, a combo counter ("3 in a row!"), and a shield that shakes when lost;
    - a feedback panel that slides up;
    - Byte with 7 moods reacting to answers, standing beside the current lesson on the path;
    - lesson nodes that open a small "Start" card [1]; unit banners that stay pinned while scrolling;
    - a lesson-complete screen with time, a daily-goal ring, the streak flame, new badges and a Share button [49];
    - a +10 XP perfect-lesson bonus [31].
  - **Onboarding [54] with ethics pledge [98]:** goal, experience, daily goal, sound choice, a rules-of-engagement promise, then straight into the first lesson.
  - **Spaced repetition (SM-2, as in the blueprint) [8]:** every answered question becomes a review card. The Practice Hub shows how many are due.
  - **Test out of a unit [6]**, a **glossary** with 47 terms (underlined, tappable words in lessons, plus a searchable Glossary page) [75], and **Report a problem** on every question [80].
  - **Settings page:**
    - daily goal [9];
    - unlimited shields for accessibility, which the blueprint says must be possible [34];
    - sound and animation switches [89];
    - text size and the OpenDyslexic font [87];
    - keyboard shortcuts: 1–9 and Enter [86];
    - data export/import/delete [GDPR, Settings sitemap].
  - **Badges:** 5 → 13, including Phish Hunter and Night Owl from the blueprint [37]. **Skill chart** per unit on the Profile page [53]. **Printable certificate** with an ID [61], honestly labelled as not yet verifiable online.
  - **Gem Shop cosmetics** for Byte (5 colours, 4 accessories) [36].
- **Not built, and why:**
  - These need a server or paid services the project doesn't have: accounts/MFA [91], real leagues with other players [35], friends [41], AI tutor [51], push reminders [58], real virtual-machine labs [21–24], payments [92] and teacher dashboards [94].
  - They are good "future work" for the presentation.
- **Engineering notes:**
  - Pages are now loaded only when opened (code splitting), which brought the main file under 500 KB.
  - A React warning about reading a "ref" during render was fixed.
  - Using the data-visualisation guidelines, the skill chart is a one-colour bar list with text values and a hover note.
- **Checks run:**
  - The linter found 0 errors, and the build succeeded.
  - A content check of all exercise types found 0 problems.
  - **Full click-through test in a hidden Chrome window:** onboarding → first lesson → 5 lessons covering every new exercise type, all graded correct. XP, streak, review cards and skill stats were saved, all 8 pages loaded, and **0 page errors**.
  - The AI's first version of this test script had a bug (a lost backslash removed every "s" from page text). It was spotted from the output and fixed; the app itself was not at fault.
- **Language note:** the new text and exercises are English only, as the team decided (translation is the final step).
- **New dependency:** `@fontsource/opendyslexic` (OFL-1.1 licence).
- **Files:**
  - New: `settings.jsx`, `sound.js`, `reports.js`, `data/badges.js`, `data/glossary.js`, `components/Confetti.jsx`, `components/GlossaryText.jsx`, `pages/OnboardingPage.jsx`, `SettingsPage.jsx`, `GlossaryPage.jsx`, `CertificatePage.jsx`.
  - Rewritten or changed: `progress.jsx`, `components/Mascot.jsx`, `components/lesson/Exercises.jsx`, `LessonPlayer.jsx`, `pages/LearnPage.jsx`, `LessonPage.jsx`, `PracticePage.jsx`, `ProfilePage.jsx`, `ShopPage.jsx`, `App.jsx`, `main.jsx`, `AppShell.jsx`, `navItems.js`, `content/index.js`, `content/en.json`, `locales/en.json`, `index.css`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the new features_

---

## Entry 017 — Hosting preparation (deployment postponed by the team)

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Yes put it online", then later: "We will do that later."
- **What the AI did before the team paused it:**
  - Prepared Netlify hosting (`app/netlify.toml`).
  - Added **security headers** in `app/public/_headers`: Content-Security-Policy, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS, nosniff. The local preview now sends the same headers, so they can be tested.
  - The full click test, run with the headers on, found that small fonts built into the page as `data:` were blocked. The AI allowed `data:` for fonts only and retested: 0 errors.
- **Not done:** the Netlify login (a human step: it needs the team's own account), so nothing has been published yet.
- **Human decision:** the team chose to add more features first and deploy later.

---

## Entry 018 — Curriculum batch: 6 units, 3 labs, game and learning rules

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Can you keep adding features from the blueprint and the other PDF I sent you?"
- **How:** the AI extracted and read the whole Curriculum PDF (14 pages) and built the parts that run in the browser.
- **Built:**
  - **6 new units, 27 lessons, 162 cards/questions (English):**
    - Track 0 is now complete (6 units, as in the curriculum), with *Safe Networks*, *Money and Identity* and *Family and Kids*.
    - Track 1 gained *Linux Basics*, *Cryptography Basics* and *Incident Response*.
    - Every unit uses the mixed exercise types (scenarios, inspector, spot-the-line, ordering…).
  - **3 labs from the curriculum's "Phase 1, simulated in the browser" list:**
    - *Fix the permissions*: a simulated Linux terminal with `ls -l`, `cd`, `cat`, `chmod` (numbers and letters), help, history and objectives that tick themselves. Nothing real is executed.
    - *Hash and certificate checker*: real SHA-256 calculated by the browser, with the avalanche effect, a tampered-download hunt, and spotting bad certificates.
    - *Log Detective*: about 150 generated log lines with search and a failures filter; find the attacking IP, the hacked account and the break-in time, then choose containment.
  - **"Phish or Legit?" game**, which the curriculum puts at the end of every Track 0 unit: 16 invented messages, a relaxed or 60-second mode (the timer is optional, as the blueprint requires), keyboard keys, and a saved best score.
  - **Curriculum learning rules:**
    - checkpoints have 12 questions and need **80%** first-time accuracy to pass;
    - a **hint ladder** (a clue, then one wrong answer removed); hinted answers count as weaker in spaced repetition and earn no perfect bonus;
    - a **50-gem chest** for finishing a unit.
  - **Profile:** a 35-day **streak calendar** and an **XP-this-week** bar chart. The chart follows the data-visualisation guidelines: one series, one colour, values on the bars, a text alternative.
  - The lesson pages and labs now load on demand, so the first download stayed at about 381 KB.
- **Bugs found by testing and fixed:**
  1. **A real crash (would have affected users):** newer Chrome versions return a Promise from `scrollIntoView()`, and a one-line React effect passed it back to React, which crashed the terminal lab with "destroy is not a function". The fix was to wrap the effect in braces; the other one-line effect was fixed the same way.
  2. The terminal lab's "check your work" objective could untick itself after a later failed command. The machine now remembers the successful check.
  3. **Test-tool problems, not app bugs:** Git Bash rewrote a `#/lesson` argument into a Windows path, and the shell mangled code containing backticks (template strings). The AI switched to writing files with the editor instead of putting code inside shell commands.
- **Checks run:**
  - A content check of 186+162 items found 0 problems; the linter found 0 errors; the build succeeded.
  - The terminal engine was tested with real commands, including `rm -rf /`, which is refused safely.
  - **Click tests in a hidden Chrome window**, with **0 page errors**, covered:
    - all 3 labs played by "typing" and clicking;
    - Phish or Legit 10/10;
    - all 5 lessons of *Safe Networks* plus its checkpoint, which opened the unit chest (+50 gems);
    - the calendar showing the active day;
    - a checkpoint answered badly on purpose: 8% → "Not quite there yet", not marked as passed.
- **Not built (needs a server or human experts):** placement test with adaptive questions, real containers and terminals, AI "explain it differently", events with other players, framework mapping claims (these need expert review before being shown).
- **Files:**
  - New: `data/terminalLab.js`, `data/logLab.js`, `data/phishOrLegit.js`, `components/lab/TerminalLab.jsx`, `HashLab.jsx`, `LogLab.jsx`, `pages/PhishOrLegitPage.jsx`, `app/netlify.toml`, `app/public/_headers`.
  - Changed: `data/units.js`, `content/en.json`, `content/index.js`, `progress.jsx`, `components/lesson/LessonPlayer.jsx`, `Exercises.jsx`, `pages/LessonPage.jsx`, `PracticePage.jsx`, `ProfilePage.jsx`, `App.jsx`, `locales/en.json`, `vite.config.js`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the new labs and units_

## Entry 019 — Ten more blueprint features

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Before committing all, can you add 10 major features from the PDFs I have given to you? Also, what exactly is committing?"
- **How:** the AI re-read the blueprint's 100-feature list, skipped what was already built, and picked 10 features that can run fully in the browser without a server.
- **Built (blueprint feature numbers in brackets):**
  1. **Placement test [#4]:** adaptive. Each unit asks 2 questions, and a 3rd decides a tie. Known units are skipped (marked as done), and the test stops at the first unit the learner doesn't know. Onboarding now offers it to anyone who is not "brand new".
  2. **Today's plan and Today's session [#9, #60]:** a card on the Learn page with the next lesson, the weak spot, and one session that mixes due reviews, mistakes, weak-spot questions and one hands-on micro-challenge.
  3. **Mini-CTF [#23]:** 6 flag challenges (Base64, Caesar, page source, photo metadata, OSINT, unsalted hash) with a decoding toolbox. Flags are stored only as SHA-256 hashes, and wrong tries are rate-limited [#97]. New badges: "First Blood" and "CTF Champion".
  4. **Packet Detective lab [#18]:** a Wireshark-style packet table with protocol filter and search; find ARP spoofing and a DNS tunnel.
  5. **Cloud misconfiguration lab [#28]:** a pretend cloud console. Make storage private, apply least privilege, switch off a leaked key, turn on MFA and logging, without breaking the website.
  6. **Code review lab [#19]:** five snippets (SQL injection, XSS, hard-coded secret, MD5 passwords, path traversal). Tap the bad line, then choose the fix.
  7. **Cheat sheets [#76]:** five printable references (everyday safety, Linux, ports, OWASP Top 10 2021, incident response).
  8. **Career roadmaps and skill-gap check [#70, #59]:** six roles, each with its units and labs, a readiness % from the learner's progress, example certifications and the next thing to learn.
  9. **Security Score [#64]:** 0–1000 from knowledge (40%), accuracy (25%), consistency (20%) and hands-on work (15%), shown on the Profile with one meter per part.
  10. **Timed practice exam [#68]:** 20 questions in 15 minutes, no feedback until the end, a score per unit, and a review of every wrong answer. New badge: "Exam-Ready" (80%+).
- **Design decisions:**
  - Extra labs and CTF flags are saved in a separate list (`extras`), so they don't count as "lessons completed".
  - Long content (CTF, cheat sheets, careers, code snippets) is English-only for now and will be translated in the final translation step.
- **Bugs found by testing and fixed:**
  1. **Real bug:** the placement test's "done" flag was lost, because saving the skipped units replaced the whole progress state just after it. Fixed by saving the flag afterwards.
  2. Two lint warnings in the new code were fixed: the clock was read during drawing, and a function was passed to `useMemo`.
  3. **Test-script problems, not app bugs:** the answer finder matched questions to teaching cards, and to a fill-in sentence starting with just "A ___". It was fixed to ignore cards and pick the longest match.
- **Checks run:**
  - The linter found 0 errors; the build succeeded (main bundle about 399 KB, new pages load on demand).
  - **Click tests in a hidden Chrome window**, with **0 page errors**, covered:
    - onboarding, then Today's session;
    - the exam: 20/20 → "Exam-ready!" and badge; then 7/20 = 35% → per-unit scores and 13 reviewed answers;
    - the placement test: 2 units known, unit 3 failed → Linux Basics suggested, and the first 2 units marked done;
    - all 6 CTF flags (plus a wrong one and the toolbox);
    - all 3 extra labs, including the "website broke" warning;
    - the weak spot (40% unit) card and session;
    - the careers, cheat sheets and profile pages.
- **Not built (needs a server, other people or AI):** friends and leagues with real people, an AI tutor, real containers, push notifications, public profiles.
- **Files:**
  - New: `insights.js`, `data/extras.js`, `data/ctf.js`, `data/packetLab.js`, `data/cloudLab.js`, `data/codeLab.js`, `data/cheatSheets.js`, `data/careers.js`, `components/lesson/QuizRunner.jsx`, `components/lab/PacketLab.jsx`, `CloudLab.jsx`, `CodeLab.jsx`, `pages/QuizPages.jsx`, `CtfPage.jsx`, `ExtraLabPage.jsx`, `CheatSheetsPage.jsx`, `CareersPage.jsx`.
  - Changed: `progress.jsx`, `data/units.js`, `data/badges.js`, `content/index.js`, `App.jsx`, `navItems.js`, `pages/LessonPage.jsx`, `LearnPage.jsx`, `LabsPage.jsx`, `PracticePage.jsx`, `ProfilePage.jsx`, `OnboardingPage.jsx`, `locales/en.json`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in after trying the new features_

---

## Entry 020 — Fuller lesson screen (the team's feedback: "the lesson page is mostly empty")

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Analyze the PDFs … add all of the features you can … fix and optimise every part … make it look like Duolingo's mobile app … an admin panel with every page and part … a question pool for each topic like the puzzle pool in chess … commit as you like … add the changes to the report … make me a list of all today's changes. During lessons the page is mostly empty: can you make it feel more full, not exam-like?"
- **How:** the AI first took phone-size screenshots in a hidden Chrome window to see the problem, then redesigned the lesson screen and checked it again with new screenshots (light, dark, phone and computer).
- **Built:**
  - every unit has its own colour and icon (`data/unitThemes.js`);
  - teaching cards with a coloured picture band, a "New idea" label and "Words to know" chips (tap a word to read its meaning);
  - Byte, the mascot, gives a tip in a speech bubble for every exercise type, and cheers on a run of right answers or comforts after a mistake;
  - step dots that show the way through the lesson (right, missed, now, to come);
  - on big screens, a side panel with the lesson goal, live stats (right answers, run, best run) and key words;
  - a soft dotted background.
- **Design note:** this copies the *feel* of a language-learning app (a coach and a visible path), not any other app's characters or artwork.
- **Files:** new `components/lesson/LessonScene.jsx`, `data/unitThemes.js`; changed `LessonPlayer.jsx`, `Exercises.jsx`, `index.css`, `locales/en.json`.
- **Commit:** `a52932a`
- **Tokens / Duration / Human review:** _fill in_

---

## Entry 021 — Admin panel, question pool and chess-style puzzles

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** same request as Entry 020 (admin panel and question pool parts).
- **Built:**
  - **Admin panel** at `/#/admin` (link at the bottom of Settings), protected by a PIN that is stored only as a SHA-256 hash. Its sections:
    - Overview;
    - Pages and parts: switch any of 13 pages, or about 70 single parts (header, side panels, lesson screen…), on or off;
    - Units: hide a unit;
    - Question pool;
    - Texts: change any text on the site, per language or for all;
    - Rules: shields, pass mark, chest gems, practice, exam, puzzle and rush settings;
    - Announcement banner;
    - Reports inbox: mark fixed, reopen, delete, or open the question in the pool;
    - Statistics for this device: hardest units and questions;
    - Backup: export the settings as `defaults.json` (put it in `app/src/admin/` to make it the default for every visitor), import, change the PIN, reset.
  - **Question pool per topic:**
    - every question has a difficulty rating: 600 for an easy true/false, up to about 1550 for a hard specialist question;
    - every question has a status: published, draft or disabled;
    - admins can edit any question, with forms for the common types, JSON for the rest, and a live preview;
    - admins can add or delete their own questions, and import or export a topic as JSON;
    - drafts and disabled questions are left out of lessons, reviews, checkpoints, exams and puzzles.
  - **Puzzles** at `/#/puzzles`:
    - questions are served close to the learner's own rating;
    - the rating moves with the Elo formula used for chess ratings (+16 after a right answer at equal level);
    - there is a rating per topic and an overall rating;
    - **Puzzle Rush**: 3 minutes and 3 lives, and puzzles get harder after every solve.
- **Honest limits:** without a server, the PIN only keeps casual visitors out, and admin changes apply to the browser where they were made until they are exported into the project.
- **Bugs found by testing and fixed:**
  1. After an admin lowered the daily shield limit to 3, the shop showed "5/3". Shields are now capped at the new limit.
  2. **Tool problems, not app bugs:** the part-wrapping helper put an import inside a multi-line import, and missed elements that close with `/>` on their own line. Both were fixed before they reached the app.
- **Checks:**
  - 0 lint errors; the build succeeded.
  - A hidden-Chrome click test covered creating the PIN, switching a page and a part off, a text change, the announcement, hiding a unit, adding a question with preview, disabling a question, a rule change, rated puzzles and Puzzle Rush. **0 page errors.**
- **Commit:** `d854247`
- **Tokens / Duration / Human review:** _fill in_

---

## Entry 022 — A look closer to a phone learning app

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Built:**
  - The **path:** nodes take their unit's colour and are bigger; finished nodes no longer show text labels; only the next lesson shows its name; big faded unit icons fill the sides.
  - **Unit banners** use their unit's colour, show "x of y done", and are shorter on phones.
  - The **phone header** hides the long name on small screens, shows streak, gems and shields, and the language picker shrinks to "EN" (before, it was cut off).
  - The **bottom tab bar** has bigger icons; Puzzles is now in the bar; "More" opens a 2-column grid.
  - The **track card** is more compact on phones, so the path starts sooner.
- **Commit:** `a7ead96`
- **Tokens / Duration / Human review:** _fill in_

---

## Entry 023 — More PDF features, optimisation and fixes

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Built (blueprint feature number or curriculum section in brackets):**
  - weekly quests [#38];
  - streak repair in the shop within 2 days [#33];
  - a "your streak ends at midnight" banner;
  - monthly themed events with limited-time badges (Holiday Scam Season 2026, Password Month and Phishing February 2027) [curriculum §11];
  - an in-app "What's new" window with release notes [curriculum §11];
  - a remediation lesson offered after two failed checkpoints [curriculum §10];
  - Guided and Challenge mode for all 8 labs: Challenge hides hints and tips and gives +100 XP [#29, curriculum lab template];
  - skill mastery (0.85 = mastered) on the Profile [curriculum mastery rules];
  - a shareable progress picture drawn in the browser [#48, #49];
  - mock interview practice with 8 questions [#67];
  - a résumé helper [#65];
  - a line-spacing setting [#87];
  - a data-saver mode [#88];
  - puzzle badges.
- **Optimisation:**
  - Turkish, Russian, French, German and Spanish now download only when someone picks them, so the main bundle got smaller (399 → 395 KB) even with all the new features.
  - Two lint warnings in older code were fixed: the date was read while drawing, and a function was passed to `useMemo`.
  - The admin page switches now also cover full-screen addresses (exam, Phish or Legit, practice sessions, extra labs).
- **Bugs found by testing and fixed:**
  1. **A display bug:** when missed questions came back, the counter could say "Question 61 of 12". A retry now says "Second try".
  2. **Test-script problems, not app bugs:** the test ran out of shields, could not answer a match question, and started on the welcome page. These were fixed in the test.
- **Checks:**
  - 0 lint errors; the build succeeded.
  - Click tests with **0 page errors** covered:
    - streak lost then repaired: 5 days back, 100 gems spent;
    - the streak banner;
    - weekly quests;
    - "What's new" showing once only;
    - the event card;
    - challenge mode: no hint button, badge shown, lab finished;
    - two failed checkpoints → remediation lesson;
    - the "Mastered" label;
    - the share button;
    - the résumé helper;
    - all 8 interview questions;
    - line spacing;
    - the Turkish menu loading on demand.
  - Both full regression tests from earlier batches still pass.
- **Known and left:** two lint warnings in older code (`HashLab`, `PhishOrLegitPage`) are deliberate one-time state changes inside effects.
- **New text is English only:** translation into the other 5 languages is planned as the final step, as the team decided.
- **Commit:** `4d6ccd8` and the documentation commit after it.
- **Tokens / Duration / Human review:** _fill in_

## Entry 024 — Browser-only features, more lessons, and the "zip file" question

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Can you code the remaining browser only features and also start expanding the lessons in the main section there are so less lessons right now." Later in the same turn the team asked whether a friend could run the project from a zip file, or whether anything was set up only for this computer.
- **Inputs given:** the two PDFs from Entry 001.
- **Built (blueprint feature number or curriculum section in brackets):**
  - **Course expansion** (commit `419806b`):
    - Track 1 now follows the curriculum's order, with 4 new units: How the Internet Works, Malware and Threats, Identity and Access, and a Capstone [curriculum units 2, 9, 11, 13];
    - existing units got new lessons: segmentation, IDS, Wi-Fi security, network attacks, hardening, Windows, why crypto, crypto mistakes, XSS, sessions, access control, security headers, incident communication and post-incident review;
    - Track 0 got recovery options, lost phones and credit freezes;
    - 36 new lessons in total (from 62 to 98).
  - **3 new labs:**
    - malware triage, static and defanged: nothing runs [#27];
    - a roles design project: 10 admins down to 1 [curriculum Unit 11];
    - a capstone incident report graded with a rubric [curriculum capstone].
  - Packet Detective became the Internet unit's lab.
  - A unit the learner has already started stays open when new units are added before it.
  - **Browser-only features** (commit `87b5830`):
    - the Threat of the Week library: 3 new threats, an archive with search, and links to the lesson that teaches the skill [#22];
    - fresh generated drills: new questions every time about domains, passwords, ports and messages [#16];
    - "example for you" boxes for home, work or school on teaching cards [curriculum personalisation];
    - a private portfolio of lab write-ups, with Markdown export and print [#66];
    - a notification centre in the header [#50];
    - a yearly refresher quiz for the certificate [curriculum §10].
- **The zip question:**
  - Nothing in the project depends on this computer: there are no fixed paths, no secret keys and no accounts.
  - Steps for a friend:
    1. Install Node.js 22.12 or newer.
    2. Unzip the project.
    3. Inside the `app` folder, run `npm install`, then `npm run dev`.
  - Leave the `node_modules` and `dist` folders out of the zip. They are large and are rebuilt automatically.
  - Progress and admin settings live in each browser, not in the files. Use the Backup export to move them.
  - These steps are written in a new `README.md`. `package.json` now states the Node version.
- **Fixed:** the 4 new units showed the default brain icon; they now have their own colour and icon (commit `e5c0af5`).
- **Checks:**
  - 0 lint errors; the build succeeded.
  - Click tests with 0 page errors covered:
    - the malware triage;
    - the roles lab (10 admins → 1);
    - the report rubric (0/10, then 9/10);
    - the example boxes;
    - notifications;
    - generated drills;
    - the portfolio;
    - the threat search;
    - the refresher at 100%.
- **Tokens / Duration / Human review:** _fill in_

## Entry 025 — Fixing the Turkish/English mix and translating into Turkish

- **Date / time:** 2026-11-29 (UTC+03:00)
- **Prompt (summary):** "Fix the problem with the Turkish Translations and English Translations overlapping … the topic writes in turkish but mainly the parts where explain the topic are written in English … after doing these make the translations as well."
- **Cause:** the earlier batches added new text in English only, because the team had decided to translate at the end. The app shows English whenever a Turkish text is missing, so a lesson's title could be Turkish while its teaching cards were English.
- **Done:**
  - **Interface:** all 1,321 missing Turkish texts were translated, so every key in English now exists in Turkish (commit `9ef052b`).
  - **Lessons:** all 98 lessons were translated into Turkish, including the "example for you" boxes. Four older lessons were missing their last items in Turkish; those were added (commit `f88f18a`). A script checked that every Turkish lesson has the same questions in the same order as the English one, because the app identifies questions by their position.
  - **Texts inside data files** (commit `e5c0af5`):
    - the glossary (47 terms);
    - Phish or Legit (16 messages);
    - the CTF stories;
    - the cheat sheets;
    - the careers;
    - the mock interview;
    - the résumé bullets;
    - the code review lab;
    - the malware lab's file details.
  - These now follow the chosen language through `data/localized.js`. A language's file downloads only when someone picks that language, and English fills any gap.
  - **Left in English on purpose:** code, commands, addresses, flags and simulated tool output (terminal text, strings found in the malware sample). They look like this in every language in real life.
- **Checks:**
  - 0 lint errors; the build succeeded.
  - Screenshots of the Learn page and a lesson in Turkish show no English.
  - A browser test of the glossary, CTF, cheat sheets, careers, interview, Phish or Legit and the code lab in Turkish: 8 of 8 passed, 0 page errors.
- **Tokens / Duration / Human review:** _fill in_ (a Turkish speaker should read the lessons for tone and correctness).

## Entry 026 — French interface and a zip file for a friend

- **Date / time:** 2026-11-30 (UTC+03:00)
- **Prompt (summary):** "Can you finish what you were doing and make me a downloadable .zip file." Then: "Is there anything my friend needs to download in order to open the file?"
- **Done:**
  - **French interface:** all 1,321 missing French texts were translated, so every key that exists in English now exists in French. A script checked that each `{placeholder}` matches the English one.
  - **Start files:** `start-windows.bat` and `start-mac.command`. A double-click checks for Node.js, downloads the tools the first time, then opens the app.
  - **README:** easier steps; Git is only needed for cloning, not for the zip.
  - **Zip:** made from the committed files with `git archive`, so it never contains `node_modules`, `dist` or anything outside the project.
- **Not done yet (honest status):**
  - French lessons are still English, so in French the lesson cards show English text, the same mix the team reported for Turkish.
  - German, Spanish and Russian still have only the older ~190 interface texts and no translated lessons.
  - This is roughly 160,000 characters of lessons per language, plus about 42,000 characters of interface text for each of German, Spanish and Russian.
- **Checks:** 0 lint errors; the build succeeded.
- **Tokens / Duration / Human review:** _fill in_ (a French speaker should read the interface).

## Entry 027 — Accounts, the circuit Learn page and a Byte that follows you everywhere

- **Date / time:** 2026-12-09 (UTC+03:00)
- **Prompt (summary):** the team attached *ByteGuard Auth, Circuit Learn Page and Live Byte Sync Blueprint.pdf* (51 pages) and *son.html* (a new design for the Learn page). They asked to add the features in the blueprint and the new design without removing important parts, and to correct the blueprint where it was wrong. The AI first explained what it understood; the team said "Yes, go ahead please."
- **Inputs given:** the blueprint PDF and son.html (both on the Desktop, not in the project).
- **Done:**
  - **Server (`server/`):** sign-up, log-in and log-out, plus saving progress and Byte's look to the account. Passwords are stored with scrypt. Log-ins are random cookies that page scripts cannot read. Requests from other websites are refused. It also makes the PNG app icons from the learner's Byte.
  - **Website:** a log-in / sign-up page, and every page now needs a log-in when the server runs. Logging out (header, or *Settings → Account* on phones) wipes the progress from the browser.
  - **Cloud sync:** progress is uploaded 1.5 s after each change; logging in on another device downloads it. A brand-new account adopts the progress already in the browser.
  - **Live Byte:** one shared drawing (`app/src/shared/byte/render.js`) is used by the mascot, the browser-tab icon, the iPhone icon and the app icon. Buying a colour in the shop changes them all at once.
  - **Circuit Learn page:** the lesson path from son.html as a circuit board of "chips". It uses the real lessons, locks and XP. The old path is one click away (*Path*), and the guidebook and test-out buttons are kept. Texts are in English, Turkish and French.
- **Blueprint corrections:**
  1. **Database:** the server uses Node's built-in SQLite instead of `better-sqlite3`. That library must be compiled on new Node versions (this computer has Node 26), which would break the double-click start.
  2. **Privacy gap:** if a log-in ran out without logging out, the next person to log in on that browser would have received the previous learner's progress. The app now records which account the saved progress belongs to.
  3. **Start files:** the blueprint did not change them. `start-windows.bat` and `start-mac.command` now also start the server, so a friend still needs only Node.js.
  4. **First moment after log-in:** pages now wait until the account's progress is downloaded. Before, a returning learner was briefly sent to the welcome questions.
  5. **Circuit chips:** the blueprint's design let the circuit lines show through the current chip.
  6. **Header on phones:** at 360 px the header was too wide. The Install button is now hidden below 400 px, and large gem counts show as "4.8K".
  7. **Netlify:** the build now uses `VITE_API=off`, because Netlify cannot run the server.
- **Checks:**
  - **Server:** 10 automatic tests pass (`npm test` in `server`).
  - **Byte:** the new drawing matches the old one pixel for pixel in all 175 combinations of colour, accessory and mood.
  - **Browser:** the blueprint's checklist was run on both the dev server and the production build (with the security headers); 26 of 26 checks pass, with 0 console errors.
  - **Without the server:** the app keeps working offline.
  - **App manifest:** Chrome reads the new manifest with no errors and reports the app as installable.
  - **`VITE_API=off` build:** no log-in, as before.
  - **Lint:** no new lint warnings.
- **Known limits:**
  - There is no "forgot password".
  - The admin PIN still lives in the browser.
  - Gems can still be edited by a determined user.
  - An installed app's icon is refreshed by the device on its own schedule.
  - German, Spanish and Russian show the new texts in English.
- **Tokens / Duration / Human review:** _fill in_ (try signing up and logging in on two browsers before the competition).

## Entry 028 — The whole site in the son.html design, plus forgot password, server admins and checked gems

- **Date / time:** 2026-12-10 (UTC+03:00)
- **Prompt (summary):** "Could you please complete the 'still missing' and when I sent you the son.html file I meant completely redesign the whole website to be like that so that it is original and not too similar to Duolingo."
- **Inputs given:** son.html (Desktop, not in the project) and the list of known limits from Entry 027.
- **Done — the missing features:**
  - **Forgot password:** there is no e-mail, so each account gets a one-time **recovery code** (shown after signing up, with copy / download and an "I saved it" tick). *Log in → Forgot password?* uses it to set a new password; a new code is then shown. Codes are stored only as scrypt hashes, like passwords.
  - **Settings → Account:** change the password (other devices are logged out) and make a new recovery code. Both need the current password.
  - **Real admins:** the first account on a server gets the admin role; `npm run make-admin` adds or removes others. The admin settings are now saved on the server for every learner, and only admins may change them (the server checks this on every save). The PIN is only used without the server.
  - **Gems checked on the server:** gems can only grow by what quests and unit chests can really pay in a day; shop items must be paid for, and only owned items can be worn. If the browser sends more, the server corrects it and the app shows the corrected numbers.
  - **Installed app icons:** this cannot be forced by a website. It is explained in the README under *Known limits*.
- **Done — the redesign:**
  - **Design tokens:** son.html's colours for light and dark, the Plus Jakarta Sans font (stored in the project), 1.5 px borders, one teal accent and small "code" labels in JetBrains Mono.
  - **Frame of every page:** the top bar with *Section* and *Hide menu*, pill-shaped menu links, a left panel (stats, Byte's tip, quests, league) and a footer (language, notifications opening upwards, theme, install, log-out). The phone bottom bar and the right panel were replaced.
  - **Less like Duolingo:** flat sentence-case buttons instead of chunky 3D capital-letter buttons; no extra-black rounded font; the round "Path" view was removed; lessons got a control-bar header, square progress markers, circuit-strip "New idea" cards and calmer feedback bars; the gradient banners became plain cards.
  - Every page was updated through shared styles. A few colours specific to one page (for example green and red answer feedback in some labs) were kept.
- **Checks:**
  - **Server:** 15 automatic tests pass; the 5 new ones cover the first account being admin, the gem limit and paid shop items, admin rights, password change and the recovery reset.
  - **Browser, new features:** 13 of 13 checks pass (recovery code screen, wrong / right current password, new code, old code refused, reset with a code typed in lower case, admin gating on the website and on the server), with 0 console errors.
  - **Browser, Entry 027 checklist:** 26 of 26 pass again (the "Path" check was changed to "the path view is removed", and the log-out button is now looked for in the footer).
  - **Screenshots:** 7 pages at 1280 px and 360 px, light and dark, plus log-in and forgot-password. No page scrolls sideways at 360 px.
  - **Lint and build:** no new lint warnings; the build works.
- **Known limits:**
  - XP from lessons is still trusted (the server does not re-mark answers). Gems are limited, as described above.
  - A learner who loses both the password and the recovery code must make a new account.
  - Russian text uses the Inter font, because Plus Jakarta Sans has no Russian letters.
  - The new texts are in English, Turkish and French. German, Spanish and Russian show them in English.
- **Tokens / Duration / Human review:** _fill in_ (a person should click through the main pages in light and dark before the competition).

## Entry 029 — "Forgot password?" by e-mail through the team's Gmail account

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** the team has a Gmail account that sends automatic e-mails for another project and asked whether ByteGuard can use it too. The AI explained that both projects can share it (separate app passwords, a shared limit of about 500 e-mails a day). It said the normal Gmail password is never needed and should be changed if it was shared in a chat. The team made an app password and said "start building it".
- **Done:**
  - **Server:** sends "reset your password" e-mails with nodemailer through Gmail (in English, Turkish or French, sender name "ByteGuard Academy"). The link holds a random secret; only its SHA-256 fingerprint is stored, and it works once, for 30 minutes. The answer is the same whether or not an address has an account, so the page cannot be used to find out who is registered.
  - **Website:** *Forgot password?* asks for the e-mail and shows "Check your e-mail". The link opens a new *Choose a new password* page, which logs the learner in and logs out their other devices. Recovery codes stay available with one click, and are the only option when no e-mail is set up.
  - **Settings:** the Gmail address and app password go only in `server/.env`, which is not in Git or the zip. The team pastes the app password themselves; the AI never saw it. `server/.env.example` explains the lines.
- **Bug found by the test and fixed:** going from "Check your e-mail" to the link in the same tab kept showing the old screen, because the page was reused; each log-in page now starts fresh.
- **Checks:**
  - **Server:** 16 of 16 automatic tests pass. The new test covers an unknown address getting the same answer with no e-mail sent, the Turkish e-mail, a wrong link, the link working once, and the old password no longer working.
  - **Browser, e-mail reset (with test e-mails that are printed instead of sent):** 8 of 8 pass.
  - **Browser, Entry 028 account checks:** 13 of 13 pass. **Entry 027 checklist:** 26 of 26 pass. 0 console errors.
  - **Not yet tested:** a real e-mail through Gmail. That needs the team's app password in `server/.env`.
- **Tokens / Duration / Human review:** _fill in_ (send yourself a real reset e-mail once the app password is in place).

## Entry 030 — Ghost Duels, the Daily Zero-Day Crisis and Red Team vs Blue Team

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** the team sent eight ideas (in Turkish) to make the site more social. They asked the AI to sum them up, judge which ones really improve the site, and build those.
- **Assessment of the eight ideas:**
  - **Built:**
    - #4 *Async "ghost" duels* together with #7 *Challenge-a-friend link*. One feature: a friend link is a ghost duel against one chosen run. It works with only a few learners, needs no one to be online at the same time, and reuses the Phish or Legit game.
    - #6 *Daily Zero-Day crisis*. A strong reason to come back every day; story-based decisions teach incident response, which the lessons only touch on.
    - #2 *Red Team vs Blue Team* on the Leagues page. The league table was still "just you"; a team tug-of-war gives every XP a shared purpose with no names on show.
  - **Later:**
    - #1 *Real-time 1v1*. Needs live connections (WebSockets) and enough players online at once; ghost duels give most of the fun now.
    - #5 *SOC clans*. Needs groups, invitations, leaving and kicking, and moderation of clan names; better once there are many learners.
  - **Not recommended:**
    - #3 *Community scenario studio*. Learner-written content shown to children needs moderation, and wrong security advice would be published under our name.
    - #8 *Bug bounty and live threat feed*. Depends on #3; a live public feed of learners' findings raises privacy problems for minors.
- **Done:**
  - **Shared files** (`app/src/shared/duel.js`, `crisis.js`), used by both the website and the server:
    - the same "seed" number always gives the same 8 messages, so both players get the same duel;
    - they score duels and crises;
    - answers less than 0.3 s apart are refused as impossible.
  - **Server** (`server/src/routes/arena.js`, three new tables):
    - saves duel runs and gives a random nameless ghost, or the run behind a friend link (with the sharer's name);
    - keeps only the first crisis try per day and gives today's numbers (players, average, % of players beaten);
    - puts each learner in the smaller team every week and compares teams by average XP.
    - The server re-scores everything itself, and none of this gives gems.
  - **Website:**
    - new pages *Ghost Duels* (`/duels`, `/duels/<link>`) and *Daily Crisis* (`/crisis`);
    - a *Red Team vs Blue Team* card with a rope on *Leagues & Quests*;
    - two cards in the Practice Hub, and admin switches for all of them;
    - five crisis stories (ransomware, phishing wave, data leak, fake Wi-Fi, voice scam), each with 3 decisions, in English, Turkish and French;
    - the other texts in English, Turkish and French; menu names in all six languages.
    - Without the server, duels are against Byte and the crisis works alone.
- **Bugs found by the tests and fixed:**
  - Opening a duel link while a result was on screen kept the old result.
  - The crisis forgot it had been played. Saving XP wrote a whole copy of the progress over the "played today" mark. The same mistake sometimes lost a new best score in *Phish or Legit?*; both are fixed.
  - An old copy of the server kept running in the background and hid the new routes; it was stopped and the server restarted.
- **Checks:**
  - **Server:** 19 of 19 automatic tests pass (3 new: duels, crisis, teams).
  - **Browser:** 16 of 16 new checks pass (duel, friend link, broken link, crisis once a day, teams, dark mode, no sideways scrolling at 360 px), with 0 console errors.
  - Lint shows no errors, and the build works.
- **Tokens / Duration / Human review:** _fill in_ (play a duel against a teammate with the friend link, and read the five crisis stories in Turkish).

## Entry 031 — Live 1v1 duels (real time)

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** "Now build the real-time 1v1 duel too" (idea #1, which Entry 030 had put under "later").
- **Choices made:**
  - **Server-Sent Events** instead of WebSockets: the page keeps one connection open and the server pushes the duel's state through it; moves are normal requests. Browsers and Express support this without a new package, and it goes through the existing `/api` proxy and login cookie.
  - The **server measures the time** of every answer (not the browser), so speed cannot be faked; answers less than 0.3 s apart are refused.
  - The same 8-message race as the ghost duels (same seed means same messages), so the game, the scoring file and the screens are shared.
  - **Privacy:** random opponents are nameless; only a friend who joins a room by link sees the name. The page shows how many learners are online, never who.
  - **Fairness:** at most 2 minutes per duel. A player whose page is closed for 15 s loses (so leaving cannot avoid a loss). Normal practice XP only, no gems.
- **Done:**
  - **Server** (`server/src/routes/live.js`): event stream, random opponents, rooms with 6-letter codes, answers, results. Finished live runs are saved as ghosts (the saving code moved to `server/src/lib/duelRuns.js`, shared with the ghost duels).
  - **Website:**
    - new page `/live`, and `/live/CODE` for invitation links: a start screen, searching, a room with code and link, a 3-2-1 countdown, the race with the opponent's bar moving live, "waiting for your opponent", and the result with the explained messages;
    - a *Play live* card on the Ghost Duels page, and an admin switch;
    - texts in English, Turkish and French (the admin name in all six languages).
    - The pieces shared with the ghost duels moved to `components/DuelParts.jsx`.
- **Bugs found by the tests and fixed:**
  - The first click right after the countdown was ignored when the computer's clock was slightly ahead of the server's. The page no longer drops it, and resends it if it arrived a moment too early.
  - A resent answer could be overtaken by the next one and both were lost; answers are now sent strictly one after another.
  - Opening a room link while an old result was on screen showed no message.
  - On phones, the score boxes wrapped.
- **Checks:**
  - **Server:** 21 of 21 automatic tests pass. 2 new tests use real event streams: matching, the same messages for both, "too fast", out of order, the result pushed to both, runs saved as ghosts, friend rooms and names, own room, unknown room, leaving gives the win, a closed room.
  - **Browser:** two separate Chrome windows played each other through the real website: 16 of 16 checks pass with 0 console errors (friend room, live progress, win/lose, random match without names, leaving after 15 s, phone width, dark mode, dead link).
  - **Earlier checks:** the Entry 030 browser test still passes 16 of 16 after the shared-pieces change. No lint errors, and the build works.
- **Tokens / Duration / Human review:** _fill in_ (play one live duel between two real devices on the same server).

## Entry 032 — The whole site in all six languages

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** "Finish translations in all languages please and back up the latest version to my drive" (first part of a longer request; the layout fix and the deep analysis follow in the next entries).
- **Choices made:**
  - **Tone:** German uses "du" and Spanish uses "tú", like the French and Turkish texts. Russian uses the polite "вы", which is normal for learning apps in Russian.
  - **What stays the same in every language:** commands, code, web addresses, flags, port numbers and the official English names of the OWASP Top 10 risks. That way the answers to the labs work everywhere.
  - **Size:** the lesson files for French, German, Spanish and Russian (180 to 270 KB each) are **downloaded only when someone picks that language**, so the first page does not get bigger. While a new language downloads, the screen keeps the old one, so nobody sees half-translated pages.
- **Done:**
  - **Interface:** every button, menu and message in German, Spanish and Russian (commit "Translate the whole interface…"; French and Turkish were already done).
  - **Lessons:** all 17 units (every card, question, answer and explanation) in French, German, Spanish and Russian (`app/src/content/fr.json`, `de.json`, `es.json`, `ru.json`).
  - **Other texts:** glossary, Phish or Legit messages, Mini-CTF stories, cheat sheets, careers, interview questions, resume lines, the code review lab and the malware lab in French, German, Spanish and Russian (`app/src/data/translations/`).
  - **Daily Crisis:** the five stories in German, Spanish and Russian (French and Turkish were already done).
  - **"Forgot password?" e-mail:** now also in German, Spanish and Russian; the server accepts those languages for it.
- **Checks:**
  - A script checked that every new data file has exactly the same parts as the Turkish one, and that all 115 crisis texts exist in all six languages.
  - **Server:** 21 of 21 automatic tests pass. Lint shows no errors, and the build works.
  - **Browser:** 16 of 16 checks for the lessons (a lesson opens in each of the six languages from a fresh start, and switching to German in Settings changes the next lesson at once) and 8 of 8 for the other texts (Russian and German glossary, Spanish cheat sheets, French careers, and the crisis in German, Spanish and Russian). 0 console errors.
- **Limits:** translations were written by the AI. A native speaker should read at least one unit per language before the competition.
- **Tokens / Duration / Human review:** _fill in_ (switch to each language once and read a lesson).

## Entry 033 — No more empty screens on wide monitors

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** "There are some issues about most of the screen being background in some sectors."
- **What was wrong (measured):** on a 1920 px screen, most pages used a 672 px column in the middle of a 1056 px space, so about a third of the space next to the left panel was empty, plus wide empty bands at both sides of the frame. A script measured how much of the width each page really used.
- **Choices made:**
  - Two shared layouts instead of fixing each page by hand: **page-grid** (one column on phones and laptops, two columns of cards from 1280 px) and **page-focus** (a wider centred column for games and step-by-step screens such as duels, the crisis and the mock interview).
  - Lessons, quizzes and *Phish or Legit?* keep their narrow centred column on purpose: one question at a time is easier to read, like other learning apps.
  - The frame (menu, page, footer) grows from 1400 px to 1600 px.
- **Done:**
  - Practice Hub, Labs, Puzzles, Leagues, Profile, Settings, Guidebook, Rules and Portfolio show their cards in two columns. The Glossary shows all its words across the full width (three columns on very wide screens).
  - Pages with a natural "main + side" split got one: Threat of the Week (this week left, archive right), Mini-CTF (challenges left, the toolbox stays in view on the right), Careers (jobs left, interview and resume help right), Gem Shop (gems and items left, Byte's wardrobe right), Cheat Sheets (sections in two columns).
  - The Learn page uses the full width next to the left panel.
- **Checks:**
  - **Browser:** all 25 main pages at 1920, 1366, 1024 and 390 px: 26 of 26 checks pass at each size (no sideways scrolling, 0 console errors), and the screenshots were looked at one by one.
  - The translation checks from Entry 032 still pass (16 of 16 and 8 of 8). Lint shows no errors, and the build works.
- **Tokens / Duration / Human review:** _fill in_ (open the site on a big monitor and on a phone).

## Entry 034 — Deep analysis: where the site fell behind, and the fixes

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt (summary):** "Do a deep analysis on the parts where the site really falls behind and fix them."
- **How the analysis was done:** the AI read every page and the server code, compared the features with well-known learning apps (mechanics only, not their look), measured the download size, scanned all 25 main pages for accessibility problems, and checked the security setup.
- **What fell behind (found):**
  1. **The league was fake.** *Leagues & Quests* showed a table with only you in it, with a note saying real leagues "need a server". The server existed, so this was the biggest gap.
  2. **Outdated texts.** Settings and the admin panel still said "everything is saved only in this browser", which is wrong now that accounts exist.
  3. **Admin statistics only looked at the admin's own device**, so a teacher could not see how the class was doing.
  4. **The first download carried the Turkish lessons** even for learners who never use Turkish.
  5. **Three small accessibility gaps:** the lesson screen, the welcome screen and the *Phish or Legit?* start screen had no main heading or main area for screen readers.
  6. **Link previews:** a shared link showed no title or picture in chat apps.
  - Already fine: passwords are stored with scrypt, logins are rate-limited, cookies are httpOnly and sameSite, and scores of duels and crises are checked by the server.
- **Done:**
  - **Real weekly leagues** (server `routes/arena.js`, new table `league_members`): groups of up to 30, five leagues (Bronze to Diamond), top 5 move up and bottom 5 move down each week. Names are private unless the learner switches on *Settings → Show my name in the league*. At most 2,000 XP a day counts, so a faked number cannot run away with the table. The league also shows in the left panel ("Place 2 of 2 this week").
  - **Class statistics for admins** (`GET /api/admin/stats`): number of accounts, learners active in the last 7 days, results per unit and the 10 hardest questions over every account. No names.
  - **Texts corrected** in Settings and the admin panel, in all six languages.
  - **Smaller first download:** Turkish lessons now load only when someone picks Turkish, like the other languages. The main file went from 246 KB to 194 KB (compressed), about 21 % smaller.
  - **Accessibility:** the three missing headings / main areas were added.
  - **Link preview tags** in `app/index.html`.
- **Checks:**
  - **Server:** 23 of 23 automatic tests pass, with two new ones (league: private names, the 2,000 cap, moving up; statistics: only admins can open them).
  - **Browser:** 8 of 8 league checks with two real accounts (the other learner shows as "Learner", your own name shows, the table is in the right order, the left panel shows your place, the Settings switch is there, Turkish lessons still load). The translation checks still pass (16 of 16 and 8 of 8). The accessibility scan finds **0 problems** on all 25 pages. Lint shows no errors, and the build works.
- **Not done (left as known limits):** lesson XP is still reported by the browser (see README, *Known limits*). The 2,000-a-day cap limits the damage in leagues.
- **Tokens / Duration / Human review:** _fill in_ (make two accounts, open *Leagues & Quests* with both, and try the name switch in Settings).

## Entry 035 — XP is checked by the server too

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt:** "make the XP checked by the server too"
- **Choice made:** the server checks XP **the same way it already checked gems**: it compares each save with the last one and allows only what real activities can give. The other option was to send every single answer to the server and mark it there. That would mean rewriting all lessons and labs, and the app would no longer work offline, so it was not chosen.
- **The rules (in `app/src/shared/course.js`, used by the website and the server):**
  - **First time:** each lesson, lab, checkpoint, threat, extra lab or CTF flag gives its normal XP (plus the perfect and challenge bonuses) **once per account**. The server keeps its own list of what already paid (the `completed_steps` table), so removing a lesson from the browser's list and finishing it again does not pay twice. Made-up lesson names give nothing.
  - **Again and again:** replays and practice (Practice Hub, duels, crisis, puzzles, Phish or Legit) give at most **1,000 XP a day** (new table `xp_ledger`). A real learner stays far below this.
  - **XP history** (XP per day, used by the streak calendar and the weekly league) may only rise as much as the XP itself, so XP can't be moved into an old week either.
  - **Starting over** (Settings → Reset) empties the server's list, so the lessons can be earned again.
  - **First save of a new account** (progress made before signing up) may carry up to 1,000 XP for each day in its history, plus the first-time XP of everything finished.
  - Too much XP is **corrected, not refused**, and the website takes the corrected number at once.
- **Done:** new `server/src/lib/xp.js`, used in `routes/me.js`. The XP amounts, the threat list and the CTF points moved into `shared/course.js` so both sides use the same numbers.
- **Checks:**
  - **Server:** 24 of 24 tests pass. The new test covers: a real lesson is accepted, a made-up lesson gives nothing, 99,999 XP is cut to 1,110, the daily replay limit, removing and re-adding a lesson, XP moved into an old week, extra labs and CTF flags, and starting over.
  - **Browser:** a real lesson played to the end gives 110 XP and the server keeps exactly 110; replaying it is accepted too (4 of 4). A second check (4 of 4): an honest 20 XP stays. 99,999 XP typed into the browser's data becomes 1,000 on the server, and the page shows 1,000 at once. 0 console errors. The league check (8 of 8) and the language checks still pass. Lint shows no errors, and the build works.
- **Still possible:** someone who fakes the answers of a lesson still gets that lesson's XP once. That can never be more than the whole course gives.
- **Tokens / Duration / Human review:** _fill in_ (finish a lesson while logged in and check the XP stays the same after reloading).

## Entry 036 — Second deep analysis: correcting mistakes, and a fuller left column

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompts:** "Do another deep analysis and fix what's still behind. Your main focus should be correcting the mistakes." Then, during the work: "The side part that shows your XP doesn't go all the way down… add little parts from the other sections like word of the day from the glossary. Also the part that says *Section: Learn*: make that a part where we can see our profile."
- **How the mistakes were searched for (automatic checks, then reading the code):**
  - Every one of the 847 text names used in the code exists in all 6 languages.
  - A browser visited **111 pages in all 6 languages** (every page, lesson, lab, checkpoint, test-out and guidebook), looking for raw text names, "undefined", unfilled `{placeholders}`, leftover English and page errors. **Nothing wrong was found**, apart from real lesson content such as `auth.log`.
  - The same check covered all admin pages in all 6 languages.
  - All lesson content: in every language, each question has the same right answer, option count and structure as English.
  - The generated practice questions and the lesson facts most often gotten wrong (hashing, encryption, ports, HTTPS, Wi-Fi) were checked by hand: correct.
  - A check for text that is cut off because it doesn't fit, in all 6 languages, at laptop and phone size.
- **Mistakes found and corrected:**
  1. **Two devices could overwrite each other.** A tab left open with an old copy saved over newer progress from another device. Now each save names the account version it was built on. The server refuses an out-of-date save, and the website combines both copies (`app/src/sync/merge.js`): finished lessons, XP, gems and XP per day from both devices are kept, and settings changed here win. A tab that comes back into view downloads newer progress. Saves now go out one at a time.
  2. **The admin question editor changed a question in every language.** A Turkish teacher fixing a typo would have replaced the French, German… text too. Rewrites are now saved per language, the editor says so, and the admin list shows the questions in the admin's language. Older saved rewrites still work.
  3. **Restoring a backup after a reset lost replay XP.** The new XP check (Entry 035) only allowed 1,000 XP for the whole import. A reset account is now treated like a new one.
  4. **The XP and gem limits used UTC days** (they reset at 03:00 in Turkey). They now use the server's own date, like the leagues.
  5. **Dates showed as 2026-12-13 in every language** (league, Red vs Blue, daily crisis, certificate refresher). They now follow the language (13 Dec 2026, 13.12.2026, 11 дек. 2026 г.).
  6. **Cut-off text:** the Russian "Дней подряд" in the left panel, puzzle topic names (even in English) and the monthly event title on phones now wrap instead of being cut.
  7. **League card:** after logging out and in as someone else, the previous learner's table could flash for a moment. Fixed.
  8. **The admin labels said "Right panel"** for the panel that is on the left. Corrected in all languages.
  9. **Start scripts:** with an older Node.js (for example version 20) the server failed with an unclear error. Both scripts now check for 22.12 or newer and say what to do. On a Mac, closing the window now also stops the server program itself.
- **Requested additions:**
  - **Left column:** below the league are new small cards: *Word of the day* (glossary), *Threat of the Week*, today's *Daily Crisis* (played or not), the puzzle rating and the review cards waiting. Each opens its page. On wide screens this group stays in view below the header while scrolling, so the column no longer ends in an empty space. The cards load after the page appears (2.6 KB), and pages an admin switched off are left out. Admins can hide the whole group (*Admin → Pages*).
  - **Profile spot:** the "Section: Learn" chip is now the learner's profile: their Byte, name, rank and XP, opening *Profile & Certificates*.
- **Checks:**
  - **Server:** 26 of 26 tests pass. New ones: an out-of-date save is refused with the newer copy, combining two copies keeps both devices' work, and a backup import after a reset is accepted.
  - **Browser:**
    - two devices on one account: 6 of 6;
    - a Turkish-only question rewrite: 4 of 4;
    - league: 8 of 8;
    - XP: 4 of 4 and 4 of 4;
    - languages: 16 of 16 and 8 of 8;
    - accessibility: 0 problems on 25 pages;
    - no sideways scrolling at 1024 px: 26 of 26.
  - Lint shows no errors, and the build works. The first download is 196 KB (was 194 KB).
- **Tokens / Duration / Human review:** _fill in_ (open the site on a phone and a computer with the same account, and look at the new left column on a long page).

## Entry 037 — Left column cards without a scroll bar

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt:** "Don't make that part slidable, only plain and simple."
- **Done:** the cards in the left column (word of the day, threat, crisis, puzzles, reviews) no longer sit in a box with its own scroll bar. They are a plain list again, a little more compact so all five fit on a 1366 × 768 laptop screen. They still stay in view below the header while the page scrolls.
- **Checks:** screenshot at 1366 × 768 with the menu open: all five cards visible, no scroll bar, 0 console errors. Lint shows no errors.
- **Tokens / Duration / Human review:** _fill in_

## Entry 038 — The bottom bar moves to the top

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt:** "Carry this part to the top" (with a screenshot of the bar with the ByteGuard name, language, install, notifications, theme and log-out).
- **Done:** that bar (formerly the footer, now `components/layout/TopBar.jsx`) is now the first thing on every page, above the profile and the menu. The notifications list opens downwards instead of upwards. The menu bar below it still stays at the top while scrolling. README updated.
- **Checks:** screenshot with the notifications open; no sideways scrolling on 26 pages at 390 px and 1366 px (26 of 26 each); accessibility scan: 0 problems; league check 8 of 8; lint shows no errors.
- **Tokens / Duration / Human review:** _fill in_

## Entry 039 — A bigger, professional lesson catalogue grouped by domain

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompt:** "Please increase the catalogue of lessons and categorise the topics like Web apps and SQL differently and more professionally", with a list of 100 subjects in 8 domains (network, application, identity, cloud & infrastructure, cryptography & data protection, GRC, threat intelligence & incident response, emerging). "Divide them into parts and categorise according to their association to the topic. Choose the lessons you would like to add."
- **Done:**
  - **Track 1 is now the "Professional Path":** 18 units (was 10) in 10 domains, with a heading for each domain on the *Learn* page and how many of its units are done. Existing units got professional names (for example "Web Apps and SQL" → "Web Application Security", "Linux Basics" → "Operating System Security"). Track 0 did not change.
  - **8 new units, 35 new lessons, each with a checkpoint:**
    - Network Defence: network access control and proxies, DNS security, DDoS protection, monitoring and honeypots;
    - Secure Software Development: secure development life cycle, SAST/DAST/fuzzing, API security with OAuth and JWT, memory safety;
    - Advanced Identity Security: SAML and OIDC, Active Directory, RBAC and ABAC, identity threat detection;
    - Cloud & Container Security: shared responsibility, CSPM and CASB, infrastructure as code, containers and Kubernetes;
    - Data Protection: classification and DLP, encryption at rest, tokenization and masking, key management, post-quantum cryptography;
    - Risk, Compliance & Resilience: risk management, ISO 27001 and NIST CSF, GDPR/HIPAA/PCI DSS, business continuity, policies and audits;
    - Security Operations: SIEM/SOAR/EDR/XDR, threat hunting with MITRE ATT&CK, digital forensics, vulnerability management, red/blue/purple teams;
    - Securing New Technology: AI attacks, IoT, industrial systems (OT/SCADA), smart contracts, insider threats.
  - Each lesson has 2 reading cards and 4 exercises (multiple choice, true/false, matching, fill-in or ordering, and a scenario), written in English and translated into Turkish, French, German, Spanish and Russian with the same answers.
  - **Opening order:** after Foundations, every domain opens, so learners can start where they like; inside a domain the units go in order; the capstone needs everything.
  - Icons, career roadmaps (the cloud, AppSec, GRC, SOC and forensics roles now point to the new units) and CV lines in all languages. README has a new "What learners study" section.
- **Checks:**
  - **Content:** all 35 new lessons have the same structure and answers in all 6 languages (only names like "Active Directory" or "ISO/IEC 27001" stay in English). Every translation key exists in every language.
  - **Server:** 26 of 26 tests pass. Against the running server, the 35 new lessons give their full XP (3,960), while 35 made-up lesson names are cut to the daily limit (1,110).
  - **Browser:**
    - new catalogue: 36 of 36 (domain headings, new units and renamed tab in 6 languages; the opening order; the first lesson of every new unit in every language; a new checkpoint);
    - every page in every language: no new problems;
    - accessibility: 0 problems;
    - no sideways scrolling on phones: 26 of 26.
  - Lint shows no errors, and the build works. The first download is 225 KB (was 196 KB), because the English lessons, which load first as the fallback language, are now about twice as many.
- **Tokens / Duration / Human review:** _fill in_ (read a few new lessons in your own language, and check that the new unit names and the domain order make sense to you).

## Entry 040 — Profile card in the top bar, then made compact

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompts:**
  1. "Replace the logo with the profile style I have shown in the image; style the colour and the text so it is appropriate to the site." (screenshot of another site's "Welcome back, [name]" card with a framed picture, a crown and two stat lines)
  2. "Align the welcome part with the profile to the buttons on the right like download and language selection buttons. Shortly, reduce the size of the top part of the page."
- **Done:**
  - The "ByteGuard Academy" logo at the top left is now the learner's profile card. It shows their Byte in a small framed picture, "Welcome back, [name]" with a gold crown (it shows the rank on hover), then XP, rank and streak in one small line. A new learner sees "Welcome," instead. It uses the site's teal and gold, and it opens *Profile & Certificates*.
  - The card is as tall as the buttons on the right, so the top bar is now one row (about 60 px instead of about 140 px). On phones, "Install app" and log-out show only their icons, so the buttons fit on one line.
  - The profile chip in the menu bar below was removed, because the card above now does the same job.
  - Texts in all 6 languages.
- **Checks:** screenshots in English, Russian and German, in the dark and light themes, on a laptop and a phone. No sideways scrolling at 390 px and 1024 px (26 of 26 each); accessibility: 0 problems; every translation key exists in every language. Lint shows no errors, and the build works.
- **Tokens / Duration / Human review:** _fill in_

## Entry 041 — One-row menu with a "More" list

- **Date / time:** 2026-12-11 (UTC+03:00)
- **Prompts:**
  1. "What do you think is the best menu style for this part? Offer me some options, will you?" (screenshot of the two-row menu with 16 pill links). Claude offered four styles: grouped dropdowns (recommended), a main row with "More", a side rail and one big "Menu" panel. The team chose **main row + "More"**.
  2. "Add Gem Shop and Settings to the main line menu; remove them from the More part."
  3. "Add Glossary there too, will you?"
- **Done:**
  - The menu is one row instead of two, and the "Hide menu" bar above it is gone. The header is now 55 px tall.
  - Nine pages are always in the row: Learn, Practice Hub, Hands-On Labs, Daily Crisis, Ghost Duels, Leagues & Quests, Glossary, Gem Shop and Settings. The other seven are in a "More" list that opens under its button. The list closes when you pick a page, click outside it or press Esc. When the open page is in the list, "More" lights up teal.
  - The row adapts to the screen:
    - wide screens show the full names;
    - laptops show short names ("Duels", "Shop");
    - tablets show icons only, and the name appears on hover;
    - phones show one "Menu" button that lists every page.
  - The switch-over widths were measured separately for each language, because Russian and French names are much longer than English ones.
  - New short names and the "Menu" word in all 6 languages. The old "Hide menu" / "Show menu" texts were removed.
- **Checks:**
  - Measured each language at the switch-over widths and at 1024, 768, 640 and 390 px. Nothing pokes out sideways, and the open list stays fully on screen.
  - Two problems found by these measurements were fixed:
    - at 1366 px the "More" list opened past the right edge;
    - on a 640 px tablet, the Turkish "More" button ran over the streak counter.
  - Accessibility: 0 problems. No sideways scrolling: 26 of 26. Every translation key exists in every language.
  - Lint shows no errors, and the build works.
- **Tokens / Duration / Human review:** _fill in_ (open the menu on your own laptop and phone, and check that the nine main pages are the ones you want)
