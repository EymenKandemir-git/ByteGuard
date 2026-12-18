// The rules for the account forms (sign up, log in, reset and change the
// password). The same file is used by the website (to show errors right away)
// and by the server (to really check), so the two can never disagree. It
// returns short error codes; the website turns them into translated text with
// t('auth.errors.' + code).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// A recovery code: 16 letters/digits, dashes and spaces optional.
const RECOVERY = /^[A-Za-z0-9]{16}$/

// What is wrong with a new password, or undefined if it is fine.
export function passwordProblem(password = '', email = '') {
  const local = email.trim().split('@')[0].toLowerCase()
  if (password.length < 10) return 'password.short'
  if (password.length > 128) return 'password.long'
  if (local.length > 3 && password.toLowerCase().includes(local)) return 'password.containsEmail'
  return undefined
}

export function validateSignup({ email = '', password = '', displayName = '' } = {}) {
  const errors = {}
  const mail = email.trim()
  if (!EMAIL.test(mail) || mail.length > 254) errors.email = 'email.invalid'
  const name = displayName.trim()
  if (name.length < 2 || name.length > 30) errors.displayName = 'name.length'
  const problem = passwordProblem(password, mail)
  if (problem) errors.password = problem
  return errors
}

export function validateLogin({ email = '', password = '' } = {}) {
  const errors = {}
  const mail = email.trim()
  if (!EMAIL.test(mail) || mail.length > 254) errors.email = 'email.invalid'
  if (!password) errors.password = 'password.required'
  else if (password.length > 128) errors.password = 'password.long'
  return errors
}

// "Forgot password": e-mail + recovery code + a new password.
export function validateReset({ email = '', recoveryCode = '', newPassword = '' } = {}) {
  const errors = {}
  const mail = email.trim()
  if (!EMAIL.test(mail) || mail.length > 254) errors.email = 'email.invalid'
  if (!RECOVERY.test(recoveryCode.replace(/[\s-]/g, ''))) errors.recoveryCode = 'recovery.invalid'
  const problem = passwordProblem(newPassword, mail)
  if (problem) errors.newPassword = problem
  return errors
}

// Settings > Account: change the password (the old one is needed).
export function validatePasswordChange({ currentPassword = '', newPassword = '' } = {}, email = '') {
  const errors = {}
  if (!currentPassword) errors.currentPassword = 'password.required'
  else if (currentPassword.length > 128) errors.currentPassword = 'password.long'
  const problem = passwordProblem(newPassword, email)
  if (problem) errors.newPassword = problem
  else if (newPassword === currentPassword) errors.newPassword = 'password.same'
  return errors
}

// "Forgot password" by e-mail, step 1: just the address.
export function validateForgot({ email = '' } = {}) {
  const mail = email.trim()
  return EMAIL.test(mail) && mail.length <= 254 ? {} : { email: 'email.invalid' }
}

// Step 2, on the page the e-mailed link opens: the new password.
export function validateNewPassword({ newPassword = '' } = {}) {
  const problem = passwordProblem(newPassword)
  return problem ? { newPassword: problem } : {}
}
