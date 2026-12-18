// Gives an account the admin role (or takes it away).
//   npm run make-admin -- someone@example.com
//   npm run make-admin -- someone@example.com --remove
// (The first account made on a new server is an admin automatically.)
import { db, migrate } from '../src/db.js'

migrate()
const [email, flag] = process.argv.slice(2)
if (!email || (flag !== undefined && flag !== '--remove')) {
  console.log('Usage: npm run make-admin -- <e-mail> [--remove]')
  process.exit(1)
}
const role = flag === '--remove' ? 'learner' : 'admin'
const result = db.prepare('UPDATE users SET role = ? WHERE email = ?').run(role, email.trim().toLowerCase())
console.log(result.changes ? `${email} is now: ${role}` : `No account with the e-mail ${email}`)
process.exit(result.changes ? 0 : 1)
