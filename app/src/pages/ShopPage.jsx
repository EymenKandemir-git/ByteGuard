// /shop  spend gems: shield refill, streak freeze, streak repair, and Byte's wardrobe.
import { Part, usePartOn } from '../admin/Part.jsx'
import {
  BookOpen,
  Calendar,
  Check,
  Flame,
  Gem,
  Gift,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Mascot, { MASCOT_COLORS } from '../components/Mascot.jsx'
import { Card, PageHeader, ProgressBar, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MAX_FREEZES, MAX_SHIELDS, PRICES, canRepairStreak, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { ACCESSORY_ITEMS, COLOR_ITEMS } from '../shared/economy.js'
import { play } from '../sound.js'

const COLORS = COLOR_ITEMS
const ACCESSORIES = ACCESSORY_ITEMS

function OutfitTile({ kind, item, progress, stageColor, isPreviewed, onPreview, onBuy, onEquip }) {
  const { t } = useI18n()
  const owned = progress.owned.includes(item.id)
  const wearing = progress.equipped[kind] === item.id
  const canAfford = progress.gems >= item.price
  const previewProps =
    kind === 'color'
      ? { color: item.id, accessory: 'none' }
      : { color: stageColor, accessory: item.id }
  const swatch = kind === 'color' ? MASCOT_COLORS[item.id]?.body : null

  return (
    <li
      onClick={() => onPreview(kind, item)}
      className={`group relative flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-[1.5px] p-2.5 text-center transition ${
        wearing
          ? 'border-brand bg-brand-soft/60'
          : isPreviewed
            ? 'border-brand/70 bg-surface ring-1 ring-brand/40'
            : 'border-line bg-surface/50 hover:border-line-strong hover:bg-hover/60'
      }`}
    >
      {/* Top-right status dot / check */}
      {wearing && (
        <span className="absolute right-1.5 top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-brand text-on-brand" aria-hidden="true">
          <Check className="h-3 w-3" />
        </span>
      )}
      {swatch && !wearing && (
        <span
          className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border border-black/15"
          style={{ backgroundColor: swatch }}
          aria-hidden="true"
        />
      )}

      <Mascot className="h-12 w-12 transition group-hover:scale-105" {...previewProps} />
      <span className="w-full truncate text-xs font-bold text-ink">{t(`shop.outfits.${item.id}`)}</span>

      {wearing ? (
        <span className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-brand-border bg-card px-2 py-1 text-[11px] font-bold text-brand-ink">
          <Check className="h-3 w-3" aria-hidden="true" /> {t('shop.wearing')}
        </span>
      ) : owned ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onEquip(kind, item.id)
          }}
          className="w-full rounded-lg border border-line-strong bg-card px-2 py-1 text-[11px] font-bold text-ink transition hover:border-brand hover:text-brand-ink"
        >
          {t('shop.wear')}
        </button>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onBuy(kind, item)
          }}
          disabled={!canAfford}
          className={`inline-flex w-full items-center justify-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px] font-bold transition ${
            canAfford
              ? 'border-gems-bd bg-gems-bg text-gems-tx hover:border-brand hover:bg-brand hover:text-on-brand'
              : 'border-line bg-card text-muted opacity-55 cursor-not-allowed'
          }`}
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
  const [preview, setPreview] = useState(null) // { color?, accessory? } for live try-on on the showcase stage

  const stageColor = preview?.color ?? progress.equipped.color
  const stageAccessory = preview?.accessory ?? progress.equipped.accessory
  const isPreviewing = Boolean(
    preview && (stageColor !== progress.equipped.color || stageAccessory !== progress.equipped.accessory),
  )

  // Check if either previewed item is unowned so we can offer a 1-click "Buy & wear" on the stage.
  const previewUnownedColor =
    preview?.color && !progress.owned.includes(preview.color)
      ? COLORS.find((c) => c.id === preview.color)
      : null
  const previewUnownedAccessory =
    preview?.accessory && !progress.owned.includes(preview.accessory)
      ? ACCESSORIES.find((a) => a.id === preview.accessory)
      : null

  const allCosmetics = [...COLORS.filter((c) => MASCOT_COLORS[c.id]), ...ACCESSORIES]
  const ownedCosmetics = allCosmetics.filter((item) => progress.owned.includes(item.id)).length

  const items = [
    {
      id: 'refill',
      icon: Shield,
      tone: 'border-shield-bd bg-shield-bg text-shield-tx',
      barClass: 'bg-alert',
      percent: (progress.shields / MAX_SHIELDS) * 100,
      text: t('shop.refill.text', { max: MAX_SHIELDS }),
      status: t('shop.owned', { n: `${progress.shields}/${MAX_SHIELDS}` }),
      blocked: progress.shields >= MAX_SHIELDS ? t('shop.full') : null,
    },
    {
      id: 'freeze',
      icon: Snowflake,
      tone: 'border-gems-bd bg-gems-bg text-gems-tx',
      barClass: 'bg-brand',
      percent: (progress.freezes / MAX_FREEZES) * 100,
      text: t('shop.freeze.text', { max: MAX_FREEZES }),
      status: t('shop.owned', { n: `${progress.freezes}/${MAX_FREEZES}` }),
      blocked: progress.freezes >= MAX_FREEZES ? t('shop.maxed') : null,
    },
    // Only shown for two days after a streak was lost (blueprint #33: streak repair)
    ...(canRepairStreak(progress)
      ? [
          {
            id: 'repair',
            icon: Wrench,
            tone: 'border-streak-bd bg-streak-bg text-streak-tx',
            barClass: 'bg-xp',
            percent: null,
            text: t('shop.repair.text', { n: progress.lostStreak.value }),
            status: t('shop.repair.status'),
            blocked: null,
          },
        ]
      : []),
  ]

  function buy(id) {
    const ok = progress.buy(id)
    if (ok) play('coin', sound)
    setMessage(ok ? t('shop.bought') : t('shop.notEnough'))
  }

  function equipOutfit(kind, id) {
    progress.equip(kind, id)
    setPreview((prev) => (prev ? { ...prev, [kind]: id } : null))
  }

  function buyOutfit(kind, item) {
    if (progress.buyCosmetic(item.id, item.price)) {
      progress.equip(kind, item.id)
      setPreview((prev) => (prev ? { ...prev, [kind]: item.id } : null))
      play('coin', sound)
      setMessage(t('shop.bought'))
    } else {
      setMessage(t('shop.notEnough'))
    }
  }

  function handlePreview(kind, item) {
    setPreview((prev) => ({
      color: prev?.color ?? progress.equipped.color,
      accessory: prev?.accessory ?? progress.equipped.accessory,
      [kind]: item.id,
    }))
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-6">
      <PageHeader icon={Gem} title={t('nav.shop')} intro={t('shop.intro')} />

      {/* Top Balance & Live Inventory Strip */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gems-bd bg-gems-bg text-gems-tx">
              <Gem className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{t('shop.balance')}</p>
              <p className="font-mono text-2xl font-extrabold leading-tight text-gems-tx sm:text-3xl">
                {formatNumber(progress.gems)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-shield-bd bg-shield-bg px-3 py-1.5 font-mono text-xs font-bold text-shield-tx">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" /> {progress.shields}/{MAX_SHIELDS}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-gems-bd bg-gems-bg px-3 py-1.5 font-mono text-xs font-bold text-gems-tx">
              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" /> {progress.freezes}/{MAX_FREEZES}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-soft px-3 py-1.5 font-mono text-xs font-bold text-brand-ink">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.wardrobeCount', { owned: ownedCosmetics, total: allCosmetics.length })}
            </span>
          </div>
        </div>
      </Card>

      {message && (
        <div className="animate-pop flex items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-bold text-brand-ink" role="status">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="rounded-lg p-1 text-brand-ink hover:bg-brand/15"
            aria-label={t('lesson.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main 2-column shop layout: Power-ups + Earn Gems (left) | Byte's Wardrobe Studio (right) */}
      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {/* Left column */}
        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-ink">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold text-ink">{t('shop.powerUps')}</h2>
                <p className="text-xs text-muted">{t('shop.powerUpsIntro')}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {items
                .filter((item) => partOn(`shop.${item.id}`))
                .map(({ id, icon: Icon, tone, barClass, percent, text, status, blocked }) => {
                  const canAfford = progress.gems >= PRICES[id]
                  return (
                    <div key={id} className="rounded-2xl border-[1.5px] border-line bg-surface/50 p-4">
                      <div className="flex items-start gap-3">
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${tone}`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-base font-extrabold text-ink">{t(`shop.${id}.title`)}</h3>
                            <span className="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                              {status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
                        </div>
                      </div>

                      {percent !== null && (
                        <div className="mt-3">
                          <ProgressBar percent={percent} colorClass={barClass} label={t(`shop.${id}.title`)} />
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-gems-tx">
                          <Gem className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.price', { n: PRICES[id] })}
                        </span>
                        <button
                          type="button"
                          className={`${blocked ? secondaryButton : primaryButton} px-4 py-2 text-xs`}
                          disabled={Boolean(blocked) || !canAfford}
                          onClick={() => buy(id)}
                        >
                          {blocked ?? (!canAfford ? t('shop.notEnough') : t('shop.buy', { n: PRICES[id] }))}
                        </button>
                      </div>
                    </div>
                  )
                })}
            </div>
          </Card>

          {/* How to earn gems (stretches to align bottom flush with Byte's Wardrobe) */}
          <Card className="flex flex-1 flex-col p-5">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gems-bd bg-gems-bg text-gems-tx">
                  <Gift className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-lg font-extrabold text-ink">{t('shop.earnTitle')}</h2>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm">
                <li className="flex items-start gap-3 rounded-xl border border-line bg-surface/60 p-3">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0 text-streak-tx" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-extrabold text-ink">{t('shop.earnDailyTitle')}</p>
                    <p className="mt-0.5 text-xs text-muted">{t('shop.earnDailyText')}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-line bg-surface/60 p-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-extrabold text-ink">{t('shop.earnWeeklyTitle')}</p>
                    <p className="mt-0.5 text-xs text-muted">{t('shop.earnWeeklyText')}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-line bg-surface/60 p-3">
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-xpbox-tx" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-extrabold text-ink">{t('shop.earnChestTitle')}</p>
                    <p className="mt-0.5 text-xs text-muted">{t('shop.earnChestText')}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-auto pt-4">
              <div className="flex flex-wrap gap-2.5 border-t border-line pt-4">
                <Link to="/leagues" className={`${secondaryButton} flex-1 px-3 py-2 text-xs`}>
                  <Trophy className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('shop.viewQuests')}
                </Link>
                <Link to="/learn" className={`${secondaryButton} flex-1 px-3 py-2 text-xs`}>
                  <BookOpen className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('shop.goLearn')}
                </Link>
              </div>
            </div>
          </Card>
        </div>

        {/* Right column: Byte's Wardrobe Studio */}
        <Part id="shop.wardrobe">
          <Card className="flex h-full flex-col p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-ink">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-ink">{t('shop.wardrobe')}</h2>
                  <p className="text-xs text-muted">{t('shop.wardrobeText')}</p>
                </div>
              </div>
              <span className={monoTag}>{t('shop.wardrobeCount', { owned: ownedCosmetics, total: allCosmetics.length })}</span>
            </div>

            {/* Live Byte Preview Stage */}
            <div className="circuit-grid mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-[1.5px] border-line bg-surface p-4">
              <div className="flex items-center gap-4">
                <span className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border-[1.5px] border-brand-border bg-card shadow-xs">
                  <Mascot className="h-20 w-20" mood="cheer" color={stageColor} accessory={stageAccessory} />
                </span>
                <div className="space-y-1.5">
                  <span className={monoTag}>
                    {isPreviewing ? t('shop.previewing') : t('shop.wearing')}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-0.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: MASCOT_COLORS[stageColor]?.body }}
                        aria-hidden="true"
                      />
                      {t(`shop.outfits.${stageColor}`)}
                    </span>
                    <span className="rounded-lg border border-line bg-card px-2 py-0.5">
                      {t(`shop.outfits.${stageAccessory}`)}
                    </span>
                  </div>
                </div>
              </div>

              {isPreviewing && (
                <div className="flex flex-wrap items-center gap-2">
                  {previewUnownedColor && (
                    <button
                      type="button"
                      disabled={progress.gems < previewUnownedColor.price}
                      onClick={() => buyOutfit('color', previewUnownedColor)}
                      className={`${primaryButton} px-3 py-1.5 text-xs`}
                    >
                      <Gem className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.buyAndWear', { n: previewUnownedColor.price })}
                    </button>
                  )}
                  {previewUnownedAccessory && (
                    <button
                      type="button"
                      disabled={progress.gems < previewUnownedAccessory.price}
                      onClick={() => buyOutfit('accessory', previewUnownedAccessory)}
                      className={`${primaryButton} px-3 py-1.5 text-xs`}
                    >
                      <Gem className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.buyAndWear', { n: previewUnownedAccessory.price })}
                    </button>
                  )}
                  <button type="button" onClick={() => setPreview(null)} className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {t('shop.resetPreview')}
                  </button>
                </div>
              )}
            </div>

            {/* Colors */}
            <h3 className="mt-5 text-xs font-extrabold uppercase tracking-wide text-muted">{t('shop.colors')}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {COLORS.filter((item) => MASCOT_COLORS[item.id]).map((item) => (
                <OutfitTile
                  key={item.id}
                  kind="color"
                  item={item}
                  progress={progress}
                  stageColor={stageColor}
                  isPreviewed={isPreviewing && stageColor === item.id}
                  onPreview={handlePreview}
                  onBuy={buyOutfit}
                  onEquip={equipOutfit}
                />
              ))}
            </ul>

            {/* Accessories */}
            <h3 className="mt-5 text-xs font-extrabold uppercase tracking-wide text-muted">{t('shop.accessories')}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {ACCESSORIES.map((item) => (
                <OutfitTile
                  key={item.id}
                  kind="accessory"
                  item={item}
                  progress={progress}
                  stageColor={stageColor}
                  isPreviewed={isPreviewing && stageAccessory === item.id}
                  onPreview={handlePreview}
                  onBuy={buyOutfit}
                  onEquip={equipOutfit}
                />
              ))}
            </ul>

            {/* The tab icon changes at once; an installed app's icon is refreshed by the device itself */}
            <p className="mt-auto border-t border-line pt-4 text-xs text-muted">{t('shop.iconNote')}</p>
          </Card>
        </Part>
      </div>
    </div>
  )
}
