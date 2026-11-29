// The glossary: plain-language definitions of security words.
// In lessons, these words get a dotted underline; tapping one shows its meaning.
// "match" lists the spellings to look for in lesson text (case doesn't matter).
// English here; other languages in data/translations/<language>.js (see localized.js).

export const GLOSSARY = [
  { id: 'phishing', term: 'Phishing', match: ['phishing'], text: 'A fake message that pretends to come from someone you trust, to steal passwords, money or data.' },
  { id: 'smishing', term: 'Smishing', match: ['smishing'], text: 'Phishing by text message (SMS).' },
  { id: 'vishing', term: 'Vishing', match: ['vishing'], text: 'Phishing by phone call (voice phishing).' },
  { id: 'social-engineering', term: 'Social engineering', match: ['social engineering'], text: 'Tricking people, instead of computers, into giving access or information.' },
  { id: 'spoofing', term: 'Spoofing', match: ['spoofing', 'spoofed'], text: 'Faking where a message or call comes from, for example a fake caller ID or sender address.' },
  { id: 'credential-stuffing', term: 'Credential stuffing', match: ['credential stuffing'], text: 'Trying leaked email and password pairs on many other websites, hoping people reused them.' },
  { id: 'brute-force', term: 'Brute force', match: ['brute force', 'brute-force'], text: 'Guessing a password by trying a huge number of possibilities, usually with a program.' },
  { id: 'passphrase', term: 'Passphrase', match: ['passphrase', 'passphrases'], text: 'A password made of several random words. Long, strong and easy to remember.' },
  { id: 'password-manager', term: 'Password manager', match: ['password manager', 'password managers'], text: 'An app that stores all your passwords in an encrypted vault and fills them in for you.' },
  { id: 'mfa', term: 'MFA', match: ['MFA', 'multi-factor authentication'], text: 'Multi-factor authentication: logging in needs a second proof besides your password, like a code or a key.' },
  { id: 'passkey', term: 'Passkey', match: ['passkey', 'passkeys'], text: 'A login key stored on your device and unlocked with your fingerprint, face or PIN. It cannot be phished.' },
  { id: 'authentication', term: 'Authentication', match: ['authentication'], text: 'Proving who you are, for example with a password, a code or a fingerprint.' },
  { id: 'encryption', term: 'Encryption', match: ['encryption', 'encrypted', 'encrypts'], text: 'Scrambling data so only someone with the right key can read it.' },
  { id: 'hash', term: 'Hash', match: ['hash'], text: 'A one-way scrambled version of data. Websites should store password hashes, never the passwords themselves.' },
  { id: 'https', term: 'HTTPS', match: ['HTTPS'], text: 'The secure version of HTTP: data between your browser and the website is encrypted.' },
  { id: 'http', term: 'HTTP', match: ['HTTP'], text: 'The language browsers and websites use to send pages and data.' },
  { id: 'malware', term: 'Malware', match: ['malware'], text: 'Malicious software: viruses, spyware, ransomware and other harmful programs.' },
  { id: 'ransomware', term: 'Ransomware', match: ['ransomware'], text: 'Malware that locks your files and demands money to unlock them.' },
  { id: 'patch', term: 'Patch', match: ['patch', 'patches'], text: 'An update that fixes a bug or a security weakness.' },
  { id: 'vpn', term: 'VPN', match: ['VPN'], text: 'Virtual Private Network: encrypts your internet traffic through a trusted server, useful on public Wi-Fi.' },
  { id: 'firewall', term: 'Firewall', match: ['firewall', 'firewalls'], text: 'A security guard for network traffic: it allows or blocks connections based on rules.' },
  { id: 'default-deny', term: 'Default deny', match: ['default deny'], text: 'Blocking everything that is not explicitly allowed. The safest firewall starting point.' },
  { id: 'port', term: 'Port', match: ['port', 'ports'], text: 'A numbered "door" on a computer where a network service listens, like 443 for HTTPS.' },
  { id: 'ip-address', term: 'IP address', match: ['IP address', 'IP addresses'], text: 'The network address of a device, like 192.168.1.10.' },
  { id: 'packet', term: 'Packet', match: ['packet', 'packets'], text: 'A small piece of data sent across a network.' },
  { id: 'router', term: 'Router', match: ['router'], text: 'A device that sends packets on towards their destination.' },
  { id: 'server', term: 'Server', match: ['server'], text: 'A computer that offers a service to others, like a website or a database.' },
  { id: 'ssh', term: 'SSH', match: ['SSH'], text: 'Secure Shell: a way to control a computer remotely over an encrypted connection (port 22).' },
  { id: 'database', term: 'Database', match: ['database', 'databases'], text: 'An organised store of data, usually in tables with rows and columns.' },
  { id: 'sql', term: 'SQL', match: ['SQL'], text: 'Structured Query Language: the language used to ask a database for data.' },
  { id: 'sql-injection', term: 'SQL injection', match: ['SQL injection'], text: 'An attack where input typed into an app is run as SQL code by the database.' },
  { id: 'parameterized-query', term: 'Parameterized query', match: ['parameterized query', 'parameterized queries', 'prepared statements'], text: 'A query where user input is sent separately from the SQL, so it can never be run as code.' },
  { id: 'least-privilege', term: 'Least privilege', match: ['least privilege'], text: 'Giving people and programs only the access they really need.' },
  { id: 'cia', term: 'CIA triad', match: ['CIA triad', 'CIA'], text: 'The three goals of security: Confidentiality, Integrity and Availability.' },
  { id: 'confidentiality', term: 'Confidentiality', match: ['confidentiality'], text: 'Only the right people can see the information.' },
  { id: 'integrity', term: 'Integrity', match: ['integrity'], text: 'Information is not changed without permission.' },
  { id: 'availability', term: 'Availability', match: ['availability'], text: 'Systems and data work when people need them.' },
  { id: 'threat', term: 'Threat', match: ['threat', 'threats'], text: 'Something or someone that could cause harm.' },
  { id: 'vulnerability', term: 'Vulnerability', match: ['vulnerability', 'vulnerabilities'], text: 'A weakness that an attacker could use.' },
  { id: 'risk', term: 'Risk', match: ['risk'], text: 'How likely harm is, combined with how bad it would be.' },
  { id: 'asset', term: 'Asset', match: ['asset', 'assets'], text: 'Anything valuable that needs protecting: data, devices, accounts, reputation.' },
  { id: 'attack-surface', term: 'Attack surface', match: ['attack surface'], text: 'Every place an attacker could try to get in.' },
  { id: 'defence-in-depth', term: 'Defence in depth', match: ['defence in depth'], text: 'Using several layers of protection, so one failure is not a disaster.' },
  { id: 'insider', term: 'Insider threat', match: ['insider', 'insiders'], text: 'A risk from someone who already has access, like an employee.' },
  { id: 'hacktivist', term: 'Hacktivist', match: ['hacktivist', 'hacktivists'], text: 'An attacker motivated by a political or social cause.' },
  { id: 'ethical-hacker', term: 'Ethical hacker', match: ['ethical hacker', 'ethical hackers'], text: 'A security tester who only tests systems with written permission, to help fix them.' },
  { id: 'backup', term: 'Backup', match: ['backup', 'backups'], text: 'A copy of your files kept somewhere safe, so you can restore them after a loss.' },
]

// One big search pattern, longest terms first (so "SQL injection" wins over "SQL").
const ENTRIES = GLOSSARY.flatMap((entry) => entry.match.map((word) => ({ word, entry }))).sort(
  (a, b) => b.word.length - a.word.length,
)
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export const GLOSSARY_PATTERN = new RegExp(`\\b(${ENTRIES.map((e) => escape(e.word)).join('|')})\\b`, 'gi')

// Finds the glossary entry for a matched word.
export function findTerm(word) {
  const lower = word.toLowerCase()
  return ENTRIES.find((e) => e.word.toLowerCase() === lower)?.entry
}
