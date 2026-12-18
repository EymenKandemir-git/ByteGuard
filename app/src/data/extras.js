// Activities outside the learning path. Only the ids live here (this file is
// small and loaded everywhere); the content is in the lab and CTF files.
//
// Finished ones are saved in progress.extras as "lab/<id>" and "ctf/<id>".

// A new lab or CTF id must also go into EXTRA_LAB_IDS / CTF_POINTS in
// shared/course.js, or the server will not count its XP.

// Extra labs on the Labs page. Text: extraLabs.<id>.title / .text
export const EXTRA_LABS = [
  { id: 'cracker', unitId: 'crypto' }, // Password & Hash Cracker Arena
  { id: 'cloud', unitId: 'webapps' }, // Cloud misconfiguration
  { id: 'code', unitId: 'webapps' }, // Code review
]

// Mini-CTF challenges (data/ctf.js has the stories and flags).
export const CTF_IDS = ['base64', 'caesar', 'source', 'metadata', 'osint', 'hash', 'jwt', 'urllog', 'xorpkt', 'revcheck', 'onion', 'chain']
