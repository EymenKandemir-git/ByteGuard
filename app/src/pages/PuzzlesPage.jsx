// /puzzles  the puzzle hub: questions from the question pool, served at your
// level like chess puzzles. Every topic has its own rating, plus one overall.
import { Flame, Puzzle, Shuffle, Timer, TrendingDown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router'
import { Part, usePartOn } from '../admin/Part.jsx'
import { rule } from '../admin/store.js'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { themeOf } from '../data/unitThemes.js'
import { TRACKS, visibleUnits } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

export default function PuzzlesPage() {
  const { t } = useI18n()
  const { puzzles = {} } = useProgress()
  const partOn = usePartOn()
  const start = rule('puzzleStart')
  const ratings = puzzles.ratings ?? {}
  const overall = ratings.all ?? start
  const log = puzzles.log ?? []

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Puzzle} title={t('nav.puzzles')} intro={t('puzzles.intro')} />

      <Part id="puzzles.rated">
        <Card className="overflow-hidden p-0">
          <div className="bg-linear-to-br from-brand to-sky-500 p-5 text-white">
            <p className="text-xs font-black uppercase tracking-widest opacity-90">{t('puzzles.yourRating')}</p>
            <p className="font-display text-5xl font-black tabular-nums">{overall}</p>
            <p className="mt-1 text-sm opacity-90">{t('puzzles.stats', { played: puzzles.played ?? 0, solved: puzzles.solved ?? 0, best: puzzles.bestRun ?? 0 })}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-5">
            <Link to="/puzzles/play/all" className={primaryButton}>
              <Shuffle className="h-4 w-4" aria-hidden="true" /> {t('puzzles.playMixed')}
            </Link>
            {log.length > 0 && (
              <ol className="flex flex-wrap gap-1" aria-label={t('puzzles.recent')}>
                {log.slice(0, 10).map((entry, i) => (
                  <li key={i} className={`flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-black tabular-nums ${entry.delta >= 0 ? 'bg-success/15 text-success-dark dark:text-success' : 'bg-alert/10 text-alert'}`}>
                    {entry.delta >= 0 ? <TrendingUp className="h-3 w-3" aria-hidden="true" /> : <TrendingDown className="h-3 w-3" aria-hidden="true" />}
                    {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Card>
      </Part>

      <Part id="puzzles.rush">
        <Card className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-br from-xp/15 to-alert/10 p-5">
          <div className="flex items-center gap-3">
            <Timer className="h-8 w-8 text-xp-dark dark:text-xp" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-black">{t('puzzles.rushTitle')}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t('puzzles.rushText', { minutes: Math.round(rule('rushSeconds') / 60) })}</p>
              {(puzzles.rushBest ?? 0) > 0 && <p className="text-sm font-bold text-xp-dark dark:text-xp">{t('puzzles.rushBest', { n: puzzles.rushBest })}</p>}
            </div>
          </div>
          <Link to="/puzzles/rush" className={secondaryButton}>
            <Flame className="h-4 w-4" aria-hidden="true" /> {t('puzzles.rushStart')}
          </Link>
        </Card>
      </Part>

      {partOn('puzzles.topics') &&
        TRACKS.map((track) => (
          <section key={track.id}>
            <h2 className="mb-3 font-display text-lg font-black">{t(`learn.tracks.${track.id}.title`)}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {visibleUnits(track).map((unit) => {
                const theme = themeOf(unit.id)
                const Icon = theme.icon
                const rating = ratings[unit.id]
                return (
                  <li key={unit.id}>
                    <Link to={`/puzzles/play/${unit.id}`} className="btn-3d flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3 hover:border-brand dark:border-slate-700 dark:bg-card-dark">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.solid} text-white`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{t(`learn.units.${unit.id}.title`)}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{rating ? t('puzzles.topicRating', { n: rating }) : t('puzzles.unrated')}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      <p className="pb-4 text-xs text-slate-500 dark:text-slate-400">{t('puzzles.howItWorks', { start })}</p>
    </div>
  )
}
