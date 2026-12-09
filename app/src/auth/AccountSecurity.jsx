// Settings > Account: change the password and make a new recovery code.
// Both ask for the current password, so someone using an unlocked computer
// cannot take over the account.
import { KeyRound, LifeBuoy } from 'lucide-react'
import { useState } from 'react'
import { primaryButton, secondaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { validatePasswordChange } from '../shared/validate.js'
import { useAuth } from './AuthProvider.jsx'
import { RecoveryCodePanel } from './RecoveryCode.jsx'

const inputClass =
  'mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2 outline-none focus:border-brand aria-[invalid=true]:border-alert'

// One password field with its error under it.
function PasswordField({ id, label, value, onChange, error, autoComplete }) {
  const { t } = useI18n()
  return (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <input
        id={id}
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        className={inputClass}
      />
      {error && (
        <span id={`${id}-err`} className="mt-1 block text-xs font-semibold text-alert">
          {t(`auth.errors.${error}`)}
        </span>
      )}
    </label>
  )
}

const formError = (error) => (error.status === 0 ? 'network' : error.status === 429 ? 'rateLimited' : 'server')

function ChangePassword() {
  const { t } = useI18n()
  const auth = useAuth()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const found = validatePasswordChange(form, auth.user.email)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await auth.changePassword(form)
      setDone(true)
      setOpen(false)
      setForm({ currentPassword: '', newPassword: '' })
    } catch (error) {
      setErrors(error.body?.fields ?? { form: formError(error) })
    } finally {
      setBusy(false)
    }
  }

  if (!open)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={secondaryButton} onClick={() => (setOpen(true), setDone(false))}>
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          {t('auth.changePassword')}
        </button>
        {done && (
          <p role="status" className="text-sm font-semibold text-brand-ink">
            {t('auth.passwordChanged')}
          </p>
        )}
      </div>
    )

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-xl border-[1.5px] border-line bg-surface p-4">
      <h3 className="font-bold">{t('auth.changePassword')}</h3>
      <PasswordField
        id="current-password"
        label={t('auth.currentPassword')}
        value={form.currentPassword}
        onChange={(v) => setForm((f) => ({ ...f, currentPassword: v }))}
        error={errors.currentPassword}
        autoComplete="current-password"
      />
      <PasswordField
        id="new-password"
        label={t('auth.newPassword')}
        value={form.newPassword}
        onChange={(v) => setForm((f) => ({ ...f, newPassword: v }))}
        error={errors.newPassword}
        autoComplete="new-password"
      />
      <p className="text-xs text-muted">{t('auth.passwordHint')} {t('auth.otherDevices')}</p>
      {errors.form && (
        <p role="alert" className="text-sm font-semibold text-alert">
          {t(`auth.errors.${errors.form}`)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} aria-busy={busy} className={primaryButton}>
          {t('auth.savePassword')}
        </button>
        <button type="button" className={secondaryButton} onClick={() => (setOpen(false), setErrors({}))}>
          {t('auth.cancel')}
        </button>
      </div>
    </form>
  )
}

function NewRecoveryCode() {
  const { t } = useI18n()
  const auth = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState(null)

  async function submit(event) {
    event.preventDefault()
    if (!password) return setError('password.required')
    setBusy(true)
    try {
      setCode(await auth.newRecoveryCode(password))
      setPassword('')
      setError(null)
    } catch (e) {
      setError(e.body?.fields?.password ?? formError(e))
    } finally {
      setBusy(false)
    }
  }

  if (code)
    return (
      <div className="rounded-xl border-[1.5px] border-line bg-surface p-4">
        <RecoveryCodePanel code={code} email={auth.user.email} onDone={() => (setCode(null), setOpen(false))} />
      </div>
    )

  const missing = !auth.user.hasRecovery
  if (!open)
    return (
      <div className="space-y-2">
        {missing && (
          <p role="status" className="rounded-xl border-[1.5px] border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
            {t('auth.recovery.missing')}
          </p>
        )}
        <button type="button" className={secondaryButton} onClick={() => setOpen(true)}>
          <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          {t(missing ? 'auth.recovery.create' : 'auth.recovery.renew')}
        </button>
      </div>
    )

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-xl border-[1.5px] border-line bg-surface p-4">
      <h3 className="font-bold">{t(missing ? 'auth.recovery.create' : 'auth.recovery.renew')}</h3>
      <p className="text-sm text-muted">{t('auth.recovery.renewText')}</p>
      <PasswordField
        id="recovery-password"
        label={t('auth.password')}
        value={password}
        onChange={setPassword}
        error={error?.startsWith('password') ? error : null}
        autoComplete="current-password"
      />
      {error && !error.startsWith('password') && (
        <p role="alert" className="text-sm font-semibold text-alert">
          {t(`auth.errors.${error}`)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} aria-busy={busy} className={primaryButton}>
          {t('auth.recovery.make')}
        </button>
        <button type="button" className={secondaryButton} onClick={() => (setOpen(false), setError(null))}>
          {t('auth.cancel')}
        </button>
      </div>
    </form>
  )
}

export default function AccountSecurity() {
  const auth = useAuth()
  if (!auth?.user || auth.offline) return null
  return (
    <div className="space-y-3 border-t-[1.5px] border-line pt-4">
      <ChangePassword />
      <NewRecoveryCode />
    </div>
  )
}
