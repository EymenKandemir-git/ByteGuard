// The rules for the sign-up and log-in forms. The same file is used by the
// website (to show errors right away) and by the server (to really check),
// so the two can never disagree. It returns short error codes; the website
// turns them into translated text with t('auth.errors.' + code).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateSignup({ email = '', password = '', displayName = '' } = {}) {
  const errors = {}
  const mail = email.trim()
  if (!EMAIL.test(mail) || mail.length > 254) errors.email = 'email.invalid'
  const name = displayName.trim()
  if (name.length < 2 || name.length > 30) errors.displayName = 'name.length'
  const local = mail.split('@')[0].toLowerCase()
  if (password.length < 10) errors.password = 'password.short'
  else if (password.length > 128) errors.password = 'password.long'
  else if (local.length > 3 && password.toLowerCase().includes(local)) errors.password = 'password.containsEmail'
  return errors
}

export function validateLogin({ email = '', password = '' } = {}) {
  const errors = {}
  if (!EMAIL.test(email.trim())) errors.email = 'email.invalid'
  if (!password) errors.password = 'password.required'
  return errors
}
