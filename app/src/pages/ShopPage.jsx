// /shop  spend gems: shield refill, streak freeze, and outfits for Byte.
import { Part, usePartOn } from '../admin/Part.jsx'
import { Check, Gem, Shield, Snowflake, Wrench } from 'lucide-react'
import { useState } from 'react'
import Mascot, { MASCOT_COLORS } from '../components/Mascot.jsx'
import { Card, PageHeader, primaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MAX_FREEZES, MAX_SHIELDS, PRICES, canRepairStreak, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { play } from '../sound.js'

// Outfits for Byte. "teal" and "none" are free and owned from the start.
const COLORS = [
  { id: 'teal', price: 0 },
  { id: 'violet', price: 40 },
  { id: 'amber', price: 40 },
  { id: 'rose', price: 40 },
  { id: 'sky', price: 40 },
]
const ACCESSORIES = [
  { id: 'none', price: 0 },
  { id: 'glasses', price: 30 },
  { id: 'cap', price: 60 },
  { id: 'headphones', price: 80 },
  { id: 'crown', price: 150 },
]

function OutfitTile({ kind, item, progress, onBuy }) {
  const { t } = useI18n()
  const owned = progress.owned.includes(item.id)
  const wearing = progress.equipped[kind] === item.id
  const preview = kind === 'color' ? { color: item.id, accessory: 'none' } : { accessory: item.id }

  return (
    <li
      className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center ${
        wearing ? 'border-brand bg-brand/10' : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <Mascot className="h-14 w-14" {...preview} />
      <span className="text-sm font-bold">{t(`shop.outfits.${item.id}`)}</span>
      {wearing ? (
        <span className="flex items-center gap-1 text-xs font-bold text-brand-dark dark:text-brand">
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.wearing')}
        </span>
      ) : owned ? (
        <button type="button" onClick={() => progress.equip(kind, item.id)} className="rounded-lg bg-slate-200 px-3 py-1 text-xs font-bold dark:bg-slate-700">
          {t('shop.wear')}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onBuy(kind, item)}
          disabled={progress.gems < item.price}
          className="flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-white disabled:opacity-40"
          aria-label={`${t(`shop.outfits.${item.id}`)}: ${t('shop.buy', { n: item.price })}`}
        >
          <Gem className="h-3 w-3" aria-hidden="true" /> {item.price}
        </button>
      )}
    </li>
  )
}

export default function ShopPage() {
  const partOn = usePartOn()
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const { sound } = useSettings()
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
    // Only shown for two days after a streak was lost (blueprint #33: streak repair)
    ...(canRepairStreak(progress)
      ? [{ id: 'repair', icon: Wrench, tone: 'bg-xp/15 text-xp-dark dark:text-xp', text: t('shop.repair.text', { n: progress.lostStreak.value }), status: t('shop.repair.status'), blocked: null }]
      : []),
  ]

  function buy(id) {
    const ok = progress.buy(id)
    if (ok) play('coin', sound)
    setMessage(ok ? t('shop.bought') : t('shop.notEnough'))
  }

  function buyOutfit(kind, item) {
    if (progress.buyCosmetic(item.id, item.price)) {
      progress.equip(kind, item.id)
      play('coin', sound)
      setMessage(t('shop.bought'))
    } else {
      setMessage(t('shop.notEnough'))
    }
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
        <p className="animate-pop rounded-xl bg-brand/15 px-4 py-2 text-sm font-bold text-brand-dark dark:text-brand" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {items.filter((item) => partOn(`shop.${item.id}`)).map(({ id, icon: Icon, tone, text, status, blocked }) => (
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

      {/* Byte's wardrobe */}
      <Part id="shop.wardrobe">
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <Mascot className="h-20 w-20 animate-float" mood="cheer" />
          <div>
            <h2 className="font-display text-lg font-black">{t('shop.wardrobe')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t('shop.wardrobeText')}</p>
          </div>
        </div>
        <h3 className="mt-5 text-sm font-bold uppercase tracking-wider text-slate-500">{t('shop.colors')}</h3>
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {COLORS.filter((item) => MASCOT_COLORS[item.id]).map((item) => (
            <OutfitTile key={item.id} kind="color" item={item} progress={progress} onBuy={buyOutfit} />
          ))}
        </ul>
        <h3 className="mt-5 text-sm font-bold uppercase tracking-wider text-slate-500">{t('shop.accessories')}</h3>
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {ACCESSORIES.map((item) => (
            <OutfitTile key={item.id} kind="accessory" item={item} progress={progress} onBuy={buyOutfit} />
          ))}
        </ul>
        {/* The tab icon changes at once; an installed app's icon is refreshed by the device itself */}
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{t('shop.iconNote')}</p>
      </Card>
      </Part>

      <p className="text-sm text-slate-600 dark:text-slate-400">{t('shop.earnTip')}</p>
    </div>
  )
}
