// /certificate/:trackId  a printable certificate for a finished track.
// It has a certificate ID made from the name, track and date. There is no
// server, so it can't be checked online yet; the page says so honestly.
import { ArrowLeft, Printer } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { primaryButton } from '../components/ui.jsx'
import { APP_NAME } from '../config.js'
import { TRACKS, isUnitComplete } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { dayKey, useProgress } from '../progress.jsx'

// A short code made from the text (not a security feature, just an ID).
function certificateId(text) {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `BG-${hash.toString(36).toUpperCase().padStart(7, '0')}`
}

export default function CertificatePage() {
  const { trackId } = useParams()
  const { t, language, formatDate } = useI18n()
  const progress = useProgress()
  const track = TRACKS.find((item) => item.id === trackId)
  const earned = Boolean(track && track.units.every((unit) => isUnitComplete(unit, progress.completed)))
  const today = dayKey()
  const savedDate = progress.certDates?.[trackId]
  const date = savedDate ?? today
  useEffect(() => {
    if (earned && !savedDate) {
      progress.update({ certDates: { ...(progress.certDates ?? {}), [trackId]: today } })
    }
  }, [earned, savedDate, trackId, today]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!track) return <Navigate to="/profile" replace />
  const name = progress.name.trim()
  // A refresher is due when the last one is more than a year old (or never done).
  const last = progress.refreshers?.[trackId]
  const refresherDue = !last || (new Date(`${today}T12:00:00`) - new Date(`${last}T12:00:00`)) / 86400000 > 365

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-dark hover:underline print:hidden dark:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('nav.profile')}
      </Link>

      {!earned ? (
        <p className="rounded-xl bg-xp/15 px-4 py-3 font-semibold text-xp-dark dark:text-xp">{t('certificate.notYet')}</p>
      ) : (
        <>
          <label className="block print:hidden">
            <span className="text-sm font-bold">{t('certificate.nameLabel')}</span>
            <input
              value={progress.name}
              onChange={(e) => progress.update({ name: e.target.value })}
              maxLength={60}
              className="mt-1 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 py-2 dark:border-line-strong dark:bg-card-dark"
            />
          </label>

          {/* The certificate itself (this part is what gets printed) */}
          <section className="rounded-2xl border-8 border-double border-brand bg-white p-8 text-center text-slate-900 shadow-lg sm:p-12">
            <Mascot className="mx-auto h-20 w-20" mood="proud" />
            <p className="mt-3 font-display text-sm font-extrabold uppercase tracking-[0.3em] text-brand-dark">{APP_NAME} Academy</p>
            <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">{t('certificate.title')}</h1>
            <p className="mt-6 text-slate-600">{t('certificate.awardedTo')}</p>
            <p className="mt-2 border-b-[1.5px] border-slate-300 pb-2 font-display text-3xl font-extrabold">{name || '—'}</p>
            <p className="mt-6 text-slate-600">{t('certificate.forCompleting')}</p>
            <p className="mt-2 font-display text-2xl font-extrabold text-brand-dark">{t(`learn.tracks.${track.id}.title`)}</p>
            <p className="mt-2 text-sm text-slate-600">{t(`learn.tracks.${track.id}.outcome`)}</p>
            <div className="mt-8 flex flex-wrap justify-between gap-4 text-left text-xs text-slate-500">
              <span>
                {t('certificate.date')}: {new Date(`${date}T12:00:00`).toLocaleDateString(language)}
              </span>
              <span>
                {t('certificate.id')}: {certificateId(`${name}|${track.id}|${date}`)}
              </span>
            </div>
            <p className="mt-4 text-[11px] text-slate-400">{t('certificate.note')}</p>
          </section>

          <button type="button" onClick={() => window.print()} className={`${primaryButton} print:hidden`} disabled={!name}>
            <Printer className="h-4 w-4" aria-hidden="true" /> {t('certificate.print')}
          </button>
          {/* Curriculum §10: an optional yearly refresher keeps the certificate current */}
          <div className="mt-2 rounded-2xl border-[1.5px] border-dashed border-slate-300 p-4 text-sm print:hidden dark:border-line-strong">
            <p className="font-bold">{t('refresher.title')}</p>
            <p className="mt-1 text-muted">
              {progress.refreshers?.[trackId] ? t('refresher.last', { date: formatDate(progress.refreshers[trackId]) }) : t('refresher.never')} {refresherDue ? t('refresher.due') : ''}
            </p>
            <Link to={`/refresher/${trackId}`} className="mt-2 inline-block font-bold text-brand-dark underline dark:text-brand">{t('refresher.start')}</Link>
          </div>
        </>
      )}
    </div>
  )
}
