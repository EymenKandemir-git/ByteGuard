// Mini-CTF (Capture the Flag) official challenges across 4 difficulty tiers:
// Easy (100 pts), Medium (250 pts), Hard (500 pts), Very Hard (1000 pts).
// Every challenge hides a flag that looks like BG{...}. All data is invented and harmless.
//
// Flags are NOT stored in plaintext: only their lowercase SHA-256 hash.
// English here; other languages in data/translations/<language>.js (see localized.js).

import { CTF_OFFICIAL_TIERS, CTF_POINTS, CTF_TIER_POINTS } from '../shared/course.js'

const tierOf = (id) => CTF_OFFICIAL_TIERS[id] ?? 'easy'
const ctfPts = (id) => CTF_TIER_POINTS[tierOf(id)] ?? 100

export const CTF_DIFFICULTIES = ['easy', 'medium', 'hard', 'very_hard']
export const CTF_CATEGORIES = ['crypto', 'web', 'forensics', 'osint', 'reversing', 'misc']

export const CTF = [
  // ---------- EASY (100 CTF pts) ----------
  {
    id: 'base64',
    category: 'crypto',
    difficulty: tierOf('base64'),
    ctfPoints: ctfPts('base64'),
    points: CTF_POINTS.base64,
    title: 'The "encrypted" note',
    story: 'A developer says this note is encrypted, so it is safe to post in a public chat. Is it really?',
    artifact: { kind: 'text', label: 'note.txt', text: 'Qkd7YmFzZTY0X2lzX25vdF9lbmNyeXB0aW9ufQ==' },
    hint: 'Text that ends with "==" is very often Base64. Paste it into the toolbox and press "Base64 → text".',
    hints: [
      { text: 'Notice the characters are A-Z, a-z, 0-9 and it ends with "==" padding.', cost: 0 },
      { text: 'Paste the string into the Toolbox and click "Base64 → text".', cost: 15 },
    ],
    lesson: 'Base64 is an encoding, not encryption: anyone can turn it back without a key.',
    writeup: '1. Copy the string from note.txt.\n2. The trailing "==" padding is a classic sign of Base64 encoding.\n3. Paste it into the Toolbox and click "Base64 → text" to reveal the flag directly.',
    flagHash: '969832e31ad42271dc3db3264e62574a3a7898ca0884922329d45418a5e788f2',
  },
  {
    id: 'caesar',
    category: 'crypto',
    difficulty: tierOf('caesar'),
    ctfPoints: ctfPts('caesar'),
    points: CTF_POINTS.caesar,
    title: "Julius's postcard",
    story: 'A postcard arrived with a "secret" message. Every letter was moved a few places in the alphabet.',
    artifact: { kind: 'text', label: 'postcard.txt', text: 'EJ{fdhvdu_lv_hdvb_wr_euhdn}' },
    hint: 'Flags start with BG. Which shift turns E into B? Try the Caesar shift in the toolbox.',
    hints: [
      { text: 'All flags begin with "BG{". Compare "EJ{" with "BG{" to find the shift.', cost: 0 },
      { text: 'E is 3 letters after B, and J is 3 letters after G. Use Caesar −3 in the Toolbox.', cost: 15 },
    ],
    lesson: 'A Caesar cipher has only 25 possible keys, so a computer (or you) can try them all in seconds.',
    writeup: '1. Compare the prefix "EJ{" to the known flag prefix "BG{".\n2. E → B is a shift of −3 (and J → G is also −3).\n3. Paste the postcard text into the Toolbox, set Caesar shift to 3, and click "Caesar −3".',
    flagHash: '681f58a12243b77c3506d05a588b0b23ec6220c62a825df51d094d53486dbbab',
  },
  {
    id: 'source',
    category: 'web',
    difficulty: tierOf('source'),
    ctfPoints: ctfPts('source'),
    points: CTF_POINTS.source,
    title: 'Coming soon',
    story: 'A company\'s new website is "not launched yet". Look closer than a normal visitor would.',
    artifact: {
      kind: 'page',
      title: 'NovaCart - coming soon',
      visible: 'Our shop opens next month. Stay tuned!',
      source: [
        '<!DOCTYPE html>',
        '<html>',
        '  <head><title>NovaCart - coming soon</title></head>',
        '  <body>',
        '    <h1>Our shop opens next month. Stay tuned!</h1>',
        '    <!-- TODO remove before launch: admin test flag BG{comments_are_public} -->',
        '    <script src="/app.js"></script>',
        '  </body>',
        '</html>',
      ],
    },
    hint: 'Every browser can show the code behind a page. Press "View source".',
    hints: [
      { text: 'What you see on a webpage is only part of the HTML file sent to your browser.', cost: 0 },
      { text: 'Click "View source" on the preview card and inspect the HTML comment.', cost: 15 },
    ],
    lesson: 'Everything sent to the browser can be read by anyone, including HTML comments. Never put secrets in front-end code.',
    writeup: '1. Click "View source" in the NovaCart page artifact.\n2. Read line 6: an HTML comment (`<!-- ... -->`) leaks the test flag left behind by a developer.',
    flagHash: 'd17c8f2e2243756feab7e4b27fecf6896f027970a5304b9ac6e8997bf8730c7b',
  },
  {
    id: 'metadata',
    category: 'forensics',
    difficulty: tierOf('metadata'),
    ctfPoints: ctfPts('metadata'),
    points: CTF_POINTS.metadata,
    title: 'Holiday photo',
    story: 'Someone posted a holiday photo. The picture shows only a beach, but photo files carry hidden information.',
    artifact: {
      kind: 'table',
      label: 'beach.jpg - file information (EXIF)',
      rows: [
        ['Camera', 'Phone X12'],
        ['Taken', '2026:08:14 16:02:11'],
        ['GPS', '43.2965 N, 5.3698 E'],
        ['Software', 'PhotoFix 3.1'],
        ['UserComment', '42 47 7b 73 74 72 69 70 5f 70 68 6f 74 6f 5f 6d 65 74 61 64 61 74 61 7d'],
      ],
    },
    hint: 'The UserComment is written in hexadecimal (pairs of 0-9 and a-f). Try "Hex → text" in the toolbox.',
    hints: [
      { text: 'Check the UserComment EXIF field: pairs of 0-9 and a-f represent hexadecimal ASCII bytes.', cost: 0 },
      { text: 'Copy the UserComment hex bytes into the Toolbox and click "Hex → text".', cost: 15 },
    ],
    lesson: 'Photos can contain the exact GPS position and time. Many apps strip it, but check before you share.',
    writeup: '1. Inspect the EXIF metadata table and locate the UserComment row.\n2. Notice 0x42 = "B", 0x47 = "G", 0x7b = "{".\n3. Paste the entire hex string into the Toolbox and press "Hex → text".',
    flagHash: '90acdbe8b0b6f6740aed7eeae554555c76ef25afd095b483dad5ade919beff0c',
  },
  {
    id: 'osint',
    category: 'osint',
    difficulty: tierOf('osint'),
    ctfPoints: ctfPts('osint'),
    points: CTF_POINTS.osint,
    title: 'The security question',
    story: 'Sam\'s account recovery asks: "What was the name of your first pet?" Can you find the answer from Sam\'s public posts? The flag is BG{name} in lowercase.',
    artifact: {
      kind: 'posts',
      label: '@sam_travels (invented profile)',
      posts: [
        'Best coffee in town at the corner café ☕',
        'Throwback: me at 8 with my very first pet, a hamster called Pixel 🐹 #throwbackthursday',
        'Our new puppy Biscuit already owns the sofa 🐶',
        "Can't believe it's Monday again...",
      ],
    },
    hint: 'Read the posts carefully: one of them says "first pet".',
    hints: [
      { text: 'Two pets are mentioned—make sure you pick the FIRST pet, not the new puppy.', cost: 0 },
      { text: 'Wrap the hamster\'s name in lowercase inside BG{...}.', cost: 15 },
    ],
    lesson: 'Security questions are weak when the answers are online. Use a made-up answer stored in your password manager.',
    writeup: '1. Review Sam\'s public posts for personal details.\n2. The throwback post explicitly names the first pet: a hamster called Pixel (Biscuit is the new puppy).\n3. Format the flag in lowercase: BG{pixel}.',
    flagHash: '3797d9e2c63b032c873b5ef02d1fcc8ec4cc49fe5af0bbbda812942a95282ccf',
  },
  {
    id: 'hash',
    category: 'crypto',
    difficulty: tierOf('hash'),
    ctfPoints: ctfPts('hash'),
    points: CTF_POINTS.hash,
    title: 'Leaked password hash',
    story: 'A badly built website stored passwords as plain SHA-256 hashes with no salt. One leaked hash is below. Which common password is it? The flag is BG{password}.',
    artifact: {
      kind: 'hash',
      label: 'leak.txt',
      hash: 'a941a4c4fd0c01cddef61b8be963bf4c1e2b0811c037ce3f1835fddf6ef6c223',
      words: ['123456', 'password', 'qwerty', 'dragon', 'sunshine', 'football', 'monkey', 'letmein'],
    },
    hint: 'Hash each common password with "SHA-256" in the toolbox and compare the start of the result.',
    hints: [
      { text: 'Because there is no salt, hashing the right word produces the exact same 64-char digest.', cost: 0 },
      { text: 'Test each word in the list using the Toolbox "SHA-256" button until the result starts with "a941a4...".', cost: 15 },
    ],
    lesson: 'Unsalted fast hashes of common passwords are cracked instantly with word lists. Sites must use salted, slow hashes (bcrypt, Argon2), and you should use long unique passwords.',
    writeup: '1. Copy words from the wordlist into the Toolbox and hash them with SHA-256.\n2. "sunshine" hashes to a941a4c4fd0c01cddef61b8be963bf4c1e2b0811c037ce3f1835fddf6ef6c223.\n3. Wrap the cracked password as BG{sunshine}.',
    flagHash: 'ae24bbb57e915e53e3253654dbd762b37ea01b6d749f6c5edbb312ba7ca68c08',
  },

  // ---------- MEDIUM (250 CTF pts) ----------
  {
    id: 'jwt',
    category: 'web',
    difficulty: tierOf('jwt'),
    ctfPoints: ctfPts('jwt'),
    points: CTF_POINTS.jwt,
    title: 'The unsigned session token',
    story: 'An API returned this Bearer token after a guest login. Developers assumed JWTs hide their contents—inspect the token to uncover what they accidentally packed inside.',
    artifact: {
      kind: 'text',
      label: 'Authorization: Bearer (intercepted header)',
      text: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkZXYtNDAyIiwicm9sZSI6Imd1ZXN0IiwiZGVidWdfbm90ZSI6IlFrZDdhbmQwWDNCaGVXeHZZV1J6WDJGeVpWOXlaV0ZrWVdKc1pYMD0ifQ.',
    },
    hint: 'JWTs have three dot-separated Base64URL parts. Try "JWT decode" in the toolbox, then look closely at debug_note.',
    hints: [
      { text: 'Paste the full token into the Toolbox and click "JWT decode".', cost: 0 },
      { text: 'Inside the decoded JSON payload, look at the "debug_note" field—it is Base64 encoded.', cost: 30 },
      { text: 'Decode the "debug_note" value with "Base64 → text" to get the flag.', cost: 40 },
    ],
    lesson: 'Standard JWTs (JWS) are signed, NOT encrypted—anyone holding a token can decode its header and payload. Never store secrets in JWT claims, and never accept alg: "none".',
    writeup: '1. Paste the token into the Toolbox and click "JWT decode".\n2. Notice header {"alg":"none"} and payload claim "debug_note": "Qkd7and0X3BheWxvYWRzX2FyZV9yZWFkYWJsZX0=".\n3. Paste that Base64 string into the Toolbox and click "Base64 → text" to obtain the flag.',
    flagHash: '88f791d9eb98012b6827659ed70a0452036b21e8c7076f2e0a27c4c31c15dcef',
  },
  {
    id: 'urllog',
    category: 'forensics',
    difficulty: tierOf('urllog'),
    ctfPoints: ctfPts('urllog'),
    points: CTF_POINTS.urllog,
    title: 'Suspicious proxy log',
    story: 'A web proxy recorded a strange GET request trying to sneak past a basic keyword filter. Decode the exfiltrated query parameter to recover the flag.',
    artifact: {
      kind: 'table',
      label: 'edge-proxy-access.log',
      rows: [
        ['Timestamp', '2026-12-11T03:14:22Z'],
        ['Client IP', '198.51.100.44'],
        ['Request', 'GET /api/ping?diag=%2542%2547%257B%2570%2572%256F%2578%2579%255F%256C%256F%2567%255F%2568%2575%256E%2574%2565%2572%257D'],
        ['Status', '200 OK (WAF bypassed)'],
      ],
    },
    hint: 'Look at the "%25" sequences in the diag parameter. %25 is the URL encoding for "%" itself!',
    hints: [
      { text: 'Extract only the value after "diag=" from the Request row.', cost: 0 },
      { text: 'Click "URL decode" once—notice the output still contains "%42%47%7B...".', cost: 30 },
      { text: 'Click "Use output" and press "URL decode" a second time!', cost: 40 },
    ],
    lesson: 'Attackers use double URL-encoding (%25xx) to slip past naive filters that decode only once while a downstream service decodes again.',
    writeup: '1. Copy the diag query value starting with %2542%2547...\n2. Run "URL decode" in the Toolbox: %25 turns into %, leaving %42%47%7B...\n3. Send the output back to input and run "URL decode" a second time to reveal the flag.',
    flagHash: '52e65410ca3e99bc4d12e1409ef5fdfbe2167348ac151c1999735667d2c48956',
  },

  // ---------- HARD (500 CTF pts) ----------
  {
    id: 'xorpkt',
    category: 'crypto',
    difficulty: tierOf('xorpkt'),
    ctfPoints: ctfPts('xorpkt'),
    points: CTF_POINTS.xorpkt,
    title: 'Single-byte XOR beacon',
    story: 'Your IDS captured an outbound malware beacon encoded as hex bytes. Every byte was XORed with the same secret single-byte key. Recover the hidden flag.',
    artifact: {
      kind: 'text',
      label: 'beacon-capture.hex',
      text: '68 6d 51 52 45 58 75 41 4f 53 75 58 4f 49 45 5c 4f 58 53 57',
    },
    hint: 'Known-plaintext attack! The flag starts with "B" (ASCII 0x42). What single byte XORed with 0x68 gives 0x42?',
    hints: [
      { text: 'Flags start with "B" = 0x42 (66). The first ciphertext byte is 0x68 (104).', cost: 0 },
      { text: 'Compute 0x68 XOR 0x42 = 0x2a (which is ASCII "*").', cost: 60 },
      { text: 'Paste the hex into the Toolbox, enter "0x2a" (or "*") in the XOR key field, and click "XOR hex".', cost: 80 },
    ],
    lesson: 'XOR with a short repeating key is broken instantly by a known-plaintext attack: knowing even one character ("B") exposes the key byte.',
    writeup: '1. Because every ByteGuard flag starts with "BG{", the first plaintext byte is "B" (0x42).\n2. XORing the first ciphertext byte (0x68) with 0x42 yields key byte 0x2a (ASCII "*").\n3. Verify with byte 2: 0x6d ^ 0x2a = 0x47 ("G").\n4. Paste the full hex into the Toolbox, set XOR key to 0x2a, and run "XOR hex".',
    flagHash: '32025a3ce55c8127fc3ea3498af58078598117e97f656913e86f36d8335fb70c',
  },
  {
    id: 'revcheck',
    category: 'reversing',
    difficulty: tierOf('revcheck'),
    ctfPoints: ctfPts('revcheck'),
    points: CTF_POINTS.revcheck,
    title: 'The license validator',
    story: 'You recovered a snippet of a client-side license validator. Reverse the exact steps the function applies to find the accepted flag.',
    artifact: {
      kind: 'table',
      label: 'validator.js (decompiled)',
      rows: [
        ['Step 1', 'const s1 = input.split("").reverse().join("")'],
        ['Step 2', 'const s2 = rot13(s1)'],
        ['Step 3', 'return toBinary8Bit(s2) === TARGET'],
        ['TARGET', '01111101 01101100 01100101 01101110 01100001 01110110 01101111 01011111 01100111 01100010 01100101 01011111 01110010 01100110 01100101 01110010 01101001 01110010 01100101 01111011 01010100 01001111'],
      ],
    },
    hint: 'Undo the pipeline in reverse order: Step 3 → Step 2 → Step 1.',
    hints: [
      { text: 'Start from TARGET and undo Step 3 using "Binary → text" in the Toolbox.', cost: 0 },
      { text: 'ROT13 is its own inverse: send the output back to input and click "ROT13".', cost: 60 },
      { text: 'Finally, undo Step 1 by clicking "Reverse" to put the characters back in order.', cost: 80 },
    ],
    lesson: 'Reversing a transformation pipeline works backward from the target output. Client-side license checks can always be read and inverted.',
    writeup: '1. Copy TARGET into the Toolbox and click "Binary → text" → `}lenavo_gbe_rferire{TO`.\n2. Click "Use output" then "ROT13" → `}yranib_tor_esrever{GB`.\n3. Click "Use output" then "Reverse" → the valid `BG{...}` flag.',
    flagHash: 'f680a6657bee7cb1c22033549cb7b7a2c0adab65d9080157be489a2371bf7936',
  },

  // ---------- VERY HARD (1000 CTF pts) ----------
  {
    id: 'onion',
    category: 'crypto',
    difficulty: tierOf('onion'),
    ctfPoints: ctfPts('onion'),
    points: CTF_POINTS.onion,
    title: 'The four-layer relay',
    story: 'Threat hunters intercepted an obfuscated relay message wrapped in four consecutive encodings. Peel each layer one by one until the plaintext flag emerges.',
    artifact: {
      kind: 'text',
      label: 'relay-drop.dat',
      text: '53%2055%2035%2037%2064%2032%2078%2073%2063%2031%2039%2073%2059%2032%2078%2035%205a%206c%2039%207a%2061%2047%205a%2073%2065%2058%2030%203d',
    },
    hint: 'Notice "%20" between hex pairs! Use the Toolbox "Use output" button to chain decoders cleanly.',
    hints: [
      { text: 'Layer 1 is URL encoding (%20 = space). Layer 2 is hexadecimal pairs.', cost: 0 },
      { text: 'After URL decode → Hex → text, the string ends with "=" — that is Base64!', cost: 100 },
      { text: 'The final layer starts with "IN{". Compare I→B and N→G: both shift backward by 7 (Caesar −7).', cost: 150 },
    ],
    lesson: 'Layered obfuscation slows casual inspection, but identifying each encoding signature (%xx, hex pairs, Base64 "=", letter shifts) lets an analyst peel any stack systematically.',
    writeup: '1. Layer 1 (URL decode): turns `%20` into spaces, exposing hex bytes.\n2. Layer 2 (Hex → text): produces `SU57d2xsc19sY2x5Zl9zaGZseX0=`.\n3. Layer 3 (Base64 → text): produces `IN{wlls_lclyf_shfly}`.\n4. Layer 4 (Caesar −7, since I→B and N→G): reveals the final `BG{...}` flag.',
    flagHash: '24d9cd8cec5181a387a86209287bd3fe4dd0492540757079ad55a41b22043bc5',
  },
  {
    id: 'chain',
    category: 'reversing',
    difficulty: tierOf('chain'),
    ctfPoints: ctfPts('chain'),
    points: CTF_POINTS.chain,
    title: 'Operation Nightfall',
    story: 'Incident responders pulled two artifacts from a compromised staging host: a service JWT and an encrypted hex payload. Correlate both artifacts to decrypt the stolen secret.',
    artifact: {
      kind: 'table',
      label: 'nightfall-evidence.bundle',
      rows: [
        ['vault-token.jwt', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InJlbGF5LTA5In0.eyJzZXJ2aWNlIjoidmF1bHQtc3luYyIsInhvcl9rZXkiOiJLM1kiLCJlbnYiOiJzdGFnaW5nIn0.sig_redacted'],
        ['exfil-payload.hex', '09 74 22 28 5b 38 22 5d 3c 2f 6c 30 25 47 3c 27 6c 2e 22 5d 2a 36'],
        ['Analyst note', 'Repeating-key XOR cipher confirmed; key rotated inside service token claims.'],
      ],
    },
    hint: 'Decode the JWT first to extract the repeating XOR key, then apply it to the hex payload.',
    hints: [
      { text: 'Paste vault-token.jwt into the Toolbox and click "JWT decode".', cost: 0 },
      { text: 'Find the "xor_key" claim in the decoded JSON payload (case-sensitive!).', cost: 100 },
      { text: 'Paste exfil-payload.hex into the Toolbox input, type the exact xor_key into the XOR key box, and click "XOR hex".', cost: 150 },
    ],
    lesson: 'Real investigations rarely end at one artifact—attackers and misconfigured services leak keys in tokens, logs, or configs that unlock separate encrypted payloads.',
    writeup: '1. Paste `vault-token.jwt` into the Toolbox and run "JWT decode".\n2. Read the payload claim: `"xor_key": "K3Y"`.\n3. Paste `exfil-payload.hex` into the Toolbox input, set the XOR key to `K3Y`, and click "XOR hex" to decrypt the flag.',
    flagHash: 'd5f169916349b3d1b60b193667cdaac6f2afff84eb3480fa582075b4abbc2aaf',
  },
]

// SHA-256 of a text, as hex (Web Crypto with pure-JS fallback on HTTP LAN).
export { sha256 } from '../shared/sha256.js'

// Toolbox helpers. Each returns the result text, or null if the input is not valid.
export function fromBase64(text) {
  try {
    const clean = text.trim().replace(/-/g, '+').replace(/_/g, '/')
    if (!clean) return null
    const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : ''
    const binary = atob(clean + pad)
    return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

export function toBase64(text) {
  try {
    if (!text) return null
    const bytes = new TextEncoder().encode(text)
    let binary = ''
    for (const b of bytes) binary += String.fromCharCode(b)
    return btoa(binary)
  } catch {
    return null
  }
}

export function fromHex(text) {
  const clean = text.replace(/[^0-9a-f]/gi, '')
  if (!clean || clean.length % 2) return null
  return new TextDecoder().decode(Uint8Array.from(clean.match(/../g), (pair) => parseInt(pair, 16)))
}

export function urlDecode(text) {
  try {
    if (!text.trim()) return null
    return decodeURIComponent(text.trim())
  } catch {
    return null
  }
}

export function fromBinary(text) {
  const bits = text.replace(/[^01]/g, '')
  if (!bits || bits.length % 8) return null
  const bytes = bits.match(/.{8}/g).map((chunk) => parseInt(chunk, 2))
  return new TextDecoder().decode(Uint8Array.from(bytes))
}

export function reverseText(text) {
  return text ? [...text].reverse().join('') : null
}

export function caesar(text, shift) {
  if (!text) return null
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + shift + 26 * 2) % 26) + base)
  })
}

