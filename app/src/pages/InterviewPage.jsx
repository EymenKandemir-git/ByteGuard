// /careers/interview  mock interview practice (blueprint #67).
// For each question: answer in your own words (nothing is sent anywhere),
// then tick the key points you covered. A score shows at the end.
import { CheckCircle2, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { useInterview } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function InterviewPage() {
  const { t } = useI18n()
  const INTERVIEW = useInterview()
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [ticked, setTicked] = useState([])
  const [scores, setScores] = useState([]) // share of points covered, per question

  const done = index >= INTERVIEW.length
  const question = INTERVIEW[index]

  function next() {
    setScores([...scores, ticked.length / question.points.length])
    setIndex(index + 1)
    setAnswer('')
    setRevealed(false)
    setTicked([])
  }

  if (done) {
    const percent = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100)
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-10 text-center">
        <Mascot className="h-24 w-24" mood={percent >= 70 ? 'cheer' : 'thinking'} />
        <h1 className="font-display text-2xl font-black">{t('interview.doneTitle', { n: percent })}</h1>
        <p className="text-slate-600 dark:text-slate-400">{t('interview.doneText')}</p>
        <button type="button" className={`${primaryButton} w-full`} onClick={() => { setIndex(0); setScores([]) }}>
          {t('exam.again')}
        </button>
        <Link to="/careers" className={`${secondaryButton} w-full`}>{t('interview.back')}</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader icon={MessagesSquare} title={t('interview.title')} intro={t('interview.intro')} />
      <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
        {t('interview.count', { n: index + 1, total: INTERVIEW.length })} • {t(`interview.kinds.${question.kind}`)}
      </p>
      <Card className="flex items-start gap-3 p-5">
        <Mascot className="h-14 w-14 shrink-0" mood="thinking" />
        <h2 className="font-display text-xl font-black">{question.q}</h2>
      </Card>
      <label className="block text-sm font-bold">
        {t('interview.yourAnswer')}
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={5} className="mt-1 w-full rounded-2xl border-2 border-slate-300 bg-white p-3 text-base font-normal dark:border-slate-600 dark:bg-card-dark" placeholder={t('interview.placeholder')} />
      </label>
      {!revealed ? (
        <button type="button" onClick={() => setRevealed(true)} className={primaryButton}>
          {t('interview.show')}
        </button>
      ) : (
        <Card className="animate-pop space-y-3 p-5">
          <h3 className="font-display font-black">{t('interview.keyPoints')}</h3>
          <ul className="space-y-2">
            {question.points.map((point, i) => (
              <li key={point}>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input type="checkbox" checked={ticked.includes(i)} onChange={() => setTicked(ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i])} className="mt-0.5 h-5 w-5 accent-teal-500" />
                  <span>{point}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="flex items-center gap-1.5 text-sm font-bold text-success-dark dark:text-success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('interview.covered', { n: ticked.length, total: question.points.length })}
          </p>
          <button type="button" onClick={next} className={primaryButton}>
            {t('interview.next')}
          </button>
        </Card>
      )}
      <p className="pb-4 text-xs text-slate-500 dark:text-slate-400">{t('interview.privacy')}</p>
    </div>
  )
}
