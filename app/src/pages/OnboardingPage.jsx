// /welcome  first-time setup (blueprint: goal-based onboarding + ethics pledge).
// Asks for a goal, experience and a daily goal, offers sound, asks the learner
// to promise to follow the rules of engagement, then starts the first lesson.
import { ArrowLeft, Briefcase, GraduationCap, HeartHandshake, Server, Sprout, Trophy, Volume2, VolumeX, Zap } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { primaryButton } from '../components/ui.jsx'
import { APP_NAME } from '../config.js'
import { TRACKS } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { DAILY_GOALS, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { play } from '../sound.js'

const GOALS = [
  { id: 'protect', icon: HeartHandshake, track: 'track0' },
  { id: 'career', icon: Briefcase, track: 'track1' },
  { id: 'school', icon: GraduationCap, track: 'track1' },
  { id: 'it', icon: Server, track: 'track1' },
]
const LEVELS = [
  { id: 'new', icon: Sprout },
  { id: 'some', icon: Zap },
  { id: 'experienced', icon: Trophy },
]
const STEPS = ['hello', 'goal', 'experience', 'daily', 'sound', 'pledge']

function Option({ selected, onClick, icon: Icon, title, text }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`btn-3d flex w-full items-center gap-4 rounded-2xl border-[1.5px] px-4 py-3 text-left transition ${
        selected ? 'border-brand bg-brand/10' : 'border-slate-300 bg-white hover:bg-slate-50 dark:border-line dark:bg-card-dark dark:hover:bg-slate-800'
      }`}
    >
      {Icon && <Icon className={`h-7 w-7 shrink-0 ${selected ? 'text-brand-ink' : 'text-slate-500'}`} aria-hidden="true" />}
      <span>
        <span className="block font-display font-extrabold">{title}</span>
        {text && <span className="block text-sm text-muted">{text}</span>}
      </span>
    </button>
  )
}

export default function OnboardingPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const settings = useSettings()

  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState(progress.goal)
  const [experience, setExperience] = useState(progress.experience)
  const [dailyGoal, setDailyGoal] = useState(progress.dailyGoal)
  const [sound, setSound] = useState(true)
  const [pledged, setPledged] = useState(false)

  const current = STEPS[step]
  const canContinue =
    current === 'hello' ||
    current === 'sound' ||
    (current === 'goal' && goal) ||
    (current === 'experience' && experience) ||
    (current === 'daily' && dailyGoal) ||
    (current === 'pledge' && pledged)

  function finish() {
    const chosen = GOALS.find((item) => item.id === goal)
    progress.update({ onboarded: true, goal, experience, dailyGoal, pledged: true })
    settings.update({ sound })
    localStorage.setItem('track', chosen.track)
    // Blueprint: start the first lesson straight away. Learners with some
    // experience are offered the placement test, so they skip what they know.
    const firstUnit = TRACKS.find((track) => track.id === chosen.track).units[0]
    navigate(experience === 'new' ? `/lesson/${firstUnit.id}/${firstUnit.steps[0].id}` : `/placement/${chosen.track}`)
  }

  function next() {
    if (step + 1 >= STEPS.length) finish()
    else setStep(step + 1)
  }

  const moods = { hello: 'cheer', goal: 'happy', experience: 'thinking', daily: 'proud', sound: 'wow', pledge: 'happy' }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar: back + progress */}
      <div className="mx-auto flex w-full max-w-xl items-center gap-4 px-4 pt-5">
        <button
          type="button"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="grid h-8 w-8 place-items-center rounded-[9px] border-[1.5px] border-line-strong bg-card text-ink hover:border-muted hover:bg-hover disabled:invisible"
          aria-label={t('onboarding.back')}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="font-mono text-xs font-bold text-brand-ink" aria-hidden="true">{step + 1}/{STEPS.length}</span>
        <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
          <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-4 pb-32 pt-8">
        <div key={step} className="animate-pop">
          {/* Byte asks the question in a speech bubble */}
          <div className="flex items-center gap-4">
            <Mascot className="h-24 w-24 shrink-0" mood={moods[current]} />
            <div className="rounded-r-xl border-l-[3px] border-brand bg-card px-4 py-3 text-lg font-extrabold shadow-[0_0_0_1.5px_var(--line)]">
              {t(`onboarding.${current}.title`, { app: APP_NAME })}
            </div>
          </div>
          {t(`onboarding.${current}.text`) !== `onboarding.${current}.text` && (
            <p className="mt-4 text-muted">{t(`onboarding.${current}.text`)}</p>
          )}

          <div className="mt-6 space-y-3" role="radiogroup">
            {current === 'goal' &&
              GOALS.map(({ id, icon }) => (
                <Option key={id} icon={icon} selected={goal === id} onClick={() => setGoal(id)} title={t(`onboarding.goal.options.${id}`)} />
              ))}
            {current === 'experience' &&
              LEVELS.map(({ id, icon }) => (
                <Option
                  key={id}
                  icon={icon}
                  selected={experience === id}
                  onClick={() => setExperience(id)}
                  title={t(`onboarding.experience.options.${id}.title`)}
                  text={t(`onboarding.experience.options.${id}.text`)}
                />
              ))}
            {current === 'daily' &&
              DAILY_GOALS.map((xp, i) => (
                <Option
                  key={xp}
                  selected={dailyGoal === xp}
                  onClick={() => setDailyGoal(xp)}
                  title={t(`onboarding.daily.levels.${i}`)}
                  text={t('onboarding.daily.xp', { xp, minutes: [5, 10, 20, 30][i] })}
                />
              ))}
            {current === 'sound' &&
              [true, false].map((on) => (
                <Option
                  key={String(on)}
                  icon={on ? Volume2 : VolumeX}
                  selected={sound === on}
                  onClick={() => {
                    setSound(on)
                    play('correct', on)
                  }}
                  title={t(on ? 'onboarding.sound.on' : 'onboarding.sound.off')}
                />
              ))}
            {current === 'pledge' && (
              <>
                <ul className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-card-dark">
                  {['r1', 'r3', 'r5'].map((id) => (
                    <li key={id} className="flex gap-2 text-sm">
                      <span className="text-brand" aria-hidden="true">✓</span>
                      <span>
                        <span className="font-bold">{t(`rules.${id}.title`)}.</span> {t(`rules.${id}.text`)}
                      </span>
                    </li>
                  ))}
                </ul>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] border-brand/40 bg-brand/5 p-4">
                  <input type="checkbox" checked={pledged} onChange={(e) => setPledged(e.target.checked)} className="mt-1 h-5 w-5 accent-teal-500" />
                  <span className="font-bold">{t('onboarding.pledge.agree')}</span>
                </label>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-line bg-card">
        <div className="mx-auto max-w-xl px-4 py-4">
          <button type="button" onClick={next} disabled={!canContinue} className={`${primaryButton} w-full`}>
            {step + 1 >= STEPS.length ? t('onboarding.start') : t('lesson.continue')}
          </button>
        </div>
      </footer>
    </div>
  )
}
