// Recovery codes: the way back into an account when the password is forgotten.
// There is no e-mail on a local server, so at sign-up the learner gets one
// code to write down. It is stored like a password (only a scrypt hash) and
// works once: using it sets a new password and gives a new code.
import { randomInt } from 'node:crypto'
import { hashPassword, verifyPassword } from './password.js'

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O, 1/I/L: easy to copy by hand

export function newRecoveryCode() {
  let code = ''
  for (let i = 0; i < 16; i++) code += ALPHABET[randomInt(ALPHABET.length)]
  return code.match(/.{4}/g).join('-') // ABCD-EFGH-JKMN-PQRS
}

// Capitals, spaces and dashes don't matter when the code is typed back.
const normalise = (code) => String(code).toUpperCase().replace(/[^A-Z0-9]/g, '')

export const hashRecoveryCode = (code) => hashPassword(normalise(code))
export const verifyRecoveryCode = (code, hash) => verifyPassword(normalise(code), hash)
