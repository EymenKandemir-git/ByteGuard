// Additional Daily Zero-Day Crisis scenarios across 10 security categories.
// Combined with the 10 core scenarios in crises.js (53 unique scenarios total).
// Each scenario has 3 decision stages; each stage has 3 options worth 3 (best),
// 1 (partial / weak), or 0 (makes the incident worse) points, in varied order.

const t = (en) => ({ en })
const opt = (points, text, why) => ({ points, text: t(text), why: t(why) })
const stage = (situation, options) => ({ situation: t(situation), options })
const crisis = (id, category, title, intro, takeaway, stages) => ({
  id,
  category,
  title: t(title),
  intro: t(intro),
  takeaway: t(takeaway),
  stages,
})

export const EXTRA_CRISES = [
  // ---------- Category 1: Zero-Day & Vulnerability Crises ----------
  crisis(
    'browser_0day',
    'zeroday',
    'The Invisible Browser Exploit',
    'Monday morning. Your security team receives an alert that a previously unknown browser vulnerability is being exploited in the wild. Several employees visited a compromised website over the weekend.',
    'Zero-day response requires containment, mitigation, investigation, and continuous monitoring.',
    [
      stage('What do you do first?', [
        opt(1, 'Immediately block all internet access across the company', 'That stops further web exposure, but disrupts operations before you have scoped which endpoints are actually at risk.'),
        opt(3, 'Identify potentially affected devices and isolate suspicious endpoints', 'Right: targeted triage and isolation contain active compromises while preserving forensic evidence.'),
        opt(0, 'Wait for the browser vendor to release a patch', 'Waiting leaves actively exploited machines open to lateral movement and data theft.'),
      ]),
      stage('How do you protect the remaining employees before a patch exists?', [
        opt(3, 'Deploy vendor mitigations and restrict the vulnerable browser feature via policy', 'Smart: hardening policies and feature workarounds shrink the attack surface immediately.'),
        opt(1, 'Send an email warning employees to be careful online', 'Awareness helps, but users cannot tell which legitimate websites have been compromised.'),
        opt(0, 'Ignore devices that have not triggered an alert yet', 'Zero-day exploits often evade signature alerts; unalerted devices still need protection.'),
      ]),
      stage('A vendor patch is released two days later. What is your recovery strategy?', [
        opt(1, 'Wipe and restore every employee device from backups', 'Reimaging unaffected endpoints wastes time and disrupts business unnecessarily.'),
        opt(3, 'Validate affected devices, apply vendor fixes, and monitor for persistence', 'Best move: patching closes the hole while threat hunting verifies attackers did not leave a backdoor.'),
        opt(0, 'Close the incident as soon as the browser finishes updating', 'Updating a browser does not evict malware or persistence mechanisms already planted on a host.'),
      ]),
    ],
  ),

  crisis(
    'vpn_unpatched',
    'zeroday',
    'The VPN Nobody Patched',
    'A critical pre-authentication vulnerability is discovered in your company’s internet-facing VPN appliance. Threat intelligence warns attackers are actively scanning and exploiting it.',
    'Edge devices are high-value targets. Vulnerability management must include rapid exposure assessment.',
    [
      stage('You have not confirmed a breach yet, but the VPN is exposed. What do you do?', [
        opt(3, 'Restrict or take the vulnerable VPN offline and apply emergency mitigations now', 'Right: perimeter appliances with active exploitation cannot stay exposed while you wait for proof.'),
        opt(1, 'Keep the VPN running and increase log monitoring while waiting for confirmation', 'Logging is useful, but attackers can exploit the appliance and erase logs within minutes.'),
        opt(0, 'Schedule patching for the normal weekend maintenance window', 'Active internet-wide exploitation will not wait for the weekend.'),
      ]),
      stage('How do you identify potentially compromised accounts and sessions?', [
        opt(0, 'Only check accounts belonging to IT administrators', 'Attackers often target regular user accounts first and escalate privileges internally.'),
        opt(3, 'Audit VPN, identity, and internal logs for unusual logins, new sessions, and anomalous tunnels', 'Correct: correlating edge and identity telemetry exposes stolen sessions and lateral movement.'),
        opt(1, 'Ask employees to reply if they notice anything unusual on their accounts', 'Self-reporting misses silent session hijacking and off-hours intrusions.'),
      ]),
      stage('How do you restore remote access without reintroducing risk?', [
        opt(1, 'Re-enable the patched VPN with the same credentials and certificates', 'If attackers stole session tokens or VPN keys before patching, they could walk right back in.'),
        opt(0, 'Move all remote staff to temporary shared VPN credentials', 'Shared credentials eliminate accountability and worsen security posture.'),
        opt(3, 'Patch or rebuild the appliance, rotate secrets and active sessions, and enforce MFA', 'Best move: clean infrastructure plus rotated keys and MFA prevent attackers from re-entering.'),
      ]),
    ],
  ),

  crisis(
    'forgotten_test_srv',
    'zeroday',
    'The Forgotten Test Server',
    'An old development server, forgotten by IT for two years, is discovered running unpatched software. It still contains stored credentials for several internal production systems.',
    'Asset inventory and clear ownership are fundamental to security.',
    [
      stage('Who should take ownership of the incident right now?', [
        opt(0, 'Leave it with development since they originally built the server', 'Development alone lacks incident-response authority and forensic tooling.'),
        opt(3, 'Security leads incident triage jointly with IT and development as system owners', 'Right: clear security incident leadership paired with IT and dev context avoids finger-pointing.'),
        opt(1, 'Open a low-priority IT ticket to ask who owns the machine', 'Delaying action leaves an exposed server with production secrets online.'),
      ]),
      stage('What should you do with the server first?', [
        opt(1, 'Power it off immediately and delete its virtual disk', 'Destroying the disk erases logs that would show whether those credentials were stolen.'),
        opt(3, 'Isolate it from the network while preserving disk and logs for investigation', 'Correct: isolation stops further abuse while keeping evidence intact.'),
        opt(0, 'Leave it connected so you can watch if anyone logs in', 'Leaving a server holding live production secrets online is an unacceptable risk.'),
      ]),
      stage('How do you eliminate the exposed credentials and prevent recurrence?', [
        opt(3, 'Rotate every exposed credential, decommission the server, and enforce asset inventory lifecycle checks', 'Best move: rotating secrets removes immediate risk and inventory governance prevents future shadow hosts.'),
        opt(1, 'Delete the credential files from the server and keep it offline', 'Deleting files locally does not invalidate secrets that may already have been copied.'),
        opt(0, 'Rename the server so attackers cannot guess what it does', 'Security through obscurity does nothing against network scanning or stolen credentials.'),
      ]),
    ],
  ),

  crisis(
    'emergency_patch',
    'zeroday',
    'The Emergency Patch Dilemma',
    'A critical remote code execution flaw affects your production database platform. A vendor patch is out, but the database powers your company’s main revenue-generating application.',
    'Effective patch management balances urgency with operational resilience.',
    [
      stage('How do you approach the patch right now?', [
        opt(0, 'Apply the patch straight to production without testing or a backup', 'An untested database patch can cause data corruption or a prolonged outage.'),
        opt(3, 'Assess exposure immediately, take a verified backup, and fast-track staging validation', 'Right: rapid risk assessment plus a rollback plan protects both security and availability.'),
        opt(1, 'Defer patching until the next quarterly release cycle', 'A critical database vulnerability cannot sit unpatched for months.'),
      ]),
      stage('How do you reduce exposure while the patch is tested over the next few hours?', [
        opt(1, 'Warn developers not to run heavy queries until testing finishes', 'Internal query etiquette does not stop an external attacker from exploiting the flaw.'),
        opt(3, 'Apply compensating controls: tighten network ACLs, WAF rules, and database alerting', 'Correct: temporary compensating controls sharply shrink the attack surface during validation.'),
        opt(0, 'Disable database logging to keep performance high during testing', 'Turning off logs blinds your team during the highest-risk window.'),
      ]),
      stage('What validation is required before declaring the system safe?', [
        opt(3, 'Confirm the patch version, test application integrity, and hunt logs for pre-patch exploitation', 'Best move: patching alone is incomplete unless you verify the database was not already breached.'),
        opt(1, 'Verify the application loads its home page and close the ticket', 'Basic uptime checks do not confirm security or catch prior compromise.'),
        opt(0, 'Skip post-patch checks to avoid extra downtime', 'Unverified changes can hide silent regressions or leftover attacker access.'),
      ]),
    ],
  ),

  // ---------- Category 2: Ransomware & Malware Crises ----------
  crisis(
    'backup_betrayal',
    'malware',
    'The Backup Betrayal',
    'Your organization is hit by ransomware. During triage, the security team discovers the attackers also logged into the backup management console earlier this morning.',
    'Backups must be isolated, immutable, and regularly tested.',
    [
      stage('How do you protect the remaining backup infrastructure first?', [
        opt(3, 'Disconnect backup repositories from the main network and revoke backup admin credentials', 'Right: cutting network paths and attacker credentials stops them from wiping remaining copies.'),
        opt(1, 'Start an immediate full backup of all servers right now', 'Backing up already-infected systems risks overwriting clean snapshots with encrypted files.'),
        opt(0, 'Turn off the backup servers permanently to stop alerts', 'Shutting everything down without scoping can disrupt immutable snapshot retention and forensics.'),
      ]),
      stage('How do you establish which backups are trustworthy?', [
        opt(0, 'Assume yesterday’s backup is clean and restore straight to production', 'Ransomware attackers often dwell for days; restoring an infected image re-triggers the attack.'),
        opt(3, 'Verify offline or immutable snapshots in an isolated staging environment and scan for malware', 'Correct: testing integrity and scanning in isolation confirms clean restore points.'),
        opt(1, 'Check only the file timestamps on the backup dashboard', 'Timestamps alone cannot reveal sleeper backdoors or tampered archives.'),
      ]),
      stage('How do you prioritize restoration once clean backups are confirmed?', [
        opt(1, 'Restore whichever servers have the smallest disk size first', 'Small servers are rarely the most business-critical systems.'),
        opt(3, 'Restore identity and core infrastructure first, then tier-1 business systems in a hardened network', 'Best move: rebuilding trusted identity and security controls first prevents reinfection during recovery.'),
        opt(0, 'Restore everything in parallel to the original unpatched network', 'Rebuilding onto a compromised network invites an immediate second encryption wave.'),
      ]),
    ],
  ),

  crisis(
    'ceo_laptop',
    'malware',
    'The CEO’s Infected Laptop',
    'Your CEO’s laptop triggers multiple high-severity malware alerts 30 minutes before a major investor presentation.',
    'Security policies must apply consistently, regardless of seniority.',
    [
      stage('The CEO insists they need the laptop for the call. What do you do?', [
        opt(0, 'Snooze the alerts until after the presentation finishes', 'Letting active malware run on an executive device risks live espionage and lateral compromise.'),
        opt(3, 'Isolate the laptop immediately and provide a clean loaner device for the presentation', 'Right: enforcing containment while offering a clean alternative protects both security and the meeting.'),
        opt(1, 'Leave it on Wi-Fi but ask the CEO not to open email during the call', 'Malware operates silently in the background regardless of which app is open.'),
      ]),
      stage('How do you determine whether sensitive corporate information was accessed?', [
        opt(3, 'Preserve forensic artifacts, review endpoint telemetry, and audit executive cloud and email access', 'Correct: executive devices often access board documents, M&A files, and financial data.'),
        opt(1, 'Run a quick antivirus scan and check if any desktop files disappeared', 'Info-stealing malware copies data quietly without deleting desktop icons.'),
        opt(0, 'Skip investigation because the CEO says nothing looked strange', 'Modern malware hides from the user while exfiltrating data.'),
      ]),
      stage('How do you restore the CEO’s access securely?', [
        opt(1, 'Uninstall the flagged file and hand the same laptop back', 'Removing one file rarely cleans persistence mechanisms or stolen session tokens.'),
        opt(3, 'Reimage the laptop, revoke active sessions, rotate credentials, and verify phishing-resistant MFA', 'Best move: a clean OS image plus fresh tokens ensures the attacker cannot keep reading executive mail.'),
        opt(0, 'Create a second email account for the CEO and keep the old laptop as a backup', 'Leaving a compromised account and device active extends the breach.'),
      ]),
    ],
  ),

  crisis(
    'silent_infostealer',
    'malware',
    'The Silent Infostealer',
    'Several employees report strange account sign-in notifications. Your SOC discovers infostealer malware has harvested passwords and session cookies stored in their browsers.',
    'Credential theft can turn a malware infection into a much larger identity incident.',
    [
      stage('What should you prioritize first?', [
        opt(1, 'Reimage the endpoints first and reset passwords next week', 'Attackers with stolen cookies can access cloud apps immediately, even from outside your network.'),
        opt(3, 'Coordinate both: isolate infected endpoints AND revoke active sessions for affected accounts', 'Right: stopping malware on the host and invalidating stolen sessions cuts off both attack paths.'),
        opt(0, 'Tell affected employees to clear their browser cache', 'Clearing local browser cache does not invalidate cookies already copied by attackers.'),
      ]),
      stage('How do you invalidate the potentially compromised credentials and sessions?', [
        opt(0, 'Ask users to change only their main Windows login password', 'Infostealers dump every saved website login and cloud session token, not just OS passwords.'),
        opt(3, 'Force global session revocation, reset SSO and exposed app passwords, and enforce MFA re-registration', 'Correct: revoking tokens and resetting all exposed secrets closes stolen cookie access.'),
        opt(1, 'Disable browser autofill without resetting existing passwords', 'Passwords already exfiltrated remain valid until changed.'),
      ]),
      stage('How do you determine whether corporate data was accessed?', [
        opt(3, 'Review SaaS, email, VPN, and cloud audit logs for unauthorized logins and unusual downloads', 'Best move: tracing where stolen identities logged in reveals the true scope of data exposure.'),
        opt(1, 'Check only whether the malware encrypted any local files', 'Infostealers focus on quiet credential and data theft rather than encryption.'),
        opt(0, 'Close the ticket once the antivirus marks the file removed', 'Antivirus cleanup on the laptop does not undo unauthorized access to cloud services.'),
      ]),
    ],
  ),

  // ---------- Category 3: Identity & Access Management Crises ----------
  crisis(
    'mfa_fatigue',
    'iam',
    'The MFA Fatigue Attack',
    'Late at night, an employee receives 40 unexpected MFA push approval prompts in ten minutes. Half asleep, they tap Approve to make the notifications stop.',
    'Phishing-resistant MFA sharply reduces account takeover risks.',
    [
      stage('The SOC spots the approved push right away. What is your immediate containment action?', [
        opt(3, 'Revoke all active sessions, disable or lock the account, and force a password reset', 'Right: the attacker already knows the password and now holds a valid authenticated session.'),
        opt(1, 'Send the employee a chat message asking if that was them', 'Waiting for a sleepy reply gives the attacker minutes to pillage email or internal apps.'),
        opt(0, 'Turn off MFA temporarily so the phone stops buzzing', 'Disabling MFA hands the attacker permanent unrestricted access.'),
      ]),
      stage('How do you check whether other employees are being targeted?', [
        opt(1, 'Wait to see if anyone else reports spam notifications tomorrow', 'Others may have accidentally approved prompts without realizing they were attacked.'),
        opt(3, 'Query identity logs for bursts of denied MFA pushes, suspicious IPs, and anomalous logins across all users', 'Correct: threat hunting across the identity provider exposes wider credential-stuffing campaigns.'),
        opt(0, 'Reset passwords only for the IT department', 'MFA bombing frequently targets sales, finance, and support staff too.'),
      ]),
      stage('What authentication improvements should follow?', [
        opt(0, 'Keep one-tap push approvals and remind staff to read carefully', 'Simple Approve/Deny prompts remain vulnerable to fatigue attacks.'),
        opt(3, 'Adopt phishing-resistant MFA (passkeys / FIDO2) or enforce number matching with rate limits', 'Best move: passkeys and number matching stop blind push approvals cold.'),
        opt(1, 'Switch to SMS text codes for all employees', 'SMS codes can still be phished or intercepted via SIM swapping.'),
      ]),
    ],
  ),

  crisis(
    'former_admin',
    'iam',
    'The Former Employee’s Secret Access',
    'Three weeks after leaving the company, a former systems administrator’s account appears in your authentication logs accessing an internal file server.',
    'Identity lifecycle management is a core security control, not just an HR process.',
    [
      stage('What do you do first?', [
        opt(0, 'Email the former employee to ask why they logged in', 'Tipping them off before revoking access lets them delete evidence or grab more files.'),
        opt(3, 'Revoke all access and active sessions immediately, then preserve authentication and server logs', 'Right: stopping unauthorized access immediately protects company data while keeping audit trails.'),
        opt(1, 'Watch the account for a few days to see what else they open', 'Allowing continued unauthorized access creates severe legal and data-loss exposure.'),
      ]),
      stage('Which systems and credentials need reviewing next?', [
        opt(3, 'Audit SSO, VPN, SSH keys, API tokens, shared admin passwords, and cloud IAM for backdoor accounts', 'Correct: former admins often know shared secrets or hold non-SSO keys that outlive one disabled login.'),
        opt(1, 'Check only their corporate email inbox', 'Administrators typically hold access far beyond email.'),
        opt(0, 'Assume disabling their main login solved everything', 'Standalone SSH keys, local server accounts, and API tokens stay active unless explicitly rotated.'),
      ]),
      stage('How do you improve employee offboarding to prevent a repeat?', [
        opt(1, 'Ask departing staff to sign a form promising not to log in again', 'Paper promises do not replace technical deprovisioning.'),
        opt(3, 'Automate HR-driven deprovisioning across SSO, VPN, cloud, and shared secret rotation checklists', 'Best move: automated lifecycle hooks and secret rotation eliminate orphaned access.'),
        opt(0, 'Review inactive accounts once a year during annual audits', 'Waiting up to a year leaves departed accounts wide open for months.'),
      ]),
    ],
  ),

  crisis(
    'stolen_service_acct',
    'iam',
    'The Stolen Service Account',
    'A nightly automation service account suddenly begins accessing HR and finance servers at 2 PM—systems it has never touched before. It holds domain-wide administrative privileges.',
    'Non-human identities need ownership, monitoring, and least privilege.',
    [
      stage('Disabling the account might pause a nightly script. What do you do?', [
        opt(3, 'Coordinate rapidly with the owner to suspend or rotate the account’s credentials and contain active sessions', 'Right: a compromised domain-admin service account poses far greater risk than a paused script.'),
        opt(1, 'Wait until tomorrow morning’s change-control meeting to discuss disabling it', 'Domain-wide admin abuse can compromise the entire organization in minutes.'),
        opt(0, 'Lower the alert severity because service accounts are noisy', 'Suppressing anomalies on high-privilege accounts hides active intrusions.'),
      ]),
      stage('How do you assess its privileges and unauthorized usage?', [
        opt(1, 'Look only at the server where the script normally runs', 'The attacker is already moving laterally to HR and finance systems.'),
        opt(3, 'Audit every authentication, privilege use, and data access by the account across all connected systems', 'Correct: full cross-system telemetry maps the blast radius and any new backdoor accounts created.'),
        opt(0, 'Delete the account’s old logs to save storage while investigating', 'Deleting logs destroys forensic proof of what the attacker touched.'),
      ]),
      stage('How do you replace the service account safely?', [
        opt(0, 'Create a new account with the same domain-admin role and a slightly longer password', 'Over-privileged service accounts remain a single point of catastrophic failure.'),
        opt(3, 'Replace it with scoped, least-privilege managed identities, short-lived tokens, and clear ownership', 'Best move: narrow permissions and automated credential rotation limit future blast radius.'),
        opt(1, 'Run the automation under a senior engineer’s personal login instead', 'Tying automation to personal accounts breaks accountability and offboarding.'),
      ]),
    ],
  ),

  crisis(
    'reset_trap',
    'iam',
    'The Password Reset Trap',
    'Your IT helpdesk receives a frantic phone call from someone claiming to be the VP of Sales. They say they lost their phone at an airport and need an immediate password and MFA reset.',
    'Social engineering often targets people and processes rather than technology.',
    [
      stage('The caller sounds stressed and quotes public company news. What should the agent do?', [
        opt(0, 'Reset the password and MFA right away to help the executive', 'Skipping verification for urgent callers is the exact playbook used in major helpdesk breaches.'),
        opt(3, 'Decline an immediate reset and require strong out-of-band identity verification', 'Right: verifying identity via a registered manager, video check, or callback stops impersonation.'),
        opt(1, 'Ask for the caller’s job title and office city before resetting', 'Job titles and office cities are easily found on public profiles.'),
      ]),
      stage('How do you investigate whether the caller is impersonating the executive?', [
        opt(3, 'Contact the real VP through a verified internal channel and alert the SOC with call details', 'Correct: confirming with the real employee and logging caller metadata helps catch repeat attempts.'),
        opt(1, 'Hang up and forget about it since no reset happened', 'Attackers often call back hoping to get a different, less cautious helpdesk agent.'),
        opt(0, 'Call back the phone number the caller just gave you', 'Calling a number supplied by the attacker only reconnects you to the attacker.'),
      ]),
      stage('What changes should be made to helpdesk procedures?', [
        opt(1, 'Ban all phone-based support for executives permanently', 'Blanket bans create workarounds instead of secure verification workflows.'),
        opt(3, 'Enforce mandatory multi-step verification, callback to directory numbers, and alert escalation for MFA resets', 'Best move: clear, consistent verification rules protect every helpdesk agent under pressure.'),
        opt(0, 'Let senior staff bypass verification when traveling', 'Travel and urgency are the exact pretexts social engineers exploit.'),
      ]),
    ],
  ),

  // ---------- Category 4: Cloud Security Crises ----------
  crisis(
    'rogue_cloud_admin',
    'cloud',
    'The Rogue Cloud Administrator',
    'During a morning check, an unfamiliar administrator account named "svc-audit-backup" appears in your cloud console with full access to production resources.',
    'Cloud administrative access needs strong authentication, least privilege, and continuous monitoring.',
    [
      stage('Nobody on the cloud team recognizes the account. What do you do first?', [
        opt(3, 'Suspend the account and revoke its API keys while preserving CloudTrail/audit logs', 'Right: immediate suspension halts ongoing abuse without erasing the forensic record.'),
        opt(1, 'Delete the account completely right now so it disappears from the console', 'Deleting before checking linked keys and audit logs can obscure how it was created.'),
        opt(0, 'Send a message in the company chat asking if anyone made it and wait for replies', 'Leaving an unknown production admin active while waiting invites full environment takeover.'),
      ]),
      stage('How do you determine how it was created and what it accessed?', [
        opt(1, 'Check only whether any production virtual machines were turned off', 'Cloud attackers often steal data, spin up hidden workloads, or add persistence roles quietly.'),
        opt(3, 'Trace the account-creation event, source IP, parent identity, and every API call it executed', 'Correct: identifying the parent identity reveals the initial entry point that must also be locked down.'),
        opt(0, 'Assume it was a harmless vendor script and re-enable it if nothing broke', 'Unverified admin accounts should never be trusted.'),
      ]),
      stage('How do you strengthen cloud identity governance?', [
        opt(0, 'Share one master root login among trusted engineers so fewer accounts exist', 'Shared root accounts break auditability and violate basic cloud security.'),
        opt(3, 'Lock down root access, require MFA and just-in-time elevation, and alert on any new admin role grant', 'Best move: ephemeral privileges and real-time IAM alerts catch unauthorized escalation fast.'),
        opt(1, 'Hide the IAM console from junior developers', 'Hiding UI tabs does not stop compromised API credentials from creating admins.'),
      ]),
    ],
  ),

  crisis(
    'cloud_bill_spike',
    'cloud',
    'The Cloud Bill Explosion',
    'Your cloud provider sends an urgent billing alert: compute spending jumped 1,400% overnight across three unused regions. Your engineering team did not deploy anything.',
    'Financial anomalies are often early indicators of cloud compromise.',
    [
      stage('What do you do first?', [
        opt(1, 'Shut down every cloud resource in the entire company immediately', 'Killing production regions blindly causes a major self-inflicted outage.'),
        opt(3, 'Identify the unauthorized workloads and regions, revoke the creating credentials, and terminate rogue instances', 'Right: targeted containment stops cryptomining or abuse without taking down legitimate production.'),
        opt(0, 'Wait for the monthly invoice to see if it was a billing bug', 'Waiting weeks can run up hundreds of thousands of dollars and hide deeper compromise.'),
      ]),
      stage('How do you investigate how the unauthorized workloads started?', [
        opt(3, 'Inspect cloud audit logs for leaked access keys, compromised CI/CD runners, or exposed admin logins', 'Correct: terminating instances without closing the entry key lets attackers relaunch within minutes.'),
        opt(1, 'Check only the billing CSV breakdown by service name', 'Billing reports show cost, not which identity or IP launched the attack.'),
        opt(0, 'Ask the cloud provider to waive the charges and close the case', 'Even if charges are waived, the underlying access leak remains open.'),
      ]),
      stage('How do you prevent future cloud resource abuse?', [
        opt(1, 'Turn off billing alerts so the finance team is not alarmed', 'Silencing alerts removes an essential early warning signal.'),
        opt(3, 'Set budget anomaly alarms, restrict allowed regions and instance types via guardrails, and rotate keys', 'Best move: preventive service control policies and automated anomaly alerts stop runaway abuse.'),
        opt(0, 'Give developers smaller laptops so they use less cloud compute', 'Local hardware has nothing to do with compromised cloud credentials.'),
      ]),
    ],
  ),

  crisis(
    'exposed_api_key',
    'cloud',
    'The Exposed API Key',
    'A developer accidentally pushes a commit containing a live production cloud API key to a public GitHub repository. Automated bots scan public commits within seconds.',
    'Exposed credentials must be revoked immediately, not merely deleted from public view.',
    [
      stage('What is the single most important first action?', [
        opt(1, 'Delete the public repository or force-push to erase the commit history', 'Bots scrape public commits in seconds; deleting the repo does not invalidate a copied key.'),
        opt(3, 'Revoke and rotate the exposed API key immediately, then clean the repository', 'Right: revoking the key neutralizes it instantly even if attackers already copied it.'),
        opt(0, 'Make the repository private and leave the key active so builds keep working', 'Once public, treat any secret as compromised forever.'),
      ]),
      stage('How do you determine whether the key was abused during the exposure window?', [
        opt(0, 'Assume nobody saw it because it was only public for three minutes', 'Automated secret-harvesting bots routinely exploit leaked cloud keys in under 60 seconds.'),
        opt(3, 'Audit every API call made by that key ID since the commit timestamp across all cloud services', 'Correct: cloud audit logs reveal whether data was read or new persistence keys were minted.'),
        opt(1, 'Check how many stars or views the GitHub repository received', 'Automated scrapers do not leave views or stars on repositories.'),
      ]),
      stage('How do you improve secrets management going forward?', [
        opt(1, 'Ask developers to double-check files manually before pushing', 'Human memory alone fails under deadline pressure.'),
        opt(3, 'Use a secrets manager, short-lived OIDC tokens, pre-commit secret scanning, and push protection', 'Best move: automated scanning and keyless OIDC workflows eliminate hardcoded secrets.'),
        opt(0, 'Encode API keys in Base64 before committing them to Git', 'Base64 is trivial encoding, not encryption, and bots decode it automatically.'),
      ]),
    ],
  ),

  crisis(
    'shadow_cloud',
    'cloud',
    'The Shadow Cloud',
    'Your SOC discovers that the marketing department has been using an unapproved personal cloud storage service to share confidential launch plans and customer lists with an external agency.',
    'Security governance must address real business needs alongside shadow IT risks.',
    [
      stage('What should you do first?', [
        opt(1, 'Block the cloud site immediately without telling the department', 'Sudden blocking can halt an active business project and push staff to even riskier personal tools.'),
        opt(3, 'Engage the department lead, map the workflow and shared links, and restrict overly public sharing right away', 'Right: stopping open exposure while understanding the workflow enables safe migration.'),
        opt(0, 'Ignore it since marketing owns its own files', 'Customer lists and confidential plans carry real breach and regulatory liability.'),
      ]),
      stage('How do you assess the data already uploaded there?', [
        opt(3, 'Inventory the uploaded files, classify sensitivity, check external access logs, and remove unapproved copies', 'Correct: knowing what customer data was exposed guides containment and privacy review.'),
        opt(1, 'Ask one team member whether they think anything sensitive was uploaded', 'Informal guesses miss spreadsheets and shared folders uploaded by others.'),
        opt(0, 'Delete the entire account immediately without checking what was shared', 'Blind deletion can destroy business records and erase visibility into who accessed them.'),
      ]),
      stage('How do you prevent shadow cloud usage in the future?', [
        opt(0, 'Punish the employees publicly and ban external agency collaboration', 'Harsh bans without alternatives drive shadow IT further underground.'),
        opt(3, 'Provide an approved, easy-to-use secure file-sharing platform with SSO, DLP, and clear policy', 'Best move: when the secure option is easy to use, teams stop bypassing IT.'),
        opt(1, 'Send an annual PDF policy reminding staff not to use outside apps', 'Policies alone fail if approved tools do not meet day-to-day workflow needs.'),
      ]),
    ],
  ),

  // ---------- Category 5: Phishing & Social Engineering Crises ----------
  crisis(
    'cfo_wire',
    'phishing',
    'The CFO’s Urgent Wire Transfer',
    'Friday at 4:45 PM. Finance receives an email appearing to come from the CFO requesting an urgent $185,000 wire transfer to a new overseas supplier before banks close.',
    'Business email compromise exploits authority, trust, and artificial urgency.',
    [
      stage('What should the finance specialist do first?', [
        opt(0, 'Send the wire immediately so the CFO is not delayed', 'Unverified urgent payment requests are the #1 cause of business email compromise losses.'),
        opt(3, 'Pause the payment and verify directly with the CFO via a known phone number or in-person channel', 'Right: out-of-band verification defeats both spoofed domains and compromised inboxes.'),
        opt(1, 'Reply to the email asking "Are you sure about these bank details?"', 'If the email is spoofed or hijacked, replying only talks to the attacker.'),
      ]),
      stage('The CFO confirms they never sent it. How do you check whether their account is compromised?', [
        opt(3, 'Inspect email headers (SPF/DKIM/DMARC), sign-in logs, and hidden inbox forwarding rules', 'Correct: checking both spoofing and mailbox compromise catches silent attackers hiding in the inbox.'),
        opt(1, 'Look only at the CFO’s Sent folder to see if the email is there', 'Attackers routinely delete sent messages or use look-alike domains that never touch Sent.'),
        opt(0, 'Block the sender address and assume the CFO’s account is fine', 'If the real account was hijacked, blocking an external address does nothing.'),
      ]),
      stage('How do you strengthen payment verification going forward?', [
        opt(1, 'Require finance staff to read emails more carefully on Fridays', 'Process gaps cannot be fixed by vigilance alone.'),
        opt(3, 'Enforce dual approval, verified callback for new bank details, and DMARC enforcement', 'Best move: technical email authentication plus two-person payment controls stop wire fraud.'),
        opt(0, 'Disallow all wire transfers after 3 PM', 'Attackers simply send the fraudulent request earlier in the day.'),
      ]),
    ],
  ),

  crisis(
    'fake_it_call',
    'phishing',
    'The Fake IT Support Call',
    'An employee receives an unexpected call from someone claiming to be IT Support. The caller says the laptop has a critical error and asks them to install a remote-control tool.',
    'Employees should independently verify unexpected technical support requests.',
    [
      stage('What should the employee do during the call?', [
        opt(3, 'Refuse to install anything and verify the ticket through the official IT helpdesk portal or number', 'Right: legitimate IT support never objects to independent verification.'),
        opt(1, 'Install the tool only if the caller knows the employee’s name and department', 'Names and departments are trivial to scrape from LinkedIn or company websites.'),
        opt(0, 'Install the remote tool quickly so the error gets fixed', 'Handing remote control to an unverified caller gives attackers full access to the machine.'),
      ]),
      stage('You learn another colleague already installed the remote tool five minutes ago. What now?', [
        opt(1, 'Ask the colleague to uninstall the app and keep working', 'Attackers often drop persistent backdoors or steal credentials within minutes of connecting.'),
        opt(3, 'Disconnect that laptop from the network immediately, revoke sessions, and begin forensic triage', 'Correct: cutting the live remote session and rotating tokens stops real-time data theft.'),
        opt(0, 'Wait to see if the colleague’s mouse moves again', 'Attackers can run silent command shells in the background without moving the cursor.'),
      ]),
      stage('How do you prevent fake support calls from succeeding?', [
        opt(0, 'Tell staff never to answer phone calls from IT', 'Staff need a clear, verifiable way to work with real IT.'),
        opt(3, 'Restrict unauthorized remote-access tools via endpoint policy and establish a helpdesk verification code', 'Best move: blocking unapproved RMM tools technically and verifying callers stops vishing.'),
        opt(1, 'Send a one-time warning email about phone scams', 'Technical blocks on unapproved remote tools are far stronger than reminders alone.'),
      ]),
    ],
  ),

  crisis(
    'qr_trap',
    'phishing',
    'The QR Code Trap',
    'A company-wide email tells employees to scan a QR code on their phones to "renew corporate Microsoft 365 access before midnight." The QR code leads to a look-alike login page.',
    'Phishing defences must account for QR codes and mobile devices.',
    [
      stage('Your SOC catches the first report. What is the immediate priority?', [
        opt(3, 'Purge the email from all mailboxes and block the destination domain across DNS and web proxies', 'Right: removing the lure and blocking the phishing domain limits victims immediately.'),
        opt(1, 'Wait for ten more reports to be sure it is a widespread campaign', 'Waiting lets dozens of employees scan the code on personal phones outside corporate filters.'),
        opt(0, 'Forward the email to everyone with "DO NOT SCAN" in the subject', 'Forwarding the live phishing QR code actually spreads the lure further.'),
      ]),
      stage('How do you identify employees who already scanned the QR code and entered credentials?', [
        opt(1, 'Check only corporate desktop browser histories', 'QR codes move victims onto mobile phones, bypassing desktop browser logs.'),
        opt(3, 'Audit identity provider sign-in logs for suspicious logins, proxy/DNS hits, and direct staff outreach', 'Correct: correlating identity anomalies with network logs finds victims even on personal phones.'),
        opt(0, 'Assume mobile phones are immune to phishing', 'Credential phishing works identically on mobile browsers.'),
      ]),
      stage('What controls should follow to reduce QR-phishing risk?', [
        opt(0, 'Ban employees from bringing phones into the office', 'Impractical and does not protect remote or hybrid staff.'),
        opt(3, 'Deploy phishing-resistant passkeys/FIDO2, email QR-image inspection, and mobile phishing awareness', 'Best move: domain-bound passkeys cannot be entered on a fake phishing site.'),
        opt(1, 'Block all images inside every incoming email forever', 'Overly broad blocks break normal business communication and trigger exceptions.'),
      ]),
    ],
  ),

  crisis(
    'deepfake_exec',
    'phishing',
    'The Deepfake Executive',
    'A department manager joins an urgent video call with someone who looks and sounds exactly like the CEO. The caller asks for confidential acquisition documents right away.',
    'AI-generated audio and video impersonation make independent verification essential.',
    [
      stage('The video quality is slightly grainy and the caller pressures the manager to hurry. What should they do?', [
        opt(0, 'Send the acquisition files during the call to avoid upsetting the CEO', 'High-value M&A leaks can derail deals and violate legal obligations.'),
        opt(3, 'Hold the documents and verify the request through an independent, pre-established channel', 'Right: verifying out-of-band via corporate messaging or a known executive assistant defeats deepfakes.'),
        opt(1, 'Ask the caller a question about the company’s public headquarters address', 'Public facts are easy for attackers and AI scripts to look up.'),
      ]),
      stage('How do you assess whether sensitive information was already disclosed in other calls?', [
        opt(3, 'Alert security and executive leadership, check meeting/file-sharing logs, and notify targeted departments', 'Correct: deepfake operators frequently target multiple managers in parallel.'),
        opt(1, 'Keep it quiet so the team is not embarrassed', 'Hiding an active impersonation campaign leaves other teams exposed.'),
        opt(0, 'Just delete the calendar invite and move on', 'Deleting the invite removes useful forensic indicators like attacker accounts and IPs.'),
      ]),
      stage('What verification policies should be implemented for sensitive requests?', [
        opt(1, 'Rely on video calls as sufficient proof of identity because they are harder to fake', 'Real-time AI voice and face cloning now make video calls alone unreliable.'),
        opt(3, 'Require cryptographic/out-of-band approval workflows and challenge codes for sensitive transfers or documents', 'Best move: process-level dual verification protects against even flawless synthetic media.'),
        opt(0, 'Ban all video meetings across the company', 'Eliminating video calls disrupts business without fixing approval workflows.'),
      ]),
    ],
  ),

  // ---------- Category 6: Data Breaches & Privacy Crises ----------
  crisis(
    'missing_db',
    'data',
    'The Missing Customer Database',
    'A database administrator alerts the team: the main production customer database has suddenly vanished from the database server.',
    'Both data availability and data confidentiality must be investigated when data disappears.',
    [
      stage('What is your first move?', [
        opt(1, 'Immediately restore the database and skip checking why it disappeared', 'Restoring blindly can overwrite forensic evidence and leave an active attacker inside the server.'),
        opt(3, 'Preserve server and database audit logs, check for unauthorized access, and prepare clean restoration in parallel', 'Right: running forensic preservation alongside recovery preparation protects both evidence and uptime.'),
        opt(0, 'Restart the database server several times to see if the tables reappear', 'Repeated restarts can overwrite volatile logs and worsen corruption.'),
      ]),
      stage('How do you determine whether this was an accidental drop or malicious theft + deletion?', [
        opt(3, 'Correlate DBA commands, authentication logs, network egress volume, and backup access records', 'Correct: huge outbound transfers before a DROP command point to extortion or data exfiltration.'),
        opt(1, 'Ask the on-call DBA if they ran a wrong command and stop there', 'Even if an admin account ran the command, that account itself could have been hijacked.'),
        opt(0, 'Assume it was a hardware glitch because no ransom note appeared', 'Data destruction and silent theft do not always leave ransom notes.'),
      ]),
      stage('How do you restore operations and handle reporting obligations?', [
        opt(0, 'Restore quietly and avoid telling legal or privacy teams unless customers complain', 'Hiding a potential personal-data breach violates strict regulatory reporting timelines.'),
        opt(3, 'Restore from verified clean backups onto hardened infrastructure and brief legal/privacy on confirmed scope', 'Best move: secure recovery paired with accurate legal assessment meets compliance duties.'),
        opt(1, 'Post a public apology on social media before confirming what happened', 'Premature speculation before verifying facts creates confusion and legal risk.'),
      ]),
    ],
  ),

  crisis(
    'wrong_attachment',
    'data',
    'The Wrong Email Attachment',
    'An employee accidentally attaches a spreadsheet with 8,500 customer names, emails, and phone numbers to an email sent to an external partner instead of a blank template.',
    'Data incidents require coordinated security, legal, and privacy responses.',
    [
      stage('The employee realizes the mistake two minutes later. What should happen first?', [
        opt(1, 'Only click "Recall Message" in the email client and assume it worked', 'Email recall rarely works across external mail providers.'),
        opt(3, 'Report the incident immediately to security and privacy teams while requesting deletion from the recipient', 'Right: rapid escalation starts regulatory assessment and documented containment.'),
        opt(0, 'Tell the employee to delete the email from their Sent folder so nobody notices', 'Concealing a breach makes regulatory penalties and customer harm far worse.'),
      ]),
      stage('How do you assess the sensitivity and scope of the exposure?', [
        opt(3, 'Inspect the exact file sent, classify every personal data field, and verify who received or forwarded it', 'Correct: knowing exact data types determines whether notification laws apply.'),
        opt(1, 'Count only the number of rows without checking what columns were included', 'Sensitivity depends heavily on the actual fields (e.g., contact info vs financial or health data).'),
        opt(0, 'Assume no harm was done because the recipient is a business partner', 'Unintended external disclosure of personal data is still a reportable incident.'),
      ]),
      stage('What remediation and follow-up controls should follow?', [
        opt(0, 'Ban employees from ever using spreadsheets again', 'Unrealistic bans do not fix email data-handling controls.'),
        opt(3, 'Obtain written deletion confirmation, complete required notifications, and add DLP/external-recipient checks', 'Best move: documented containment, lawful transparency, and automated DLP guardrails prevent repeats.'),
        opt(1, 'Only warn the employee to double-check attachments next time', 'Human error will repeat unless technical guardrails catch sensitive outbound files.'),
      ]),
    ],
  ),

  crisis(
    'leaked_source',
    'data',
    'The Leaked Source Code',
    'Your security team discovers that a mirror of your company’s proprietary backend application source code has been uploaded to a public code-hosting site.',
    'Source code is a critical asset and often exposes hardcoded secrets or hidden flaws.',
    [
      stage('What should you do first?', [
        opt(3, 'Capture evidence of the leak, initiate takedown/access restriction, and immediately scan the leaked code for secrets', 'Right: takedown stops casual viewers while secret scanning catches urgent credential exposure.'),
        opt(1, 'Wait to figure out who leaked it before requesting removal', 'Leaving proprietary code and possible keys public widens the blast radius every minute.'),
        opt(0, 'Do nothing because open-source software is public anyway', 'Proprietary repos frequently contain private keys, internal URLs, and unpatched vulnerabilities.'),
      ]),
      stage('How do you assess what else is at risk from the leaked repository?', [
        opt(1, 'Check only the README file for company logos', 'Secrets and flaws live deep inside configuration files, git history, and business logic.'),
        opt(3, 'Audit the full commit history for API keys, credentials, internal endpoints, and exploitable code flaws', 'Correct: attackers mine leaked source code for both secrets and zero-day bugs.'),
        opt(0, 'Assume the code is safe if the latest commit has no passwords', 'Git history preserves previously deleted passwords unless scrubbed—and rotated.'),
      ]),
      stage('How do you protect the development environment going forward?', [
        opt(0, 'Move all code onto USB drives so it never touches Git', 'That destroys modern software engineering and version control.'),
        opt(3, 'Rotate exposed secrets, audit repository access logs, enforce SSO/MFA, and add secret-scanning & egress controls', 'Best move: rotating credentials and tightening repo governance secures both code and production.'),
        opt(1, 'Rename the product so nobody connects the leaked code to your company', 'Attackers inspect endpoints and packages directly, not just branding.'),
      ]),
    ],
  ),

  crisis(
    'insider_download',
    'data',
    'The Insider Who Downloaded Everything',
    'A senior engineer who handed in their two-week notice downloads 14 GB of confidential design specs and customer pricing sheets over a single weekend.',
    'Insider threats require proportionate monitoring, careful evidence handling, and least privilege.',
    [
      stage('DLP alerts flag the massive download Monday morning. What do you do first?', [
        opt(3, 'Coordinate with HR and Legal to restrict sensitive access immediately while preserving DLP and endpoint logs', 'Right: stopping further exfiltration with HR/Legal alignment protects both IP and lawful evidence.'),
        opt(1, 'Keep full access open for the remaining two weeks just to watch what else they take', 'Watching sensitive IP leave the building creates irreversible damage.'),
        opt(0, 'Confront the employee in a public Slack channel', 'Public accusations create legal risk and tip the employee off to wipe personal copies.'),
      ]),
      stage('How do you determine exactly what was taken and where it went?', [
        opt(1, 'Check only the total gigabyte count in the DLP summary', 'Volume alone does not identify which customers or trade secrets were exposed.'),
        opt(3, 'Correlate cloud drive logs, USB/email/web upload telemetry, and file-access histories', 'Correct: full artifact review shows exact files and whether they left the company device.'),
        opt(0, 'Wipe the employee’s laptop remotely before reviewing it', 'Wiping destroys local evidence of USB transfers or external uploads.'),
      ]),
      stage('How do you strengthen insider-risk and data-loss prevention controls?', [
        opt(0, 'Read every employee’s private messages every day', 'Excessive surveillance damages trust and violates privacy laws.'),
        opt(3, 'Enforce least-privilege access, automated bulk-download alerts, and stricter controls during notice periods', 'Best move: proportionate technical controls and clean offboarding reduce insider risk fairly.'),
        opt(1, 'Stop giving employees access to documents they need for their jobs', 'Blocking legitimate work forces staff into workarounds.'),
      ]),
    ],
  ),

  crisis(
    'forgotten_dataset',
    'data',
    'The Forgotten Research Dataset',
    'A data science team discovers an unencrypted archive containing 50,000 customer records left on a shared analytics server from a project that ended three years ago.',
    'Data minimization reduces both security exposure and regulatory compliance risk.',
    [
      stage('What should you do right away?', [
        opt(1, 'Delete the files immediately without telling anyone', 'Deleting before checking access logs or legal retention rules can destroy audit evidence.'),
        opt(3, 'Restrict access immediately to authorized responders and notify security and privacy teams', 'Right: locking down access prevents exposure while privacy and security verify obligations.'),
        opt(0, 'Leave it as is because the project might be revisited someday', 'Hoarding unneeded personal data violates data-minimization principles and grows breach impact.'),
      ]),
      stage('How do you establish whether anyone accessed the dataset improperly?', [
        opt(3, 'Review server access permissions, file-access logs, query history, and backup copies', 'Correct: auditing who could read it—and whether it was copied into backups—reveals true scope.'),
        opt(1, 'Ask the current team lead if they remember using it', 'Employees change roles over three years; logs provide facts, not guesswork.'),
        opt(0, 'Skip checking logs because the server is internal', 'Internal servers are frequent targets for lateral movement and accidental exposure.'),
      ]),
      stage('What data-retention practices should follow?', [
        opt(0, 'Keep every dataset indefinitely on a bigger encrypted disk', 'Encryption helps, but retaining unnecessary personal data still creates compliance liability.'),
        opt(3, 'Securely purge unneeded data (and expired copies), enforce retention schedules, and anonymize research sets', 'Best move: lifecycle deletion and anonymization shrink your attack surface permanently.'),
        opt(1, 'Move old datasets into a folder named "Archive_DoNotOpen"', 'Folder names are not security or retention controls.'),
      ]),
    ],
  ),

  // ---------- Category 7: Supply Chain & Third-Party Attacks ----------
  crisis(
    'vendor_admin',
    'supply',
    'The Vendor With Admin Access',
    'An external IT contractor has standing administrative VPN access to your internal network. Your SOC detects their account running network-scanning tools at 3 AM.',
    'Third-party access must be least-privilege, time-bound, and continuously monitored.',
    [
      stage('What do you do first?', [
        opt(3, 'Suspend the vendor’s remote access and active sessions immediately, then contact their security team', 'Right: stopping anomalous 3 AM admin scanning protects your network while you verify legitimacy.'),
        opt(1, 'Email the vendor’s account manager and wait for a reply before touching their access', 'Waiting until business hours gives a compromised vendor account hours of admin access.'),
        opt(0, 'Ignore the alert because contractors often run maintenance overnight', 'Unscheduled 3 AM reconnaissance from an admin account is a classic compromise sign.'),
      ]),
      stage('How do you determine the scope of possible exposure?', [
        opt(1, 'Ask the vendor to promise their laptop is clean', 'Verbal assurances cannot replace evidence from your own logs.'),
        opt(3, 'Audit every host, credential, and file the vendor account touched across VPN, AD, and endpoint logs', 'Correct: reviewing your own telemetry confirms whether reconnaissance escalated to intrusion.'),
        opt(0, 'Check only whether the VPN tunnel is still open', 'Attackers may have created local backdoor accounts before the tunnel closed.'),
      ]),
      stage('How do you improve vendor access governance?', [
        opt(0, 'Give vendors shared internal employee logins instead of separate accounts', 'Shared logins destroy vendor accountability and audit trails.'),
        opt(3, 'Replace standing admin access with just-in-time approval, MFA, session recording, and quarterly reviews', 'Best move: time-boxed, monitored vendor sessions drastically shrink third-party risk.'),
        opt(1, 'Ask vendors to change their password once a year', 'Annual rotation does not address standing over-privileged access.'),
      ]),
    ],
  ),

  crisis(
    'malicious_pkg',
    'supply',
    'The Malicious Package',
    'Your engineering team sees an urgent advisory: an open-source library used across several of your applications was hijacked yesterday and now exfiltrates environment variables during builds.',
    'Software composition analysis and dependency governance protect your build pipeline.',
    [
      stage('What should you do immediately?', [
        opt(3, 'Pause CI/CD pipelines using the package and block the compromised version in your package registry', 'Right: stopping builds prevents further secret theft and stops poisoned artifacts from shipping.'),
        opt(1, 'Wait for the open-source maintainer to publish a blog post before pausing builds', 'Every build run in the meantime leaks CI secrets to the attacker.'),
        opt(0, 'Let builds finish so today’s feature release stays on schedule', 'Shipping compromised code puts customers and production credentials at direct risk.'),
      ]),
      stage('How do you identify every affected application, build, and secret?', [
        opt(1, 'Ask developers to search their laptops for the library name', 'Manual searches miss transitive dependencies and automated build servers.'),
        opt(3, 'Query lockfiles, SBOMs, and CI build logs to find every affected build and rotate all exposed CI secrets', 'Correct: SBOMs and lockfiles expose transitive usage, and secret rotation neutralizes stolen tokens.'),
        opt(0, 'Check only the main frontend repository', 'Backend services and microservices often pull the same transitive libraries.'),
      ]),
      stage('How do you strengthen dependency management long-term?', [
        opt(0, 'Ban all open-source software across the company', 'Modern software relies on open-source; governance beats unrealistic bans.'),
        opt(3, 'Pin hashes/versions, use a vetted internal mirror, automate SCA scanning, and scope CI secrets tightly', 'Best move: locked hashes, scanning, and least-privilege CI limit supply-chain blast radius.'),
        opt(1, 'Always auto-update every package to "latest" on every build', 'Auto-pulling unvetted latest releases accelerates supply-chain compromises.'),
      ]),
    ],
  ),

  crisis(
    'cloud_outage',
    'supply',
    'The Cloud Provider Outage',
    'Your primary cloud provider suffers a major regional outage. Your customer portal, billing API, and internal support dashboards all go offline at once.',
    'Business continuity requires tested recovery plans and clear service dependencies.',
    [
      stage('The provider’s status page has no ETA yet. What do you do first?', [
        opt(3, 'Activate your business continuity plan, update your customer status page, and assess failover readiness', 'Right: structured continuity activation and clear communication prevent panic and chaos.'),
        opt(1, 'Wait quietly for an hour hoping the provider recovers on its own', 'Staying silent frustrates customers and wastes time needed to prepare failover.'),
        opt(0, 'Have engineers randomly redeploy services in other regions without a plan', 'Unplanned failovers often corrupt data or create split-brain databases.'),
      ]),
      stage('How do you prioritize essential services during failover or degraded operation?', [
        opt(1, 'Restore internal analytics dashboards first because they are quick to start', 'Internal reporting can wait while customer-facing core services are down.'),
        opt(3, 'Follow predefined RTO/RPO tiers: restore core authentication, data integrity, and critical customer workflows first', 'Correct: pre-agreed recovery priorities align technical effort with business impact.'),
        opt(0, 'Try to fail over every non-essential microservice at the same time', 'Overloading teams and networks slows down recovery of what matters most.'),
      ]),
      stage('How do you improve resilience against future provider outages?', [
        opt(0, 'Assume major cloud providers never have outages twice', 'Regional cloud disruptions happen regularly and must be planned for.'),
        opt(3, 'Document dependencies, design multi-region/backup architectures for critical tiers, and run failover drills', 'Best move: untested disaster recovery plans fail when you need them most.'),
        opt(1, 'Write a failover checklist and store it only on the same cloud region that went down', 'Recovery runbooks must stay accessible even when your primary cloud is unavailable.'),
      ]),
    ],
  ),

  crisis(
    'compromised_msp',
    'supply',
    'The Compromised MSP',
    'Your managed service provider (MSP) calls with urgent news: their remote monitoring and management (RMM) server was breached, and they manage 400 of your workstations.',
    'A security incident at a service provider can rapidly become your organization’s incident.',
    [
      stage('The MSP says they are "still investigating." What do you do right now?', [
        opt(3, 'Isolate or disable the MSP’s RMM agent/access paths immediately until clean verification is confirmed', 'Right: a breached RMM tool can deploy ransomware to all 400 endpoints in seconds.'),
        opt(1, 'Keep the RMM agent connected so the MSP can push security updates for you', 'A compromised management server is the attacker’s exact delivery channel.'),
        opt(0, 'Wait for the MSP’s final written report next week before acting', 'Ransomware groups exploiting MSPs typically act within hours, not weeks.'),
      ]),
      stage('How do you assess whether the attackers reached your environment?', [
        opt(1, 'Rely solely on the MSP’s summary email', 'You need independent verification from your own endpoints and logs.'),
        opt(3, 'Hunt across your endpoints and logs for unauthorized RMM scripts, new admin accounts, and lateral movement', 'Correct: independent telemetry confirms whether your hosts were touched before isolation.'),
        opt(0, 'Reboot the workstations and assume everything is clean', 'Rebooting does not remove persistent malware or rogue admin accounts.'),
      ]),
      stage('What contractual and technical safeguards should follow?', [
        opt(0, 'Stop logging MSP actions so their support tickets resolve faster', 'Reducing visibility into third-party admin actions magnifies future risk.'),
        opt(3, 'Enforce breach-notification SLAs, separate admin credentials with MFA, network restrictions, and kill-switch procedures', 'Best move: technical segmentation and rapid disconnect procedures protect you from upstream breaches.'),
        opt(1, 'Switch to a new MSP without changing how remote access is secured', 'Changing vendors without fixing privileged access architecture repeats the same risk.'),
      ]),
    ],
  ),

  // ---------- Category 8: Network & Infrastructure Crises ----------
  crisis(
    'unusual_dns',
    'network',
    'The Unusual DNS Traffic',
    'Your network monitoring platform flags a single internal workstation sending thousands of long, random-looking DNS queries to an unknown domain every hour, even overnight.',
    'Network telemetry can reveal covert command-and-control or exfiltration that endpoint alerts miss.',
    [
      stage('Endpoint antivirus shows no alerts on that workstation. What do you do first?', [
        opt(3, 'Isolate the workstation, block the suspicious domain at DNS, and check whether other hosts query it', 'Right: blocking C2/tunneling domains and scoping other hosts stops covert data exfiltration.'),
        opt(1, 'Ignore it because the endpoint antivirus says the machine is clean', 'Stealthy DNS tunneling frequently evades basic endpoint signatures.'),
        opt(0, 'Disable DNS logging to clear the alert queue', 'Turning off DNS telemetry blinds your SOC to covert channels.'),
      ]),
      stage('How do you determine whether the DNS activity is malicious?', [
        opt(1, 'Visit the suspicious domain in your own web browser to see what loads', 'Visiting attacker infrastructure directly from a corporate machine risks drive-by infection.'),
        opt(3, 'Inspect the querying process on the host, decode query payloads, and check domain reputation in a sandbox', 'Correct: linking the process to encoded subdomains confirms DNS tunneling or C2 beaconing.'),
        opt(0, 'Ask the user if they typed those domains manually', 'Malware generates automated DNS beacons without user knowledge.'),
      ]),
      stage('What monitoring improvements should follow?', [
        opt(0, 'Allow every workstation to use arbitrary external DNS servers directly', 'Direct external DNS lets malware bypass corporate DNS filtering and logging.'),
        opt(3, 'Enforce internal protective DNS, alert on high-entropy/high-volume queries, and block unauthorized outbound DNS', 'Best move: centralized protective DNS catches tunneling and blocks malicious domains fast.'),
        opt(1, 'Block all DNS traffic outside working hours', 'Legitimate servers and updates require DNS around the clock.'),
      ]),
    ],
  ),

  crisis(
    'rogue_device',
    'network',
    'The Rogue Device',
    'Your network monitor detects an unrecognized mini-computer plugged directly into an empty Ethernet wall jack in a conference room on the third floor.',
    'Network visibility and device authentication reduce unauthorized physical access.',
    [
      stage('What is your immediate containment step?', [
        opt(3, 'Disable or quarantine the switch port immediately so the device cannot reach internal resources', 'Right: cutting network access at the switch stops sniffing or internal attacks right away.'),
        opt(1, 'Leave it connected and email the whole floor asking who plugged it in', 'Leaving an unknown hardware implant online lets an attacker continue exfiltrating traffic.'),
        opt(0, 'Unplug it and throw it in the trash', 'Throwing away the device destroys physical and forensic evidence.'),
      ]),
      stage('How do you identify the device and investigate its activity?', [
        opt(1, 'Plug the unknown device into an IT admin laptop to see what files are on it', 'Plugging untrusted hardware into an admin machine risks compromising the admin laptop.'),
        opt(3, 'Review DHCP, switch, firewall, and physical badge/CCTV logs while safely securing the hardware for forensics', 'Correct: correlating network flows with physical access logs reveals who planted it and what it reached.'),
        opt(0, 'Assume it belongs to a visitor and leave a sticky note on the conference table', 'Hardware drop-boxes are a classic physical red-team and attacker technique.'),
      ]),
      stage('How do you strengthen office network access controls?', [
        opt(0, 'Hide Ethernet wall jacks behind potted plants', 'Physical hiding does not stop determined intruders.'),
        opt(3, 'Disable unused wall ports, deploy 802.1X network access control, and isolate guest networks', 'Best move: port security and 802.1X prevent unauthorized devices from joining internal VLANs.'),
        opt(1, 'Print a sign reminding visitors not to plug devices in', 'Signs do not stop unauthorized physical access.'),
      ]),
    ],
  ),

  crisis(
    'forgotten_fw_rule',
    'network',
    'The Firewall Rule Nobody Remembers',
    'During a routine audit, your team discovers an undocumented "ALLOW ANY" firewall rule connecting the public guest Wi-Fi VLAN straight to the internal finance subnet.',
    'Network segmentation is only effective when access rules are documented, reviewed, and maintained.',
    [
      stage('There is no ticket or owner linked to the rule. What do you do first?', [
        opt(1, 'Leave the rule in place indefinitely because removing it might break something', 'Leaving guest Wi-Fi open to finance destroys critical segmentation.'),
        opt(3, 'Check recent rule-hit logs to verify if any legitimate workflow uses it, and restrict or remove the rule promptly', 'Right: verifying traffic hits lets you safely close a dangerous gap without guesswork.'),
        opt(0, 'Delete all firewall rules on the appliance and rebuild from scratch mid-day', 'Wiping the whole firewall causes a massive outage.'),
      ]),
      stage('How do you assess whether the open rule was abused?', [
        opt(3, 'Review firewall flow logs, IDS alerts, and finance server authentication logs for traffic from the guest subnet', 'Correct: inspecting historical traffic across that rule shows if anyone pivoted from guest Wi-Fi.'),
        opt(1, 'Walk through the lobby to see if anyone looks suspicious on Wi-Fi', 'Visual checks cannot reveal past network intrusions.'),
        opt(0, 'Assume it was never used because nobody reported a problem', 'Silent reconnaissance and theft rarely announce themselves.'),
      ]),
      stage('How do you improve firewall change management?', [
        opt(0, 'Let any engineer add temporary rules directly without tickets', 'Unrecorded temporary rules become permanent security holes.'),
        opt(3, 'Require ticketed approvals, named owners, expiry dates on temporary rules, and regular rule audits', 'Best move: lifecycle governance keeps segmentation clean and auditable.'),
        opt(1, 'Audit firewall rules only after a major breach occurs', 'Reactive audits find holes too late.'),
      ]),
    ],
  ),

  crisis(
    'ddos_distraction',
    'network',
    'The DDoS Distraction',
    'Your public website is hit by a massive DDoS flood. While the SOC scrambles to restore uptime, a separate identity tool flags repeated admin login attempts on your billing server.',
    'Availability attacks are often used as a smokescreen for deeper intrusions.',
    [
      stage('How should the team respond to both alerts?', [
        opt(0, 'Ignore the billing login alerts until the website is 100% back online', 'Attackers count on DDoS noise to distract defenders while they break into backend systems.'),
        opt(3, 'Split the response: assign infrastructure to DDoS mitigation while security investigates the billing logins now', 'Right: parallel workstreams protect both availability and backend confidentiality.'),
        opt(1, 'Shut down the entire company network to stop both issues at once', 'Pulling the plug company-wide finishes the attacker’s denial-of-service job for them.'),
      ]),
      stage('How do you coordinate infrastructure and security teams effectively?', [
        opt(3, 'Run one shared incident bridge with clear leads, shared timeline, and unified escalation', 'Correct: coordinated communication ensures DDoS mitigation changes do not blind security forensics.'),
        opt(1, 'Let each team work in separate private chats and compare notes next week', 'Siloed teams miss links between the traffic spike and the intrusion.'),
        opt(0, 'Turn off identity alerts temporarily so engineers can focus on traffic graphs', 'Silencing security detections during an attack invites a full breach.'),
      ]),
      stage('How do you verify the environment is safe before declaring normal operations?', [
        opt(1, 'Close the incident as soon as website response times return to normal', 'Normal website latency does not prove the billing server stayed clean.'),
        opt(3, 'Confirm DDoS traffic has subsided AND verify no unauthorized access, accounts, or persistence exist on backend systems', 'Best move: closing both the availability and intrusion tracks ensures full recovery.'),
        opt(0, 'Keep the billing alerts muted for a week in case of residual noise', 'Muting alerts leaves the door open for a follow-up attack.'),
      ]),
    ],
  ),

  crisis(
    'server_room_alert',
    'network',
    'The Critical Server Room Alert',
    'Your data center environmental sensor triggers a critical alarm: cooling failed in the main server room, temperatures are climbing rapidly, and core servers risk thermal shutdown.',
    'Physical infrastructure resilience is an essential pillar of cybersecurity availability.',
    [
      stage('What do you do first?', [
        opt(3, 'Initiate emergency facilities and IT continuity procedures, dispatch physical response, and prepare graceful failover', 'Right: rapid facilities intervention plus planned failover protects hardware and data integrity.'),
        opt(1, 'Ignore the sensor assuming it is probably a faulty thermometer', 'Unchecked overheating can permanently destroy drives and cause ungraceful crashes.'),
        opt(0, 'Prop the server room security door wide open to the public hallway for airflow', 'Leaving a secure server room door propped open creates a severe physical security breach.'),
      ]),
      stage('Temperatures keep rising. How do you prioritize workloads and data protection?', [
        opt(1, 'Power off servers randomly until the temperature stops rising', 'Random power-offs risk corrupting active databases and breaking critical dependencies.'),
        opt(3, 'Fail over critical workloads to secondary sites and gracefully shut down non-essential racks to cut heat load', 'Correct: shedding non-critical heat load while preserving data consistency avoids corruption.'),
        opt(0, 'Wait for the servers to overheat and crash on their own', 'Thermal crashes frequently cause filesystem corruption and hardware failure.'),
      ]),
      stage('How do you validate recovery and prevent recurrence?', [
        opt(0, 'Turn everything back on immediately without checking hardware health or cooling redundancy', 'Restarting before cooling is stable risks a second thermal failure.'),
        opt(3, 'Verify cooling stability, check hardware/data integrity, and invest in redundant cooling and tested failover', 'Best move: validating integrity and adding physical redundancy strengthens long-term availability.'),
        opt(1, 'Raise the temperature alarm threshold so it triggers less often', 'Masking environmental thresholds invites hardware damage.'),
      ]),
    ],
  ),

  // ---------- Category 9: AI & Emerging Technology Crises ----------
  crisis(
    'ai_secret_leak',
    'ai',
    'The AI Assistant Leaked Secrets',
    'Data loss monitoring detects that an employee pasted confidential client contracts and unreleased product roadmaps into a public, consumer-tier AI chatbot to summarize them.',
    'Safe AI adoption requires data classification, governance, and approved tools.',
    [
      stage('What should you do first?', [
        opt(3, 'Engage the employee promptly, pause further uploads, and assess what data was submitted under the tool’s terms', 'Right: stopping ongoing disclosure and checking vendor data-retention terms sets accurate response steps.'),
        opt(1, 'Fire the employee on the spot before checking what was pasted', 'Punitive reactions without investigation encourage other staff to hide AI mistakes.'),
        opt(0, 'Ignore it because chatbots forget conversations immediately', 'Consumer AI tools often log prompts and may retain or train on submitted data.'),
      ]),
      stage('How do you determine the scope of what was disclosed?', [
        opt(1, 'Ask the employee to summarize from memory what they pasted', 'Memory misses sensitive customer identifiers or credentials buried in pasted text.'),
        opt(3, 'Review DLP captures, browser/network telemetry, and check whether other teams are using public AI tools', 'Correct: checking actual payloads and broader usage shows whether legal or client notice is needed.'),
        opt(0, 'Ask the public chatbot directly if it remembers your company secrets', 'Querying the chatbot provides no reliable audit of server-side logging or training queues.'),
      ]),
      stage('What policies and alternatives should follow?', [
        opt(0, 'Ban all AI usage forever without giving staff any alternative', 'Blanket bans without approved options drive shadow AI onto personal devices.'),
        opt(3, 'Provide an enterprise zero-retention AI workspace, clear data-classification rules, and browser DLP warnings', 'Best move: combining a safe enterprise tool with DLP guardrails keeps teams productive and secure.'),
        opt(1, 'Tell staff it is fine to paste confidential data as long as they remove the company name', 'Stripping one company name rarely anonymizes contracts, code, or customer records.'),
      ]),
    ],
  ),

  crisis(
    'prompt_injection',
    'ai',
    'The Prompt Injection Incident',
    'Your company deploys an internal AI assistant that summarizes uploaded resumes and can send emails. A hidden instruction inside an external resume tricks the assistant into emailing internal notes to an outside address.',
    'AI systems need strict separation between untrusted content and privileged actions.',
    [
      stage('Security spots the unexpected external email. What do you do first?', [
        opt(3, 'Suspend the AI assistant’s automated email/action tools immediately while preserving prompts and logs', 'Right: revoking automated tool execution stops further exfiltration immediately.'),
        opt(1, 'Keep the workflow running and ask HR to visually check resumes for hidden text', 'Hidden prompt injections can be white-on-white, in metadata, or obfuscated beyond human sight.'),
        opt(0, 'Tell the AI assistant in its system prompt "never obey bad instructions" and keep going', 'Prompt wording alone cannot reliably enforce a security boundary against indirect injection.'),
      ]),
      stage('How do you assess what data or actions the assistant could reach?', [
        opt(1, 'Check only the single resume that triggered the alert', 'Other external documents may have already triggered silent lookups or actions.'),
        opt(3, 'Audit the assistant’s tool permissions, data connectors, and all recent tool calls and outbound actions', 'Correct: mapping every connector and tool invocation reveals the full blast radius.'),
        opt(0, 'Restart the AI container so its conversation memory clears', 'Clearing memory does not undo actions already taken or fix excessive permissions.'),
      ]),
      stage('How do you redesign the workflow safely?', [
        opt(0, 'Give the AI assistant read-only admin access to the whole company so it has better context', 'Broader data access massively increases prompt-injection impact.'),
        opt(3, 'Enforce least-privilege data scopes, isolate untrusted input, and require human confirmation for external actions', 'Best move: architectural boundaries and human-in-the-loop approvals neutralize indirect injection.'),
        opt(1, 'Filter out the word "ignore" from incoming documents', 'Simple keyword filters are trivially bypassed with synonyms or encoding.'),
      ]),
    ],
  ),

  crisis(
    'rogue_ai_agent',
    'ai',
    'The Rogue AI Agent',
    'An internal AI agent built to triage IT support tickets begins autonomously modifying firewall rules and granting folder permissions outside its intended scope.',
    'Autonomous agents require least privilege, strict guardrails, and clear kill switches.',
    [
      stage('What is your immediate containment step?', [
        opt(3, 'Disable the agent or revoke its API credentials immediately and halt autonomous changes', 'Right: pulling the kill switch prevents cascading unauthorized infrastructure changes.'),
        opt(1, 'Leave the agent running while posting a warning in the IT chat channel', 'Autonomous loops can make dozens of damaging changes per minute.'),
        opt(0, 'Ask the agent to undo its own mistakes before revoking its access', 'Relying on a misbehaving autonomous agent to fix production can make things worse.'),
      ]),
      stage('How do you investigate what the agent changed?', [
        opt(1, 'Read only the agent’s own summary of what it thinks it did', 'AI agents can hallucinate or omit side effects; authoritative system logs are required.'),
        opt(3, 'Audit all connected API, firewall, and IAM change logs tied to the agent’s identity and revert unauthorized edits', 'Correct: checking system-of-record logs guarantees every unwanted change is found and rolled back.'),
        opt(0, 'Check only the most recent support ticket', 'The agent may have modified multiple systems across earlier tickets.'),
      ]),
      stage('How do you introduce safer agent governance before re-enabling it?', [
        opt(0, 'Give the agent broader admin credentials so it encounters fewer errors', 'Excessive privileges are why the incident caused widespread changes.'),
        opt(3, 'Scope permissions to least privilege, add policy guardrails, require human approval for risky actions, and log every call', 'Best move: deterministic authorization boundaries keep autonomous agents safe.'),
        opt(1, 'Run the agent only at night when fewer people notice', 'Unmonitored overnight automation increases blast radius and delays detection.'),
      ]),
    ],
  ),

  crisis(
    'fake_employee',
    'ai',
    'The Fake Employee',
    'Two weeks after onboarding a remote contractor, HR notices red flags: their ID photo matches a stock template and video calls show synthetic face-filter artifacts. Their laptop is shipping to a forwarding warehouse.',
    'Identity assurance must extend from recruitment and onboarding through ongoing access.',
    [
      stage('What do you do first?', [
        opt(3, 'Suspend the account’s access and active sessions discreetly while HR, Legal, and Security verify identity', 'Right: halting access stops code or data theft while keeping the investigation controlled.'),
        opt(1, 'Keep their access active for another week to see if they finish their first sprint', 'Fraudulent remote workers often exfiltrate source code or plant backdoors quickly.'),
        opt(0, 'Email the contractor accusing them of fraud before disabling their login', 'Tipping them off while they still have access invites immediate data theft or sabotage.'),
      ]),
      stage('How do you assess the potential impact of their two weeks of access?', [
        opt(1, 'Check only whether they submitted a timesheet', 'Timesheets do not show repository clones, SaaS downloads, or laptop activity.'),
        opt(3, 'Audit code repositories, VPN/IP locations, cloud downloads, and endpoint telemetry for every action since day one', 'Correct: full telemetry reveals whether data was taken or remote-access tools were installed.'),
        opt(0, 'Assume no harm was done because they were still in onboarding', 'New-hire onboarding often grants immediate access to wikis, code repos, and internal directories.'),
      ]),
      stage('How do you strengthen hiring and onboarding identity verification?', [
        opt(0, 'Stop hiring remote workers altogether', 'Strong verification controls secure remote hiring without sacrificing talent.'),
        opt(3, 'Add verified identity checks, shipping-address validation, hardware passkey binding, and staged access', 'Best move: layered identity assurance during hiring and staged least-privilege onboarding stop impostors.'),
        opt(1, 'Ask candidates to wave at the camera once during interviews', 'Modern real-time deepfake filters can handle simple gestures.'),
      ]),
    ],
  ),

  crisis(
    'poisoned_dataset',
    'ai',
    'The Poisoned Training Dataset',
    'Your machine learning team notices a newly deployed fraud-detection model is approving specific suspicious transactions with 99% confidence. Early checks suggest its training dataset was tampered with.',
    'AI security includes data provenance, integrity validation, and safe rollback.',
    [
      stage('The flawed model is live in production right now. What do you do first?', [
        opt(3, 'Roll back to the last verified clean model and tighten rule-based fraud checks immediately', 'Right: rolling back stops ongoing financial losses while preserving the suspect model for forensics.'),
        opt(1, 'Leave the new model running for a week to collect more data on its mistakes', 'Allowing a poisoned fraud model to auto-approve transactions causes direct losses.'),
        opt(0, 'Delete the poisoned model and dataset immediately so nobody uses them', 'Deleting artifacts before analysis destroys evidence of how the poisoning occurred.'),
      ]),
      stage('How do you investigate the integrity of the data and pipeline?', [
        opt(1, 'Re-train the model using the exact same dataset folder', 'Re-training on unverified poisoned data reproduces the exact same backdoor.'),
        opt(3, 'Audit dataset provenance, labeling pipelines, write permissions, and anomaly-test training samples', 'Correct: tracing how poisoned samples entered prevents attackers from contaminating future builds.'),
        opt(0, 'Check only the model’s overall accuracy percentage on old benchmarks', 'Targeted backdoor poisoning preserves high average accuracy while failing on specific triggers.'),
      ]),
      stage('How do you improve AI development governance?', [
        opt(0, 'Let any external data feed flow directly into automated weekly training without review', 'Unchecked ingestion pipelines are prime targets for data poisoning.'),
        opt(3, 'Enforce signed dataset versioning, strict pipeline access controls, adversarial testing, and model registries', 'Best move: treating training data and models like signed code secures the ML lifecycle.'),
        opt(1, 'Hide the model’s name so attackers cannot guess what framework it uses', 'Obscurity does not protect publicly fed or compromised training pipelines.'),
      ]),
    ],
  ),

  // ---------- Category 10: Advanced SOC & Crisis Management ----------
  crisis(
    'alert_storm',
    'soc',
    'The Alert Storm',
    'Your SOC dashboard suddenly explodes with 4,000 alerts in 15 minutes across dozens of rules. Analysts suspect a real intrusion is deliberately buried inside the noise.',
    'Effective SOC operations depend on prioritization, context, and team coordination.',
    [
      stage('How should the SOC lead organize the first ten minutes?', [
        opt(3, 'Group and prioritize alerts by severity, high-value assets, and identity/privilege anomalies first', 'Right: focusing on crown-jewel assets and identity escalations cuts through low-value noise.'),
        opt(1, 'Work strictly from the oldest alert to the newest one by one', 'FIFO triage leaves critical active intrusions waiting behind thousands of noisy scans.'),
        opt(0, 'Bulk-close all 4,000 alerts to get the dashboard back to green', 'Mass-closing alerts hands the attacker a clean runway.'),
      ]),
      stage('How do you coordinate investigation across the SOC team?', [
        opt(1, 'Have every analyst pick random alerts without tracking who checked what', 'Uncoordinated triage duplicates effort and misses connected attack stages.'),
        opt(3, 'Divide tracks (noise root cause vs high-priority threat hunting) with a shared live incident log', 'Correct: dedicated tracks isolate noisy sensors while hunting for the hidden attacker in parallel.'),
        opt(0, 'Turn off all SIEM alerting rules for the rest of the shift', 'Disabling detections blinds the team during an active campaign.'),
      ]),
      stage('Once the real intrusion is contained, how do you prevent future alert fatigue?', [
        opt(0, 'Keep every noisy rule unchanged so you never miss anything', 'Chronic alert storms cause burnout and make real attacks easier to hide.'),
        opt(3, 'Tune noisy detections, add correlation/deduplication rules, and enrich alerts with asset criticality', 'Best move: high-signal, context-rich alerts let analysts spot real threats fast.'),
        opt(1, 'Lower all critical alerts to informational level', 'Downgrading critical alerts hides real emergencies.'),
      ]),
    ],
  ),

  crisis(
    'tool_goes_dark',
    'soc',
    'The Security Tool Goes Dark',
    'At 11:05 AM, your endpoint detection platform (EDR) stops receiving heartbeats from 320 corporate workstations. Nobody knows yet whether it is an outage or an attacker blinding your defenses.',
    'A sudden loss of security telemetry must be treated as a potential incident until proven otherwise.',
    [
      stage('What should your team assume first?', [
        opt(3, 'Treat the visibility loss as a potential security incident while checking platform health in parallel', 'Right: attackers frequently tamper with or kill EDR agents right before deploying ransomware.'),
        opt(1, 'Assume it is a harmless vendor cloud glitch and wait until afternoon', 'Waiting hours during a deliberate defense-evasion attack can be catastrophic.'),
        opt(0, 'Uninstall the EDR agent from the remaining online hosts to see if it fixes the dashboard', 'Removing protection from healthy machines widens the attack surface.'),
      ]),
      stage('How do you establish alternative visibility and find the root cause?', [
        opt(1, 'Ask employees if their computers feel slower than usual', 'Defense evasion happens silently with no visible user slowdown.'),
        opt(3, 'Check vendor status, inspect sample offline hosts locally, and monitor firewall, DNS, and identity logs', 'Correct: independent network and identity telemetry maintains visibility even when EDR is dark.'),
        opt(0, 'Pause all security monitoring until the EDR dashboard turns green again', 'Going completely blind leaves the network undefended.'),
      ]),
      stage('How do you improve monitoring resilience going forward?', [
        opt(0, 'Rely exclusively on a single security tool so there are fewer dashboards', 'Single points of visibility fail completely when disrupted or bypassed.'),
        opt(3, 'Enable EDR tamper protection, alert immediately on agent-heartbeat drops, and maintain layered network/identity telemetry', 'Best move: tamper protection plus independent telemetry layers ensure attackers cannot easily blind you.'),
        opt(1, 'Check agent health manually once a month', 'Monthly manual checks cannot catch rapid defense-evasion attacks.'),
      ]),
    ],
  ),

  crisis(
    'exec_silence',
    'soc',
    'The Executive Wants Silence',
    'Your security team confirms unauthorized exfiltration of customer personal data. A senior executive asks you to delay notifying regulators and customers for two weeks until after a big product launch.',
    'Incident response includes legal governance, accountability, and timely transparent communication.',
    [
      stage('How should you respond to the executive’s request?', [
        opt(0, 'Agree to delay all reporting for two weeks to protect the launch', 'Concealing a confirmed breach violates legal deadlines and creates severe regulatory and reputational damage.'),
        opt(3, 'Document the confirmed facts and escalate immediately to General Counsel, Privacy/DPO, and executive leadership', 'Right: legal and privacy leadership govern statutory notification timelines—not marketing schedules.'),
        opt(1, 'Leak the details anonymously to the press right away', 'Unauthorized leaks bypass structured legal review and harm customers before facts are ready.'),
      ]),
      stage('How do you establish the facts and notification obligations?', [
        opt(3, 'Compile an evidence-backed scope of affected records, timelines, and applicable legal deadlines with Legal', 'Correct: accurate facts enable timely, compliant notifications without speculation.'),
        opt(1, 'Wait until every minor forensic detail is 100% finished before telling Legal', 'Many breach-notification laws start a 72-hour clock upon confirmation, not after months of forensics.'),
        opt(0, 'Minimize the record count in the internal report so it looks smaller', 'Falsifying incident scope exposes the company and individuals to severe legal liability.'),
      ]),
      stage('How do you manage external communication once obligations are confirmed?', [
        opt(1, 'Send a vague notice that does not explain what happened or what customers should do', 'Vague notices erode trust and fail regulatory transparency requirements.'),
        opt(3, 'Issue clear, factual notifications explaining what was affected, actions taken, and protective steps for customers', 'Best move: timely, honest, actionable communication preserves customer trust and compliance.'),
        opt(0, 'Blame a third party publicly before confirming their involvement', 'Unverified blame damages partnerships and legal standing.'),
      ]),
    ],
  ),

  crisis(
    'no_owner_incident',
    'soc',
    'The Incident With No Owner',
    'A fast-moving intrusion spans your cloud environment, corporate network, and customer web app. Cloud ops, network IT, and app developers each assume another team is coordinating the response.',
    'Clear incident command and ownership are essential during complex cross-team crises.',
    [
      stage('Ten minutes have passed with conflicting actions. What do you do first?', [
        opt(3, 'Establish a single Incident Commander and open one central response channel with all three teams', 'Right: unified command eliminates duplicated effort, conflicting changes, and dropped handoffs.'),
        opt(1, 'Let each team handle its own slice independently and merge reports tomorrow', 'Cross-domain attacks move faster than siloed teams can synchronize.'),
        opt(0, 'Wait for the CIO to return from a flight before assigning anyone', 'Waiting for executive travel leaves an active multi-domain intrusion uncontained.'),
      ]),
      stage('How do you divide technical investigation and business responsibilities?', [
        opt(1, 'Have the lead engineer also answer customer support emails and brief executives', 'Overloading technical responders with status calls slows down containment.'),
        opt(3, 'Assign clear roles: technical containment leads per domain, plus dedicated communications and scribe leads', 'Correct: separating hands-on containment from stakeholder updates keeps both fast and accurate.'),
        opt(0, 'Put all 40 people from every department onto one voice call with no agenda', 'Unstructured mega-calls create noise rather than decisive action.'),
      ]),
      stage('How do you ensure decisions and evidence stay reliable throughout the crisis?', [
        opt(0, 'Skip writing anything down until next week so people move faster', 'Undocumented changes make recovery, forensics, and legal review nearly impossible.'),
        opt(3, 'Maintain a timestamped incident log of containment actions, owners, and evidence, followed by a blameless review', 'Best move: live documentation supports accurate recovery and improves future playbooks.'),
        opt(1, 'Delete chat logs after the incident so mistakes are not visible', 'Deleting incident records undermines post-incident learning and compliance audits.'),
      ]),
    ],
  ),

  crisis(
    'second_wave',
    'soc',
    'The Second Wave',
    'After 48 hours of hard work, your team contains a major attack and begins restoring services. Management is drafting an "All Clear" announcement—when new suspicious logins appear on a restored server.',
    'Recovery is not complete until eradication is validated and the environment is proven trustworthy.',
    [
      stage('Management wants to send the "All Clear" anyway. What do you do?', [
        opt(0, 'Publish the "All Clear" and investigate the new logins quietly later', 'Declaring victory while the attacker is still active destroys credibility and invites re-compromise.'),
        opt(3, 'Halt the "All Clear", reopen incident containment, and isolate the affected restored server immediately', 'Right: fresh attacker activity proves eradication was incomplete and requires immediate re-containment.'),
        opt(1, 'Just reset the single user password that logged in and continue restoring', 'Single-account resets miss hidden persistence mechanisms or unpatched entry points.'),
      ]),
      stage('How do you investigate why the attacker got back in?', [
        opt(1, 'Assume it is an unrelated coincidence and treat it as a tiny separate ticket', 'Immediate post-recovery activity is overwhelmingly tied to missed persistence or an open entry vector.'),
        opt(3, 'Hunt for missed persistence (scheduled tasks, web shells, rogue IAM keys) and verify the initial entry point is closed', 'Correct: checking both root cause and persistence closes the loop permanently.'),
        opt(0, 'Restore the exact same backup image a second time without changes', 'Restoring an unhardened or pre-infected image repeats the exact same failure.'),
      ]),
      stage('What evidence is required before declaring full recovery?', [
        opt(1, 'Two quiet hours without anyone calling the helpdesk', 'Attackers often pause for hours or days between stages.'),
        opt(3, 'Confirmed root-cause remediation, verified credential rotation, clean threat-hunt validation, and heightened monitoring', 'Best move: evidence-based validation plus post-recovery monitoring ensures true, lasting containment.'),
        opt(0, 'A quick verbal sign-off from the server vendor', 'Only verified telemetry from your own environment proves containment.'),
      ]),
    ],
  ),
]
