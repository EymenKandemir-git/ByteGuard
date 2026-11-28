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
- **Files changed:** Edited `AI_USAGE_LOG.md`.
- **Tokens:** _fill in from `/cost`_
- **Duration:** _fill in_
- **Human review:** _fill in_
