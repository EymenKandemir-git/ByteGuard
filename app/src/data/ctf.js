// Mini-CTF (Capture the Flag) challenges, blueprint feature #23.
// Every challenge hides a flag that looks like BG{...}. The learner finds it
// and types it in. All data is invented and harmless.
//
// The flags themselves are NOT in this file: only their SHA-256 hash
// (of the flag in lowercase). The page hashes what the learner types and
// compares - the same trick websites should use for passwords (with salt).
// English here; other languages in data/translations/<language>.js (see localized.js).

import { CTF_POINTS } from '../shared/course.js'

export const CTF = [
  {
    id: 'base64',
    category: 'crypto',
    points: CTF_POINTS.base64,
    title: 'The "encrypted" note',
    story: 'A developer says this note is encrypted, so it is safe to post in a public chat. Is it really?',
    artifact: { kind: 'text', label: 'note.txt', text: 'Qkd7YmFzZTY0X2lzX25vdF9lbmNyeXB0aW9ufQ==' },
    hint: 'Text that ends with "==" is very often Base64. Paste it into the toolbox and press "Base64 → text".',
    lesson: 'Base64 is an encoding, not encryption: anyone can turn it back without a key.',
    flagHash: '969832e31ad42271dc3db3264e62574a3a7898ca0884922329d45418a5e788f2',
  },
  {
    id: 'caesar',
    category: 'crypto',
    points: CTF_POINTS.caesar,
    title: 'Julius\'s postcard',
    story: 'A postcard arrived with a "secret" message. Every letter was moved a few places in the alphabet.',
    artifact: { kind: 'text', label: 'postcard.txt', text: 'EJ{fdhvdu_lv_hdvb_wr_euhdn}' },
    hint: 'Flags start with BG. Which shift turns E into B? Try the Caesar shift in the toolbox.',
    lesson: 'A Caesar cipher has only 25 possible keys, so a computer (or you) can try them all in seconds.',
    flagHash: '681f58a12243b77c3506d05a588b0b23ec6220c62a825df51d094d53486dbbab',
  },
  {
    id: 'source',
    category: 'web',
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
    lesson: 'Everything sent to the browser can be read by anyone, including HTML comments. Never put secrets in front-end code.',
    flagHash: 'd17c8f2e2243756feab7e4b27fecf6896f027970a5304b9ac6e8997bf8730c7b',
  },
  {
    id: 'metadata',
    category: 'forensics',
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
    lesson: 'Photos can contain the exact GPS position and time. Many apps strip it, but check before you share.',
    flagHash: '90acdbe8b0b6f6740aed7eeae554555c76ef25afd095b483dad5ade919beff0c',
  },
  {
    id: 'osint',
    category: 'osint',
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
        'Can\'t believe it\'s Monday again...',
      ],
    },
    hint: 'Read the posts carefully: one of them says "first pet".',
    lesson: 'Security questions are weak when the answers are online. Use a made-up answer stored in your password manager.',
    flagHash: '3797d9e2c63b032c873b5ef02d1fcc8ec4cc49fe5af0bbbda812942a95282ccf',
  },
  {
    id: 'hash',
    category: 'crypto',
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
    lesson: 'Unsalted fast hashes of common passwords are cracked instantly with word lists. Sites must use salted, slow hashes (bcrypt, Argon2), and you should use long unique passwords.',
    flagHash: 'ae24bbb57e915e53e3253654dbd762b37ea01b6d749f6c5edbb312ba7ca68c08',
  },
]

// SHA-256 of a text, as hex (uses the browser's built-in crypto).
export async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Toolbox helpers. Each returns the result text, or null if the input is not valid.
export function fromBase64(text) {
  try {
    const binary = atob(text.trim())
    return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}
export function fromHex(text) {
  const clean = text.replace(/[^0-9a-f]/gi, '')
  if (!clean || clean.length % 2) return null
  return new TextDecoder().decode(Uint8Array.from(clean.match(/../g), (pair) => parseInt(pair, 16)))
}
export function caesar(text, shift) {
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + shift + 26 * 2) % 26) + base)
  })
}
