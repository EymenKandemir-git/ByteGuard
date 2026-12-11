// Small cards from other sections, at the bottom of the left column:
// word of the day (Glossary), this week's threat, today's crisis, the puzzle
// rating and the review cards waiting. Each one links to its page. On wide
// screens this group stays in view while the page scrolls, so the column
// never ends in an empty space. Pages an admin switched off are left out.
// This file is loaded after the page appears (see SidePanel.jsx), so the
// glossary and crisis texts don't make the first download bigger.
import { BookOpen, Puzzle, Radar, RefreshCw, Siren } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { isPageOn, rule, useAdmin } from '../../admin/store.js'
import { infoCards } from '../../content/index.js'
import { useGlossary } from '../../data/localized.js'
import { THREATS } from '../../data/units.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { dayKey, useProgress } from '../../progress.jsx'

const card = 'block rounded-2xl border-[1.5px] border-line bg-card px-4 py-3 hover:border-brand-border'
// The number of the day, so everyone sees the same word on the same day.
const dayNumber = (day) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000)

function Extra({ to, icon: Icon, title, children }) {
  return (
    <Link to={to} className={card}>
      <h2 className="mb-1 flex items-center gap-2 text-sm font-extrabold">
        <Icon className="h-4 w-4 shrink-0 text-brand-ink" aria-hidden="true" />
        {title}
      </h2>
      <div className="text-[13px] leading-snug">{children}</div>
    </Link>
  )
}

// Today's crisis title (the stories are a big file, so they load separately).
function useCrisisTitle(day, language) {
  const [title, setTitle] = useState(null)
  useEffect(() => {
    let current = true
    import('../../shared/crisis.js').then(({ crisisFor, pick }) => current && setTitle(pick(crisisFor(day).title, language)))
    return () => {
      current = false
    }
  }, [day, language])
  return title
}

export default function SideExtras() {
  const { t, language } = useI18n()
  const progress = useProgress()
  const config = useAdmin()
  const glossary = useGlossary()
  const today = dayKey()
  const crisisTitle = useCrisisTitle(today, language)

  const word = glossary.length ? glossary[dayNumber(today) % glossary.length] : null
  const threat = THREATS[0]
  const threatTitle = infoCards(language, 'threat', threat.id)[0]?.title
  const threatDone = progress.completed.includes(`threat/${threat.id}`)
  const playedCrisis = progress.crisisDay === today
  const rating = progress.puzzles?.ratings?.all ?? rule('puzzleStart')
  const reviews = progress.dueReviews ?? 0

  return (
    <div className="flex flex-col gap-3">
      {word && isPageOn('glossary', config) && (
        <Extra to="/glossary" icon={BookOpen} title={t('rail.wordTitle')}>
          <p className="font-bold text-brand-ink">{word.term}</p>
          <p className="mt-1 text-muted">{word.text}</p>
        </Extra>
      )}
      {threatTitle && isPageOn('threat', config) && (
        <Extra to="/threat" icon={Radar} title={t('nav.threat')}>
          <p className="font-semibold">{threatTitle}</p>
          <p className="mt-1 text-xs font-bold text-muted">{threatDone ? t('rail.threatDone') : t('rail.threatTodo')}</p>
        </Extra>
      )}
      {crisisTitle && isPageOn('crisis', config) && (
        <Extra to="/crisis" icon={Siren} title={t('nav.crisis')}>
          <p className="font-semibold">{crisisTitle}</p>
          <p className="mt-1 text-xs font-bold text-muted">
            {playedCrisis ? t('rail.crisisDone', { score: progress.crisisScore }) : t('rail.crisisTodo')}
          </p>
        </Extra>
      )}
      {isPageOn('puzzles', config) && (
        <Extra to="/puzzles" icon={Puzzle} title={t('nav.puzzles')}>
          <p>
            {t('rail.puzzleRating')}: <span className="font-mono font-bold text-brand-ink">{rating}</span>
          </p>
          <p className="mt-1 text-xs font-bold text-muted">{t('rail.puzzlePlay')}</p>
        </Extra>
      )}
      {isPageOn('practice', config) && (
        <Extra to="/practice" icon={RefreshCw} title={t('nav.practice')}>
          <p className="font-semibold">{reviews > 0 ? t('rail.reviews', { n: reviews }) : t('rail.reviewsNone')}</p>
        </Extra>
      )}
    </div>
  )
}