// XOR a hex byte string with a key (supports hex byte like "0x2a" or ASCII key like "K3Y").
export function xorHex(hexText, rawKey) {
  const clean = hexText.replace(/[^0-9a-f]/gi, '')
  if (!clean || clean.length % 2) return null
  const trimmedKey = String(rawKey ?? '').trim()
  if (!trimmedKey) return null
  let keyBytes
  if (/^0x[0-9a-f]{2,}$/i.test(trimmedKey) && trimmedKey.length % 2 === 0) {
    keyBytes = Uint8Array.from(trimmedKey.slice(2).match(/../g), (pair) => parseInt(pair, 16))
  } else {
    keyBytes = new TextEncoder().encode(trimmedKey)
  }
  if (!keyBytes.length) return null
  const data = Uint8Array.from(clean.match(/../g), (pair) => parseInt(pair, 16))
  const out = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ keyBytes[i % keyBytes.length]
  return new TextDecoder().decode(out)
}

export function decodeJwt(token) {
  const parts = String(token ?? '').trim().split('.')
  if (parts.length < 2 || parts.length > 3) return null
  const headerRaw = fromBase64(parts[0])
  const payloadRaw = fromBase64(parts[1])
  if (!headerRaw || !payloadRaw) return null
  try {
    const header = JSON.parse(headerRaw)
    const payload = JSON.parse(payloadRaw)
    return JSON.stringify({ header, payload }, null, 2)
  } catch {
    return null
  }
}
