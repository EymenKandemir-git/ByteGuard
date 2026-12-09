// "Byte says": a short safety tip from the mascot, with a button for the next one.
import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import Mascot from '../components/Mascot.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'

const TIP_COUNT = 4

// start: which tip to show first (each unit starts with a different one)
export default function ByteTip({ start = 0 }) {
  const { t } = useI18n()
  const [i, setI] = useState(start % TIP_COUNT)

  return (
    <aside className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-card-dark">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 whitespace-nowrap font-mono text-xs font-bold uppercase text-brand-dark dark:text-brand">
          <Mascot className="h-8 w-8 shrink-0" mood="thinking" />
          {t('learn.circuit.byteSays')}
        </span>
        <button
          type="button"
          onClick={() => setI((n) => (n + 1) % TIP_COUNT)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-bold uppercase text-brand-dark hover:border-brand/40 hover:bg-brand/15 dark:border-slate-700 dark:bg-midnight dark:text-brand"
        >
          {t('learn.circuit.nextTip')}
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <blockquote className="rounded-r-xl border-l-4 border-brand bg-slate-50 px-4 py-3 text-sm font-semibold leading-relaxed dark:bg-midnight" aria-live="polite">
        {t(`learn.circuit.tip${i}`)}
      </blockquote>
    </aside>
  )
}
