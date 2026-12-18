// Printable quick references (blueprint #76: cheat sheets and reference library).
// Each sheet is a concise list of [term, meaning] rows grouped in short, tidy sections.
// English here; translated core sheets in data/translations/<language>.js are merged by id.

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
  {
    id: 'http',
    title: 'HTTP & security headers',
    sections: [
      {
        title: 'Status code families',
        rows: [
          ['200 / 201 / 204', 'OK, Created, No Content — request succeeded.'],
          ['301 / 302', 'Permanent or temporary redirect to another URL.'],
          ['401 Unauthorized', 'Not logged in (missing or invalid credentials).'],
          ['403 Forbidden', 'Logged in, but not allowed to access this resource.'],
          ['404 / 429', 'Not Found / Too Many Requests (rate limited).'],
          ['500 / 502 / 503', 'Server error, bad gateway, or service unavailable.'],
        ],
      },
      {
        title: 'Must-have security headers',
        rows: [
          ['Content-Security-Policy', 'Restricts where scripts, styles, and frames can load from (blocks XSS).'],
          ['Strict-Transport-Security', 'Forces browsers to use HTTPS only (HSTS).'],
          ['X-Content-Type-Options', 'nosniff stops browsers guessing executable MIME types.'],
          ['X-Frame-Options', 'DENY or SAMEORIGIN prevents clickjacking in hidden iframes.'],
          ['Set-Cookie flags', 'HttpOnly + Secure + SameSite=Lax/Strict protect session cookies.'],
        ],
      },
    ],
  },
  {
    id: 'crypto',
    title: 'Cryptography & hashing',
    sections: [
      {
        title: 'Core primitives',
        rows: [
          ['Symmetric (AES-GCM)', 'Same secret key encrypts and decrypts. Fast for bulk data.'],
          ['Asymmetric (RSA / ECDSA)', 'Public key encrypts or verifies; private key decrypts or signs.'],
          ['Hash (SHA-256)', 'One-way fingerprint for integrity checks — not reversible.'],
          ['Password KDF (Argon2 / scrypt)', 'Intentionally slow salted hashes for storing passwords safely.'],
          ['HMAC', 'Keyed hash proving both message integrity and authenticity.'],
        ],
      },
      {
        title: 'Common mistakes to avoid',
        rows: [
          ['Base64 / Hex != encryption', 'Encoding only changes format; anyone can reverse it instantly.'],
          ['MD5 & SHA-1', 'Broken for security and signatures; never use for passwords.'],
          ['Reusing nonces / IVs', 'Breaks confidentiality in stream and GCM modes.'],
          ['Hardcoded keys', 'Keep keys in a KMS or secrets manager, never in source code.'],
        ],
      },
    ],
  },
  {
    id: 'windows',
    title: 'Windows & PowerShell triage',
    sections: [
      {
        title: 'High-signal Windows Event IDs',
        rows: [
          ['4624 / 4625', 'Successful logon / Failed logon (watch Logon Type 3 & 10).'],
          ['4672', 'Special privileges assigned to a new logon (admin session).'],
          ['4688 / Sysmon 1', 'New process created (enable command-line auditing).'],
          ['4720 / 4732', 'New local/domain user created / Added to privileged group.'],
          ['7045 / 4698', 'New service installed / New scheduled task (persistence).'],
        ],
      },
      {
        title: 'Quick PowerShell triage commands',
        rows: [
          ['Get-NetTCPConnection', 'List active TCP connections and owning process IDs.'],
          ['Get-Process | Sort CPU -Desc', 'Spot unusual or resource-heavy running processes.'],
          ['Get-LocalGroupMember Administrators', 'Verify who holds local admin rights on the host.'],
          ['Get-ScheduledTask', 'Inspect scheduled tasks for attacker persistence.'],
          ['Get-FileHash file -Algorithm SHA256', 'Hash a suspicious file to check threat intel.'],
        ],
      },
    ],
  },
  {
    id: 'networking',
    title: 'Networking, CIDR & DNS',
    sections: [
      {
        title: 'Private IP ranges & CIDR',
        rows: [
          ['10.0.0.0/8', 'Large private networks (16.7 million addresses).'],
          ['172.16.0.0/12', 'Medium private networks (172.16.x.x – 172.31.x.x).'],
          ['192.168.0.0/16', 'Home & small office LANs (65,536 addresses).'],
          ['/24  (255.255.255.0)', '254 usable hosts — standard office subnet.'],
          ['/32', 'One exact IP address (ideal for tight firewall allowlists).'],
        ],
      },
      {
        title: 'DNS & email trust records',
        rows: [
          ['A / AAAA', 'Maps a domain name to an IPv4 / IPv6 address.'],
          ['MX', 'Specifies mail servers receiving email for a domain.'],
          ['SPF (TXT)', 'Lists servers allowed to send email for your domain.'],
          ['DKIM (TXT)', 'Cryptographically signs outgoing emails to prove integrity.'],
          ['DMARC (TXT)', 'Tells receivers to quarantine/reject spoofed mail (p=reject).'],
        ],
      },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud & IAM security',
    sections: [
      {
        title: 'IAM best practices',
        rows: [
          ['Lock down root', 'Enable hardware MFA on root and never use it for daily work.'],
          ['Least privilege', 'Grant only the exact actions and resources a role needs.'],
          ['Short-lived tokens', 'Prefer IAM roles / OIDC federation over static long-lived keys.'],
          ['Separate accounts', 'Isolate dev, staging, and production environments.'],
        ],
      },
      {
        title: 'Storage & monitoring',
        rows: [
          ['Block public buckets', 'Enable account-wide "Block Public Access" by default.'],
          ['Encrypt at rest & transit', 'Enforce TLS and KMS encryption for databases and storage.'],
          ['Audit logs on', 'Enable CloudTrail / Activity Logs across all regions.'],
          ['Billing alarms', 'Cost spikes often catch cryptojacking before other alerts.'],
        ],
      },
    ],
  },
  {
    id: 'sqli_xss',
    title: 'Web attacks & secure code',
    sections: [
      {
        title: 'SQL injection & XSS',
        rows: [
          ['SQLi root cause', 'Concatenating untrusted user input straight into SQL strings.'],
          ['SQLi fix', 'Always use parameterized queries / prepared statements.'],
          ['Stored / Reflected XSS', 'Untrusted input rendered as HTML/JS inside a victim’s browser.'],
          ['XSS fix', 'Escape output by context (textContent) and enforce a strict CSP.'],
        ],
      },
      {
        title: 'Access & request safety',
        rows: [
          ['IDOR / BOLA', 'Changing /orders/101 to /orders/102 exposes another user’s data.'],
          ['IDOR fix', 'Verify resource ownership on the server for every API call.'],
          ['CSRF fix', 'Use SameSite cookies plus anti-CSRF tokens on state changes.'],
          ['SSRF fix', 'Allowlist outbound hosts and block cloud metadata IPs (169.254.169.254).'],
        ],
      },
    ],
  },
  {
    id: 'soc_logs',
    title: 'SOC log triage & hunting',
    sections: [
      {
        title: 'Fast log-analysis one-liners',
        rows: [
          ['grep -i "failed" auth.log | wc -l', 'Count failed sign-ins to spot brute-force bursts.'],
          ['awk \'{print $1}\' access.log | sort | uniq -c | sort -nr | head', 'Top source IPs hitting a web server.'],
          ['grep -E "401|403|500" access.log', 'Filter authentication failures and server errors.'],
          ['journalctl -u ssh --since "1 hour ago"', 'Inspect recent SSH activity on systemd Linux hosts.'],
        ],
      },
      {
        title: 'High-signal alert triage',
        rows: [
          ['1. Verify context', 'Who is the user? Is the host critical? Was a change scheduled?'],
          ['2. Pivot on indicators', 'Search the same IP, hash, or account across EDR, DNS, and IAM.'],
          ['3. Check persistence', 'Look for new accounts, inbox rules, scheduled tasks, or keys.'],
          ['4. Escalate cleanly', 'Record timestamps (UTC), affected assets, and actions taken.'],
        ],
      },
    ],
  },
  {
    id: 'devsecops',
    title: 'Git, Docker & DevSecOps',
    sections: [
      {
        title: 'Secrets & code hygiene',
        rows: [
          ['.env in .gitignore', 'Never commit secrets, API keys, or private certs to Git.'],
          ['Revoke first', 'If a key hits a public repo, rotate it immediately—do not just delete commits.'],
          ['Pre-commit scanning', 'Enable secret scanning & push protection on repositories.'],
          ['Pin dependencies', 'Commit lockfiles and scan packages regularly (SCA / SBOM).'],
        ],
      },
      {
        title: 'Container hardening',
        rows: [
          ['Non-root USER', 'Run containers as a non-root user inside the Dockerfile.'],
          ['Minimal base images', 'Use slim or distroless images to shrink the attack surface.'],
          ['Read-only rootfs', 'Mount container filesystems read-only where possible.'],
          ['No Docker socket mount', 'Never expose /var/run/docker.sock to untrusted workloads.'],
        ],
      },
    ],
  },
  {
    id: 'ai_sec',
    title: 'AI & LLM security',
    sections: [
      {
        title: 'Key AI threat patterns',
        rows: [
          ['Prompt injection', 'Untrusted text tricks an LLM into ignoring rules or misusing tools.'],
          ['Sensitive data leakage', 'Confidential code or PII pasted into consumer AI tools may be retained.'],
          ['Excessive agency', 'AI agents with broad write/admin permissions cause wide blast radius.'],
          ['Data / model poisoning', 'Tampered training data introduces hidden backdoors or bias.'],
        ],
      },
      {
        title: 'Practical AI guardrails',
        rows: [
          ['Least-privilege tools', 'Give agents narrow, read-only permissions by default.'],
          ['Human in the loop', 'Require user confirmation before sending emails, payments, or writes.'],
          ['Approved workspace', 'Provide zero-retention enterprise AI + DLP warnings for staff.'],
          ['Validate outputs', 'Treat LLM outputs like untrusted user input before rendering or executing.'],
        ],
      },
    ],
  },
]
