// Pieces shared by the ghost duels (DuelsPage) and the live duels (LivePage).
import { Check, Ghost, Mail, MessageSquare, X } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { DUEL_SIZE } from '../shared/duel.js'
import { Card, ProgressBar } from './ui.jsx'

export const seconds = (ms) => (ms / 1000).toFixed(1)

// The message to judge.
export function MessageCard({ message, index }) {
  const { t } = useI18n()
  const Icon = message.kind === 'sms' ? MessageSquare : Mail
  return (
    <article key={index} className="animate-pop overflow-hidden rounded-2xl border-[1.5px] border-line-strong bg-card">
      <div className="bg-alert px-3 py-1 font-mono text-xs font-extrabold text-white">{t('exercise.simulation')}</div>
      <div className="p-5">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Icon className="h-4 w-4" aria-hidden="true" /> {message.from}
        </p>
        <p className="mt-3 text-lg leading-relaxed">{message.text}</p>
      </div>
    </article>
  )
}

// The two big answer buttons.
export function AnswerButtons({ onAnswer }) {
  const { t } = useI18n()
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={() => onAnswer(true)} className="rounded-2xl bg-alert px-4 py-4 text-lg font-extrabold text-white transition hover:opacity-90 active:scale-[0.985]">
        {t('phishGame.phish')}
      </button>
      <button type="button" onClick={() => onAnswer(false)} className="rounded-2xl bg-success-dark px-4 py-4 text-lg font-extrabold text-white transition hover:opacity-90 active:scale-[0.985]">
        {t('phishGame.legit')}
      </button>
    </div>
  )
}

// Two progress bars: you and the other player.
export function RaceBars({ mine, theirs, opponentName }) {
  const { t } = useI18n()
  return (
    <Card className="space-y-3 p-4">
      <div>
        <div className="mb-1 flex justify-between text-xs font-bold">
          <span>{t('duels.you')}</span>
          <span className="font-mono text-muted">
            {mine}/{DUEL_SIZE}
          </span>
        </div>
        <ProgressBar percent={(mine / DUEL_SIZE) * 100} label={t('duels.you')} />
      </div>
      <div>
        <div className="mb-1 flex justify-between text-xs font-bold">
          <span className="flex items-center gap-1">
            <Ghost className="h-3.5 w-3.5" aria-hidden="true" /> {opponentName}
          </span>
          <span className="font-mono text-muted">
            {theirs}/{DUEL_SIZE}
          </span>
        </div>
        <ProgressBar percent={(theirs / DUEL_SIZE) * 100} colorClass="bg-muted" label={opponentName} />
      </div>
    </Card>
  )
}

// Your score next to the other player's.
export function ScoreBoxes({ me, them, opponentName }) {
  const { t } = useI18n()
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
      <div className="rounded-xl border-[1.5px] border-brand-border bg-brand-soft p-3 text-brand-ink">
        <p className="font-bold">{t('duels.you')}</p>
        <p className="font-mono text-base font-extrabold sm:text-lg">
          {me.score}/{DUEL_SIZE} · {seconds(me.totalMs)}s
        </p>
      </div>
      <div className="rounded-xl border-[1.5px] border-line-strong p-3">
        <p className="font-bold">{opponentName}</p>
        <p className="font-mono text-base font-extrabold sm:text-lg">
          {them.score}/{DUEL_SIZE} · {seconds(them.totalMs)}s
        </p>
      </div>
    </div>
  )
}

// What each message was, and whether you got it right (marks: true/false per message answered).
export function DuelReview({ deck, messages, marks }) {
  const { t } = useI18n()
  return (
    <Card className="p-5">
      <h2 className="text-lg font-extrabold">{t('duels.review')}</h2>
      <ul className="mt-3 space-y-3">
        {deck.map((index, i) => {
          const message = messages[index]
          const right = marks[i]
          return (
            <li key={index} className="flex gap-3 text-sm">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${right === undefined ? 'bg-muted' : right ? 'bg-success-dark' : 'bg-alert'}`}
              >
                {right ? <Check className="h-3.5 w-3.5" aria-label={t('lesson.correct')} /> : <X className="h-3.5 w-3.5" aria-label={t(right === undefined ? 'live.notAnswered' : 'lesson.incorrect')} />}
              </span>
              <div className="min-w-0">
                <p className="font-bold">
                  {message.from} — {t(message.phish ? 'phishGame.wasPhish' : 'phishGame.wasLegit')}
                </p>
                <p className="text-muted">{message.why}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
