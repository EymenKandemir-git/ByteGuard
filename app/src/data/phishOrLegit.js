// Messages for the "Phish or Legit?" game. All senders and links are invented
// (the .test domains can never exist on the real internet).
// English here; other languages in data/translations/<language>.js (see localized.js).

export const MESSAGES = [
  { kind: 'email', from: 'Nimbus Bank <alerts@nimbus-bank-secure.test>', text: 'Your account is suspended. Verify within 12 hours: nimbus-bank-secure.test/verify', phish: true, why: 'A look-alike domain plus a deadline.' },
  { kind: 'email', from: 'City Library <loans@library.example.test>', text: 'Reminder: "Cyber Basics" is due back on Friday. No action needed if you already returned it.', phish: false, why: 'Expected, asks for nothing, and has no login link.' },
  { kind: 'sms', from: '+44 7700 900812', text: 'ParcelGo: we missed you! Reschedule your delivery for €0.99 at parcelgo-redeliver.test', phish: true, why: 'A random number, a small fee and an unknown link.' },
  { kind: 'sms', from: 'Nimbus Bank app', text: "You paid €4.20 at Corner Café. Wasn't you? Open the Nimbus app to check.", phish: false, why: 'It sends you to the official app and asks for nothing.' },
  { kind: 'email', from: 'IT Helpdesk <helpdesk@school-it-support.test>', text: 'Your mailbox is full. Log in here within 24 hours to keep receiving email.', phish: true, why: 'Not the school domain, and it wants your login.' },
  { kind: 'sms', from: 'School app', text: 'Homework for Monday: read chapter 4. See you then!', phish: false, why: 'From the official app, expected, no link or request.' },
  { kind: 'sms', from: 'Unknown number', text: 'Hi Mum, my phone broke, this is my new number. Can you send €300 today?', phish: true, why: 'The classic "new number" family scam.' },
  { kind: 'sms', from: 'Lea (saved contact)', text: 'Are we still meeting at the cinema at 7?', phish: false, why: 'A known contact, a normal question, no link.' },
  { kind: 'email', from: 'Prize Team <winner@lucky-draw-prize.test>', text: 'Congratulations! You won a new phone. Pay €2 shipping to claim it.', phish: true, why: "You can't win a draw you never entered." },
  { kind: 'email', from: 'Account security <security@account.example.test>', text: 'Two-step verification is now on (you just set it up). No action needed.', phish: false, why: 'It confirms something you just did and asks for nothing.' },
  { kind: 'email', from: 'Maria Lopez, CEO <maria.lopez.ceo@gmail-mail.test>', text: 'Are you at your desk? I need you to buy gift cards for a client. Urgent, and keep it quiet.', phish: true, why: 'Boss impersonation, gift cards, urgency and secrecy.' },
  { kind: 'email', from: 'Tax Office <refund@tax-refund-gov.test>', text: 'You are owed a €418 tax refund. Enter your card details to receive it.', phish: true, why: "Tax offices don't ask for card details by email." },
  { kind: 'sms', from: 'Smile Dental', text: 'Reminder: your appointment is Tue 10:30. Call the practice if you need to change it.', phish: false, why: 'Expected, no link, and it tells you to call the practice.' },
  { kind: 'email', from: 'StreamBox Billing <billing@stream-billing-update.test>', text: 'Your payment failed. Update your card within 24h or lose access.', phish: true, why: 'A strange billing domain and a threat with a deadline.' },
  { kind: 'email', from: 'School newsletter <news@school.example.test>', text: 'Sports day is on 12 June. Bring water and sunscreen!', phish: false, why: 'Expected news that asks for nothing.' },
  { kind: 'sms', from: 'Social app', text: "Someone tried to log in to your account. If this wasn't you, confirm your password here: social-login-check.test", phish: true, why: 'Real apps never ask you to confirm your password through a link.' },
  { kind: 'sms', from: 'City Parking', text: 'Unpaid parking fine €45. Scan the QR on your windscreen or pay within 2 hours at city-park-fine.test', phish: true, why: 'Urgent fine with a look-alike payment link (classic smishing/quishing).' },
  { kind: 'email', from: 'CloudDocs Share <notify@clouddocs-oauth.test>', text: 'Alex shared "Salary_2026.pdf". Click "Sign in with Google" and grant full mailbox access to view it.', phish: true, why: 'OAuth consent phishing: viewing a PDF never requires full mailbox permissions.' },
  { kind: 'email', from: 'IT Operations <it@school.example.test>', text: 'Planned maintenance: the Wi-Fi will restart Sunday 02:00–02:30. No action needed from staff or students.', phish: false, why: 'Expected notice from the official domain with no link or credential request.' },
  { kind: 'email', from: 'DocuSign Billing <docs@docusign-invoice-pay.test>', text: 'Your document "Overdue Invoice #8841" is ready. Open the attached HTML file and log in to view.', phish: true, why: 'Fake domain plus an HTML attachment asking for a login.' },
  { kind: 'sms', from: 'Voice note (unknown)', text: 'Urgent from the Finance Director: I am boarding a flight, wire €4,800 to our new supplier right now and do not call.', phish: true, why: 'Urgency, secrecy, and bypassing verification — classic AI-voice / CEO fraud.' },
  { kind: 'email', from: 'Password Vault <security@vault.example.test>', text: 'New login from Firefox on Linux (Brussels). If this was you, ignore this message. Otherwise open the Vault app to revoke it.', phish: false, why: 'Informational security alert directing you to the official app, with no credential link.' },
  { kind: 'email', from: 'GitHub Security <alerts@github-token-renew.test>', text: 'Your personal access token expires in 1 hour! Paste your current token here to keep it active.', phish: true, why: 'Spoofed domain asking you to paste a secret token — real services never ask for tokens.' },
  { kind: 'email', from: 'Account Recovery <noreply@account.example.test>', text: 'Friendly check-up: make sure your recovery codes are stored somewhere safe offline. No reply needed.', phish: false, why: 'Helpful reminder from the official domain asking for no click or personal data.' },
]
