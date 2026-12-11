// Career roadmaps (blueprint #70) with a skill-gap check (blueprint #59).
// Each role lists the units and extra labs that build its skills. The page
// compares them with the learner's progress and shows what is missing.
// Certifications are common examples, not endorsements.
// English here; other languages in data/translations/<language>.js (see localized.js).

export const CAREERS = [
  {
    id: 'soc',
    title: 'SOC Analyst',
    icon: 'MonitorSmartphone',
    text: 'Watches alerts and logs in a Security Operations Centre, investigates what looks wrong and raises the alarm early.',
    day: ['Check new alerts and decide which are real', 'Search logs to find what happened', 'Write short incident notes for the team'],
    units: ['mindset', 'internet', 'network', 'netdefense', 'linux', 'malware', 'incident', 'secops'],
    labs: [],
    certs: ['ISC2 Certified in Cybersecurity (CC)', 'CompTIA Security+', 'CompTIA CySA+'],
  },
  {
    id: 'pentester',
    title: 'Penetration Tester',
    icon: 'Swords',
    text: 'Is paid, with written permission, to find weaknesses before criminals do, and explains how to fix them.',
    day: ['Agree the scope and rules with the client', 'Test websites and networks for weaknesses', 'Write a report with clear fixes'],
    units: ['mindset', 'internet', 'network', 'linux', 'webapps', 'appsec', 'crypto', 'secops'],
    labs: ['code'],
    certs: ['CompTIA PenTest+', 'OffSec OSCP'],
  },
  {
    id: 'cloud',
    title: 'Cloud Security Engineer',
    icon: 'Cloud',
    text: 'Keeps a company\'s cloud accounts locked down: storage, user rights, keys and logging.',
    day: ['Review who has access to what', 'Fix risky settings like public storage', 'Automate security checks'],
    units: ['network', 'linux', 'cloud', 'crypto', 'dataprot', 'webapps', 'iam', 'identity'],
    labs: ['cloud'],
    certs: ['AWS Certified Security - Specialty', 'Microsoft Azure Security Engineer (AZ-500)', 'CSA CCSK'],
  },
  {
    id: 'appsec',
    title: 'Application Security Engineer',
    icon: 'Code2',
    text: 'Helps developers write safe code: reviews code, finds bugs like SQL injection, and teaches secure habits.',
    day: ['Review code changes for security bugs', 'Explain fixes to developers', 'Run security tests on new features'],
    units: ['mindset', 'webapps', 'appsec', 'crypto', 'linux'],
    labs: ['code'],
    certs: ['ISC2 CSSLP', 'GIAC GWEB'],
  },
  {
    id: 'grc',
    title: 'GRC and Privacy Analyst',
    icon: 'Scale',
    text: 'Governance, risk and compliance: writes security rules, checks they are followed, and protects personal data.',
    day: ['Assess risks and decide what matters most', 'Check rules like GDPR are followed', 'Run awareness training for staff'],
    units: ['mindset', 'accounts', 'scams', 'iam', 'dataprot', 'grc', 'incident'],
    labs: [],
    certs: ['ISC2 Certified in Cybersecurity (CC)', 'ISACA CISA', 'IAPP CIPP/E'],
  },
  {
    id: 'forensics',
    title: 'Digital Forensics Analyst',
    icon: 'Fingerprint',
    text: 'After an attack, works out exactly what happened from logs, files and devices, keeping evidence safe.',
    day: ['Collect evidence without changing it', 'Build a timeline of the attack', 'Explain findings to managers or courts'],
    units: ['linux', 'malware', 'incident', 'secops', 'crypto'],
    labs: [],
    certs: ['GIAC GCFE', 'GIAC GCFA'],
  },
]
