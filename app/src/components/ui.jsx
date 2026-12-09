// Small building blocks used on many pages.

// Button styles (use on <button> or <Link>).
// Flat, sentence-case buttons (the son.html look): teal for the main action,
// an outlined card-coloured one for everything else.
export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-transparent bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition hover:bg-brand-hover active:scale-[0.985] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted'
export const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-card px-4 py-2.5 text-sm font-bold text-ink transition hover:border-muted hover:bg-hover active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50'
// A square button holding just an icon (footer tools).
export const iconButton =
  'relative inline-flex h-9 w-9 items-center justify-center rounded-[10px] border-[1.5px] border-line-strong bg-card text-ink transition hover:border-muted hover:bg-hover'
// Small "code" label, e.g. a unit number or a counter.
export const monoTag =
  'inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 font-mono text-[11px] font-bold text-brand-ink'

// A rounded box.
export function Card({ children, className = '', as: Tag = 'section' }) {
  return (
    <Tag className={`rounded-2xl border-[1.5px] border-line bg-card p-4 ${className}`}>
      {children}
    </Tag>
  )
}

// The title at the top of a page, with an icon and a short intro.
export function PageHeader({ icon: Icon, title, intro }) {
  return (
    <header className="flex items-start gap-4">
      {Icon && (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-brand-border bg-brand-soft text-brand-ink">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">{title}</h1>
        {intro && <p className="mt-1 text-[15px] text-muted">{intro}</p>}
      </div>
    </header>
  )
}

// A horizontal bar that fills up from 0% to 100%.
export function ProgressBar({ percent, colorClass = 'bg-brand', label }) {
  return (
    <div
      className="h-[7px] overflow-hidden rounded-full bg-line"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
    >
      <div className={`h-full rounded-full transition-all duration-500 ${colorClass}`} style={{ width: `${percent}%` }} />
    </div>
  )
}
