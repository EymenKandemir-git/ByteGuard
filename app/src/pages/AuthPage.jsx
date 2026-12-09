// /login, /signup and /forgot: one form, three modes.
// "Forgot" uses the recovery code the learner saved when signing up (the
// server cannot send e-mails), then logs in and shows a NEW code.
// The rules are checked here first (shared/validate.js, the same file the
// server uses), so most mistakes are shown before anything is sent.
import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthProvider.jsx'
import Mascot from '../components/Mascot.jsx'
import { primaryButton } from '../components/ui.jsx'
import { API_ENABLED, APP_NAME } from '../config.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { validateLogin, validateReset, validateSignup } from '../shared/validate.js'

const MODES = {
  login: { validate: validateLogin, fields: [['email', 'email', 'email'], ['password', 'password', 'current-password']] },
  signup: {
    validate: validateSignup,
    fields: [['displayName', 'text', 'nickname'], ['email', 'email', 'email'], ['password', 'password', 'new-password']],
  },
  forgot: {
    validate: validateReset,
    fields: [['email', 'email', 'email'], ['recoveryCode', 'text', 'off'], ['newPassword', 'password', 'new-password']],
  },
}

export default function AuthPage({ mode }) {
  const signup = mode === 'signup'
  const forgot = mode === 'forgot'
  const { t } = useI18n()
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/learn'
  const [form, setForm] = useState({ email: '', password: '', displayName: '', recoveryCode: '', newPassword: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const formRef = useRef(null)

  if (!API_ENABLED || auth.status === 'authenticated') return <Navigate to={from} replace />

  const { validate, fields } = MODES[mode]
  const hinted = signup ? 'password' : forgot ? 'newPassword' : null
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }))
  // After leaving a field, its error is updated (others are left alone).
  const check = (key) => () => {
    if (!form[key]) return
    const found = validate(form)
    setErrors((e) => {
      const next = { ...e, form: undefined }
      if (found[key]) next[key] = found[key]
      else delete next[key]
      return next
    })
  }

  async function submit(event) {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      // Wait for the error messages to appear, then move to the first wrong field.
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    setBusy(true)
    try {
      await (signup ? auth.signup(form) : forgot ? auth.recover(form) : auth.login(form))
      navigate(from, { replace: true })
    } catch (error) {
      const fields = error.body?.fields
      if (fields) {
        setErrors(fields)
        requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      } else {
        setErrors({
          form: error.status === 0 ? 'network' : error.status === 429 ? 'rateLimited' : error.status === 401 ? (forgot ? 'invalidRecovery' : 'invalid') : 'server',
        })
      }
    } finally {
      setBusy(false)
    }
  }

  const field = (key, type, autoComplete) => (
    <label className="block">
      <span className="text-sm font-bold">{t(`auth.${key}`)}</span>
      <input
        type={type}
        name={key}
        value={form[key]}
        onChange={set(key)}
        onBlur={check(key)}
        autoComplete={autoComplete}
        required
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${key}-err` : key === hinted ? 'password-hint' : undefined}
        className="mt-1 w-full rounded-xl border-[1.5px] border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-brand aria-[invalid=true]:border-alert dark:border-line dark:bg-midnight"
      />
      {errors[key] ? (
        <span id={`${key}-err`} className="mt-1 block text-xs font-semibold text-alert">
          {t(`auth.errors.${errors[key]}`)}
        </span>
      ) : (
        key === hinted && (
          <span id="password-hint" className="mt-1 block text-xs text-muted">
            {t('auth.passwordHint')}
          </span>
        )
      )}
    </label>
  )

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <form
        ref={formRef}
        onSubmit={submit}
        noValidate
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-line dark:bg-card-dark"
      >
        <div className="flex items-center gap-3">
          <Mascot className="h-14 w-14 shrink-0" mood={errors.form ? 'worried' : 'happy'} />
          <div>
            <p className="font-display text-sm font-extrabold text-brand-ink">{APP_NAME}</p>
            <h1 className="font-display text-2xl font-extrabold">{t(`auth.${mode}Title`)}</h1>
          </div>
        </div>
        <p className="text-sm text-muted">{t(`auth.${mode}Intro`)}</p>
        {fields.map(([key, type, autoComplete]) => <div key={key}>{field(key, type, autoComplete)}</div>)}
        {mode === 'login' && (
          <p className="-mt-2 text-right text-sm">
            <Link to="/forgot" state={location.state} className="font-semibold text-brand-ink underline">
              {t('auth.forgotLink')}
            </Link>
          </p>
        )}
        <div aria-live="assertive">
          {errors.form && (
            <p role="alert" className="rounded-xl bg-alert/10 px-3 py-2 text-sm font-semibold text-alert">
              {t(`auth.errors.${errors.form}`)}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} aria-busy={busy} className={`${primaryButton} w-full`}>
          {t(`auth.${mode}Cta`)}
        </button>
        <p className="text-center text-sm">
          <Link to={mode === 'login' ? '/signup' : '/login'} state={location.state} className="font-bold text-brand-ink underline">
            {t(mode === 'login' ? 'auth.noAccount' : forgot ? 'auth.backToLogin' : 'auth.haveAccount')}
          </Link>
        </p>
      </form>
    </main>
  )
}
