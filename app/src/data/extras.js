// Activities outside the learning path. Only the ids live here (this file is
// small and loaded everywhere); the content is in the lab and CTF files.
//
// Finished ones are saved in progress.extras as "lab/<id>" and "ctf/<id>".

// Extra labs on the Labs page. Text: extraLabs.<id>.title / .text
export const EXTRA_LABS = [
  { id: 'packets', unitId: 'network' }, // Packet Detective
  { id: 'cloud', unitId: 'webapps' }, // Cloud misconfiguration
  { id: 'code', unitId: 'webapps' }, // Code review
]

// Mini-CTF challenges (data/ctf.js has the stories and flags).
export const CTF_IDS = ['base64', 'caesar', 'source', 'metadata', 'osint', 'hash']
