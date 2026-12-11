// Mock interview practice (blueprint #67) and resume helper (blueprint #65).
// Scripted questions: the learner answers in their own words, then compares
// with the key points a good answer covers.
// English here; other languages in data/translations/<language>.js (see localized.js).

export const INTERVIEW = [
  {
    id: 'why',
    kind: 'behavioural',
    q: 'Why do you want to work in cybersecurity?',
    points: ['A real reason or moment that got you interested', 'Something you have done to learn (courses, labs, CTFs)', 'What you want to protect or improve', 'Keep it short: 1 minute'],
  },
  {
    id: 'cia',
    kind: 'technical',
    q: 'What is the CIA triad? Give an example of each part.',
    points: ['Confidentiality: only the right people can read data (e.g. encryption)', 'Integrity: data is not changed without permission (e.g. hashes)', 'Availability: systems work when needed (e.g. backups, redundancy)', 'An example from real life for at least one'],
  },
  {
    id: 'phishing',
    kind: 'technical',
    q: 'A colleague says they clicked a link in a suspicious email. What do you do?',
    points: ['Stay calm and thank them for reporting it', 'Find out what happened: did they type a password or open a file?', 'Contain: reset the password, check MFA, isolate the device if needed', 'Check logs and warn others who got the same email', 'Write it down and learn from it (no blame)'],
  },
  {
    id: 'hashing',
    kind: 'technical',
    q: 'What is the difference between hashing and encryption?',
    points: ['Encryption is two-way: with the key you get the original back', 'Hashing is one-way: you cannot turn a hash back', 'Hashes are used for integrity and storing passwords (with salt, slow algorithms)', 'Encryption protects data you need to read again'],
  },
  {
    id: 'mistake',
    kind: 'behavioural',
    q: 'Tell me about a time you made a mistake. What did you do?',
    points: ['A real, honest example (not a disguised strength)', 'What you did to fix it, quickly', 'What you learned and changed afterwards', 'Use the STAR method: Situation, Task, Action, Result'],
  },
  {
    id: 'firewall',
    kind: 'technical',
    q: 'How does a firewall decide what traffic to allow?',
    points: ['Rules based on address, port and protocol', 'Rules are checked in order; the first match wins', 'Good practice: default deny, then allow only what is needed', 'Logging blocked traffic helps spot attacks'],
  },
  {
    id: 'ethics',
    kind: 'behavioural',
    q: 'You find a security hole on a website you use. What do you do?',
    points: ['Do not exploit it or look at other people\'s data', 'Report it to the owner (security contact, bug bounty or responsible disclosure)', 'Give enough detail for them to fix it', 'Keep it private until it is fixed'],
  },
  {
    id: 'learning',
    kind: 'behavioural',
    q: 'How do you keep up with new threats?',
    points: ['Name real sources (security news, advisories, podcasts)', 'Hands-on practice (labs, CTFs, home lab)', 'A community you learn with', 'A recent example you read about'],
  },
]

// Resume bullet ideas for each finished unit (the learner edits them).
export const RESUME_BULLETS = {
  accounts: 'Applied account security practices: unique passphrases, password managers and multi-factor authentication.',
  scams: 'Identified phishing, smishing and social-engineering techniques in realistic simulations.',
  devices: 'Hardened personal devices with updates, screen locks, safe Wi-Fi use and 3-2-1 backups.',
  homenet: 'Secured a home network: router settings, VPN basics and smart-home device risks.',
  money: 'Recognised online-shopping fraud and learned the response steps after a data breach.',
  family: 'Planned privacy settings and safe-online habits for family members of all ages.',
  mindset: 'Analysed assets, threats and risk with the CIA triad and defence-in-depth thinking.',
  network: 'Explained TCP/IP, ports and firewalls; built and tested firewall rules in a simulated lab.',
  linux: 'Used the Linux command line to inspect files, fix permissions and read logs.',
  crypto: 'Verified file integrity with SHA-256 and evaluated certificates and encryption choices.',
  webapps: 'Found and fixed SQL injection and other OWASP Top 10 risks in practice labs.',
  incident: 'Investigated a simulated brute-force attack from logs and chose containment steps.',
  internet: 'Explained DNS, HTTP and TLS, read URLs safely and analysed a packet capture for spoofing and tunnelling.',
  malware: 'Performed static triage of a defanged malware sample and extracted indicators of compromise.',
  iam: 'Designed role-based access with least privilege for a ten-person company.',
  netdefense: 'Explained network access control, DNS security, DDoS protection and honeypots for defending a network.',
  appsec: 'Applied a secure development life cycle: SAST, DAST, fuzzing and API security with OAuth and JWT.',
  identity: 'Explained federation with SAML and OIDC, Active Directory risks, RBAC and ABAC, and identity threat detection.',
  cloud: 'Assessed cloud security with the shared responsibility model, CSPM, infrastructure-as-code scanning and container hardening.',
  dataprot: 'Protected sensitive data with classification, DLP, tokenization and key management, and planned for post-quantum cryptography.',
  grc: 'Assessed risks and mapped controls to ISO 27001, NIST CSF, GDPR and PCI DSS; explained business continuity with RTO and RPO.',
  secops: 'Explained SOC tooling (SIEM, SOAR, EDR, XDR), threat hunting with MITRE ATT&CK, digital forensics and vulnerability prioritisation.',
  emerging: 'Analysed security risks of AI (prompt injection, data poisoning), IoT, industrial control systems, smart contracts and insiders.',
  capstone: 'Completed an incident-response capstone: investigated a business email compromise and wrote the incident report.',
}
