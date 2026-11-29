// Printable quick references (blueprint #76: cheat sheets and reference library).
// Each sheet is a list of [term, meaning] rows, grouped in sections.
// English here; other languages in data/translations/<language>.js (see localized.js).

export const CHEAT_SHEETS = [
  {
    id: 'everyday',
    title: 'Everyday safety checklist',
    sections: [
      {
        title: 'Accounts',
        rows: [
          ['One password per site', 'If one site leaks, the others stay safe.'],
          ['Use a passphrase', 'Four or more random words, e.g. "violin-cactus-rain-orbit".'],
          ['Password manager', 'Remembers every password for you; you remember one.'],
          ['Turn on MFA', 'An app code or security key stops most account takeovers.'],
        ],
      },
      {
        title: 'Spotting scams',
        rows: [
          ['Hurry + money or login', 'The classic sign of a scam. Slow down.'],
          ['Check the real domain', 'Read the address right-to-left from the first "/".'],
          ['Call back yourself', 'Use a number you already know, never the one in the message.'],
          ['Clicked by mistake?', 'Change the password, turn on MFA, tell your bank or IT. Fast is better than perfect.'],
        ],
      },
      {
        title: 'Devices',
        rows: [
          ['Update', 'Turn on automatic updates for the system and apps.'],
          ['Lock', 'A PIN or fingerprint on every phone and laptop.'],
          ['Back up (3-2-1)', '3 copies, 2 kinds of storage, 1 away from home.'],
        ],
      },
    ],
  },
  {
    id: 'linux',
    title: 'Linux commands',
    sections: [
      {
        title: 'Moving around',
        rows: [
          ['pwd', 'Show the folder you are in.'],
          ['ls -l', 'List files with permissions, owner and size.'],
          ['cd /path', 'Go to a folder. cd .. = up one level, cd ~ = home.'],
          ['cat file', 'Show a file.'],
          ['less file', 'Read a long file page by page (q to quit).'],
        ],
      },
      {
        title: 'Searching',
        rows: [
          ['grep "Failed" auth.log', 'Show the lines that contain a word.'],
          ['tail -f file', 'Watch new lines arrive in a log.'],
          ['find / -name "*.conf"', 'Find files by name.'],
        ],
      },
      {
        title: 'Permissions and processes',
        rows: [
          ['rwx', 'read, write, execute, for owner / group / others.'],
          ['chmod 640 file', 'Owner read+write, group read, others nothing.'],
          ['chmod o-rwx file', 'Remove every right from "others".'],
          ['sudo command', 'Run one command as the administrator (root).'],
          ['ps aux', 'List running programs.'],
          ['ss -tulpn', 'Show which ports are open and listening.'],
        ],
      },
    ],
  },
  {
    id: 'ports',
    title: 'Common ports',
    sections: [
      {
        title: 'Well-known ports',
        rows: [
          ['22 SSH', 'Secure remote login. Use keys, not passwords.'],
          ['23 Telnet', 'Old, unencrypted remote login. Should be closed.'],
          ['25 SMTP', 'Sending email between servers.'],
          ['53 DNS', 'Turns names into IP addresses.'],
          ['80 HTTP', 'Websites without encryption.'],
          ['443 HTTPS', 'Websites with TLS encryption.'],
          ['445 SMB', 'Windows file sharing. Never open to the internet.'],
          ['3306 MySQL', 'Database. Keep it private.'],
          ['3389 RDP', 'Windows remote desktop. A favourite target; use a VPN.'],
        ],
      },
      {
        title: 'Firewall basics',
        rows: [
          ['Default deny', 'Block everything, then allow only what is needed.'],
          ['Rule order', 'The first matching rule wins.'],
          ['Least privilege', 'Open a port only to the addresses that need it.'],
        ],
      },
    ],
  },
  {
    id: 'owasp',
    title: 'OWASP Top 10 (2021)',
    sections: [
      {
        title: 'The ten most critical web app risks',
        rows: [
          ['A01 Broken Access Control', 'Users can see or change things they should not.'],
          ['A02 Cryptographic Failures', 'Sensitive data not encrypted, or weak crypto.'],
          ['A03 Injection', 'Input treated as code: SQL injection, XSS.'],
          ['A04 Insecure Design', 'Security forgotten when the app was planned.'],
          ['A05 Security Misconfiguration', 'Default passwords, open storage, debug mode on.'],
          ['A06 Vulnerable Components', 'Old libraries with known holes.'],
          ['A07 Authentication Failures', 'Weak logins, no MFA, broken sessions.'],
          ['A08 Integrity Failures', 'Updates or data accepted without checking them.'],
          ['A09 Logging Failures', 'Attacks not logged or not noticed.'],
          ['A10 Server-Side Request Forgery', 'The server is tricked into fetching internal URLs.'],
        ],
      },
      {
        title: 'Fixes that solve the most',
        rows: [
          ['Parameterised queries', 'Stops SQL injection.'],
          ['Output encoding / textContent', 'Stops most XSS.'],
          ['Check permissions on the server', 'For every request, not only in the menu.'],
        ],
      },
    ],
  },
  {
    id: 'incident',
    title: 'Incident response',
    sections: [
      {
        title: 'The lifecycle (NIST)',
        rows: [
          ['1. Prepare', 'Plans, contacts, backups and logging before anything happens.'],
          ['2. Detect and analyse', 'Is it real? How bad? What is affected?'],
          ['3. Contain', 'Stop the spread: isolate devices, disable accounts.'],
          ['4. Eradicate', 'Remove the cause: malware, backdoors, the hole they used.'],
          ['5. Recover', 'Restore from clean backups and watch closely.'],
          ['6. Lessons learned', 'What went well, what to change. No blame.'],
        ],
      },
      {
        title: 'Golden rules',
        rows: [
          ['Keep the evidence', 'Never delete logs during an incident.'],
          ['Write everything down', 'Time, what you saw, what you did.'],
          ['Tell the right people early', 'Your manager, IT or security team.'],
        ],
      },
    ],
  },
]
