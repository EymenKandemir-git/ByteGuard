// /login, /signup, /forgot and /reset: one form, several modes.
// "Forgot password?" sends a link by e-mail when the server has an e-mail
// account set up (server/.env). The link opens /reset to choose a new
// password. The recovery code saved at sign-up always works too (and is the
// only way when the server cannot send e-mails).
// The rules are checked here first (shared/validate.js, the same file the
// server uses), so most mistakes are shown before anything is sent.
import { MailCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { api } from '../auth/api.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import Mascot from '../components/Mascot.jsx'
import { primaryButton } from '../components/ui.jsx'
import { API_ENABLED, APP_NAME } from '../config.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { validateForgot, validateLogin, validateNewPassword, validateReset, validateSignup } from '../shared/validate.js'

const MODES = {
  login: { validate: validateLogin, fields: [['email', 'email', 'email'], ['password', 'password', 'current-password']] },
  signup: {
    validate: validateSignup,
    fields: [['displayName', 'text', 'nickname'], ['email', 'email', 'email'], ['password', 'password', 'new-password']],
  },
  // With a recovery code
  forgot: {
    validate: validateReset,
    fields: [['email', 'email', 'email'], ['recoveryCode', 'text', 'off'], ['newPassword', 'password', 'new-password']],
  },
  // With an e-mailed link: step 1 (the address) and step 2 (the page the link opens)
  forgotEmail: { validate: validateForgot, fields: [['email', 'email', 'email']] },
  reset: { validate: validateNewPassword, fields: [['newPassword', 'password', 'new-password']] },
}

export default function AuthPage({ mode }) {
  const { t, language } = useI18n()
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/learn'
  const [form, setForm] = useState({ email: '', password: '', displayName: '', recoveryCode: '', newPassword: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const formRef = useRef(null)
  const [params] = useSearchParams()
  // Can the server send e-mails? (asked once on the "forgot" page)
  const [emailReset, setEmailReset] = useState(null)
  const [useCode, setUseCode] = useState(false)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (mode !== 'forgot' || !API_ENABLED) return
    api('/auth/options')
      .then((o) => setEmailReset(Boolean(o?.emailReset)))
      .catch(() => setEmailReset(false))
  }, [mode])

  // A logged-in learner is sent on (but may still use a reset link from an e-mail).
  if (!API_ENABLED || (auth.status === 'authenticated' && mode !== 'reset')) return <Navigate to={from} replace />

  const view = mode === 'forgot' && emailReset && !useCode ? 'forgotEmail' : mode
  const signup = view === 'signup'
  const forgot = view === 'forgot'
  const { validate, fields } = MODES[view]
  const hinted = signup ? 'password' : forgot || view === 'reset' ? 'newPassword' : null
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
      if (view === 'forgotEmail') {
        await api('/auth/forgot', { method: 'POST', body: { email: form.email, language } })
        setSent(true)
        return
      }
      if (view === 'reset') await auth.resetWithLink({ token: params.get('token') ?? '', newPassword: form.newPassword })
      else await (signup ? auth.signup(form) : forgot ? auth.recover(form) : auth.login(form))
      navigate(view === 'reset' ? '/learn' : from, { replace: true })
    } catch (error) {
      const fields = error.body?.fields
      if (fields) {
        setErrors(fields)
        requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      } else if (error.status === 503) {
        setEmailReset(false) // the server cannot send e-mails after all: use the code form
      } else {
        const code = error.body?.error
        setErrors({
          form:
            error.status === 0
              ? 'network'
              : error.status === 429
                ? 'rateLimited'
                : code === 'invalid_link'
                  ? 'invalidLink'
                  : code === 'mail_failed'
                    ? 'mailFailed'
                    : error.status === 401
                      ? forgot
                        ? 'invalidRecovery'
                        : 'invalid'
                      : 'server',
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
        className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2.5 outline-none focus:border-brand aria-[invalid=true]:border-alert"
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

  // After sending the e-mail
  if (sent)
    return (
      <main className="grid min-h-screen place-items-center px-4 py-10">
        <div className="w-full max-w-sm space-y-4 rounded-2xl border-[1.5px] border-line bg-card p-6 text-center" role="status">
          <MailCheck className="mx-auto h-10 w-10 text-brand-ink" aria-hidden="true" />
          <h1 className="text-xl font-extrabold">{t('auth.sentTitle')}</h1>
          <p className="text-sm text-muted">{t('auth.sentText', { email: form.email.trim() })}</p>
          <Link to="/login" className="inline-block font-bold text-brand-ink underline">
            {t('auth.backToLogin')}
          </Link>
        </div>
      </main>
    )

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <form
        ref={formRef}
        onSubmit={submit}
        noValidate
        className="w-full max-w-sm space-y-4 rounded-2xl border-[1.5px] border-line bg-card p-6"
      >
        <div className="flex items-center gap-3">
          <Mascot className="h-14 w-14 shrink-0" mood={errors.form ? 'worried' : 'happy'} />
          <div>
            <p className="font-display text-sm font-extrabold text-brand-ink">{APP_NAME}</p>
            <h1 className="font-display text-2xl font-extrabold">{t(`auth.${view}Title`)}</h1>
          </div>
        </div>
        <p className="text-sm text-muted">{t(`auth.${view}Intro`)}</p>
        {fields.map(([key, type, autoComplete]) => <div key={key}>{field(key, type, autoComplete)}</div>)}
        {mode === 'forgot' && emailReset && (
          <p className="-mt-2 text-right text-sm">
            <button type="button" onClick={() => (setUseCode(!useCode), setErrors({}))} className="font-semibold text-brand-ink underline">
              {t(useCode ? 'auth.useEmail' : 'auth.useCode')}
            </button>
          </p>
        )}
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
        <button type="submit" disabled={busy || (mode === 'forgot' && emailReset === null)} aria-busy={busy} className={`${primaryButton} w-full`}>
          {t(`auth.${view}Cta`)}
        </button>
        <p className="text-center text-sm">
          <Link to={mode === 'login' ? '/signup' : '/login'} state={location.state} className="font-bold text-brand-ink underline">
            {t(mode === 'login' ? 'auth.noAccount' : mode === 'signup' ? 'auth.haveAccount' : 'auth.backToLogin')}
          </Link>
        </p>
      </form>
    </main>
  )
}
