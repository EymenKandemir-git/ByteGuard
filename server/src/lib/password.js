// Turns a password into a "hash" that cannot be turned back, and checks a
// password against a stored hash. scrypt is built into Node.js and is on the
// OWASP list of recommended password hashes. It is made slow on purpose
// (about 0.1 s), so guessing millions of passwords takes far too long.
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const N = 2 ** 15
const R = 8
const P = 1
const KEYLEN = 64
const maxmem = (n, r) => 128 * n * r * 2

// Stored as "scrypt$N$r$p$salt$hash", so the settings can change later
// without breaking older accounts.
export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await scrypt(password.normalize('NFKC'), salt, KEYLEN, { N, r: R, p: P, maxmem: maxmem(N, R) })
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(password, stored) {
  const [alg, n, r, p, salt, hash] = String(stored).split('$')
  if (alg !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  const key = await scrypt(password.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: maxmem(Number(n), Number(r)),
  })
  // Compares in constant time, so the answer time gives nothing away.
  return timingSafeEqual(key, expected)
}
