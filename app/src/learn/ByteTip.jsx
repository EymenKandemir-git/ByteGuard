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
    <aside className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-line bg-card px-5 py-[18px]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 whitespace-nowrap font-mono text-xs font-bold text-brand-ink">
          <Mascot className="h-8 w-8 shrink-0" mood="thinking" />
          {t('learn.circuit.byteSays')}
        </span>
        <button
          type="button"
          onClick={() => setI((n) => (n + 1) % TIP_COUNT)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] font-bold text-brand-ink hover:border-brand-border hover:bg-brand-soft"
        >
          {t('learn.circuit.nextTip')}
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <blockquote className="rounded-r-xl border-l-[3px] border-brand bg-surface px-4 py-3 text-[13.5px] font-semibold leading-relaxed" aria-live="polite">
        {t(`learn.circuit.tip${i}`)}
      </blockquote>
    </aside>
  )
}
