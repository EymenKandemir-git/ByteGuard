// Small building blocks used on many pages.

// Button styles (use on <button> or <Link>).
export const primaryButton =
  'btn-3d inline-flex items-center justify-center gap-2 rounded-2xl border-brand-dark bg-brand px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-white disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:border-slate-800 dark:disabled:bg-slate-700'
export const secondaryButton =
  'btn-3d inline-flex items-center justify-center gap-2 rounded-2xl border-slate-300 bg-white px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-card-dark dark:text-slate-200'

// A rounded box.
export function Card({ children, className = '', as: Tag = 'section' }) {
  return (
    <Tag className={`rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark ${className}`}>
      {children}
    </Tag>
  )
}

// The title at the top of a page, with an icon and a short intro.
export function PageHeader({ icon: Icon, title, intro }) {
  return (
    <header className="flex items-start gap-4">
      {Icon && (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/15 text-brand-dark dark:text-brand">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
      )}
      <div>
        <h1 className="font-display text-2xl font-black sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 text-slate-600 dark:text-slate-400">{intro}</p>}
      </div>
    </header>
  )
}

// A horizontal bar that fills up from 0% to 100%.
export function ProgressBar({ percent, colorClass = 'bg-success', label }) {
  return (
    <div
      className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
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
