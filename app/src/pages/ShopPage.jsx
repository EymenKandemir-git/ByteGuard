// /shop  spend gems on a shield refill or a streak freeze.
import { Gem, Shield, Snowflake } from 'lucide-react'
import { useState } from 'react'
import { Card, PageHeader, primaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MAX_FREEZES, MAX_SHIELDS, PRICES, useProgress } from '../progress.jsx'

export default function ShopPage() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const [message, setMessage] = useState(null)

  const items = [
    {
      id: 'refill',
      icon: Shield,
      tone: 'bg-alert/15 text-alert',
      text: t('shop.refill.text', { max: MAX_SHIELDS }),
      status: t('shop.owned', { n: `${progress.shields}/${MAX_SHIELDS}` }),
      blocked: progress.shields >= MAX_SHIELDS ? t('shop.full') : null,
    },
    {
      id: 'freeze',
      icon: Snowflake,
      tone: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
      text: t('shop.freeze.text', { max: MAX_FREEZES }),
      status: t('shop.owned', { n: `${progress.freezes}/${MAX_FREEZES}` }),
      blocked: progress.freezes >= MAX_FREEZES ? t('shop.maxed') : null,
    },
  ]

  function buy(id) {
    setMessage(progress.buy(id) ? t('shop.bought') : t('shop.notEnough'))
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Gem} title={t('nav.shop')} intro={t('shop.intro')} />

      <Card className="flex items-center justify-between p-5">
        <span className="font-bold">{t('shop.balance')}</span>
        <span className="flex items-center gap-2 font-display text-2xl font-black text-sky-700 dark:text-sky-400">
          <Gem className="h-6 w-6" aria-hidden="true" /> {formatNumber(progress.gems)}
        </span>
      </Card>

      {message && (
        <p className="rounded-xl bg-brand/15 px-4 py-2 text-sm font-bold text-brand-dark dark:text-brand" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(({ id, icon: Icon, tone, text, status, blocked }) => (
          <Card key={id} className="flex flex-col p-5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-3 font-display text-lg font-black">{t(`shop.${id}.title`)}</h2>
            <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">{status}</p>
            <button
              type="button"
              className={`${primaryButton} mt-4`}
              disabled={Boolean(blocked) || progress.gems < PRICES[id]}
              onClick={() => buy(id)}
            >
              {blocked ?? (progress.gems < PRICES[id] ? t('shop.notEnough') : t('shop.buy', { n: PRICES[id] }))}
            </button>
            {!blocked && progress.gems < PRICES[id] && (
              <p className="mt-2 text-center text-xs text-slate-500">{t('shop.price', { n: PRICES[id] })}</p>
            )}
          </Card>
        ))}
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400">{t('shop.earnTip')}</p>
    </div>
  )
}
