// Shows a recovery code once, with copy / download buttons and an
// "I saved it" confirmation. The code is the only way back into an account
// when the password is forgotten (there is no e-mail sending), so the learner
// must not be able to skip this by accident.
import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { primaryButton, secondaryButton } from '../components/ui.jsx'
import { APP_NAME } from '../config.js'
import { PENDING_RECOVERY_KEY, useAuth } from './AuthProvider.jsx'

export function RecoveryCodePanel({ code, email, onDone }) {
  const { t } = useI18n()
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = () =>
    navigator.clipboard?.writeText(code).then(
      () => setCopied(true),
      () => {},
    )
  const download = () => {
    const text = `${APP_NAME} – ${t('auth.recovery.fileTitle')}\n${email ?? ''}\n\n${code}\n\n${t('auth.recovery.fileHelp')}\n`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    link.download = `${APP_NAME}-recovery-code.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold">{t('auth.recovery.title')}</h2>
      <p className="text-sm text-muted">{t('auth.recovery.text')}</p>
      <p
        className="select-all rounded-xl border-[1.5px] border-dashed border-brand-border bg-brand-soft px-3 py-4 text-center font-mono text-lg font-bold tracking-wider text-brand-ink"
        aria-label={t('auth.recovery.title')}
      >
        {code}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={`${secondaryButton} flex-1`}>
          {copied ? t('auth.recovery.copied') : t('auth.recovery.copy')}
        </button>
        <button type="button" onClick={download} className={`${secondaryButton} flex-1`}>
          {t('auth.recovery.download')}
        </button>
      </div>
      <label className="flex items-start gap-2 text-sm font-semibold">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
        {t('auth.recovery.confirm')}
      </label>
      <button type="button" disabled={!saved} onClick={onDone} className={`${primaryButton} w-full`}>
        {t('auth.recovery.continue')}
      </button>
    </div>
  )
}

// Placed once around the whole app: when a new code is waiting (just after
// signing up or resetting the password) it covers the page until it is saved.
export function PendingRecoveryCode() {
  const email = useAuth()?.user?.email
  const [code, setCode] = useState(() => sessionStorage.getItem(PENDING_RECOVERY_KEY))
  useEffect(() => {
    const check = () => setCode(sessionStorage.getItem(PENDING_RECOVERY_KEY))
    window.addEventListener('bg-recovery', check)
    return () => window.removeEventListener('bg-recovery', check)
  }, [])
  if (!code) return null
  const done = () => {
    sessionStorage.removeItem(PENDING_RECOVERY_KEY)
    setCode(null)
  }
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border-[1.5px] border-line bg-card p-6 shadow-xl">
        <RecoveryCodePanel code={code} email={email} onDone={done} />
      </div>
    </div>
  )
}
