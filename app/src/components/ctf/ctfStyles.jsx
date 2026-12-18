// Shared CTF UI helpers: difficulty tier badges, team emblems, and safe artifact rendering.
// All artifacts render via React text nodes / code blocks — never raw HTML.
import { Bolt, Code2, Cpu, ExternalLink, Flame, Lock, Radar, Shield, Skull, Terminal } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider.jsx'

export const TIER_STYLE = {
  easy: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  medium: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  hard: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  very_hard: 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
}

export const STATUS_STYLE = {
  verified: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  unverified: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  under_review: 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
}

export const TEAM_EMBLEMS = [
  { id: 'shield', Icon: Shield },
  { id: 'terminal', Icon: Terminal },
  { id: 'flame', Icon: Flame },
  { id: 'cpu', Icon: Cpu },
  { id: 'radar', Icon: Radar },
  { id: 'lock', Icon: Lock },
  { id: 'bolt', Icon: Bolt },
  { id: 'skull', Icon: Skull },
]

export function TeamEmblem({ id, className = 'h-5 w-5' }) {
  const entry = TEAM_EMBLEMS.find((e) => e.id === id) ?? TEAM_EMBLEMS[0]
  const Icon = entry.Icon
  return <Icon className={className} aria-hidden="true" />
}

export function CtfArtifact({ artifact }) {
  const { t } = useI18n()
  const [showSource, setShowSource] = useState(false)
  const box = 'mt-3 overflow-x-auto rounded-xl bg-slate-100 p-3 font-mono text-sm dark:bg-midnight'

  if (!artifact) return null

  if (artifact.kind === 'text') {
    return (
      <div className={box}>
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        <p className="mt-1 select-all break-all whitespace-pre-wrap">{artifact.text ?? artifact.content}</p>
      </div>
    )
  }
  if (artifact.kind === 'code') {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border-[1.5px] border-line-strong">
        <div className="bg-slate-200 px-3 py-1.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {artifact.label}
        </div>
        <pre className="overflow-x-auto bg-midnight p-3 text-xs leading-relaxed text-slate-100 select-all">
          {artifact.content ?? artifact.text}
        </pre>
      </div>
    )
  }
  if (artifact.kind === 'url') {
    const safeHref = /^https?:\/\//i.test(artifact.url ?? '') ? artifact.url : null
    return (
      <div className={box}>
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        {safeHref && (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 break-all font-bold text-brand-ink underline hover:opacity-80"
          >
            {safeHref} <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        )}
        {artifact.content && <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">{artifact.content}</p>}
      </div>
    )
  }
  if (artifact.kind === 'page') {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border-[1.5px] border-line-strong">
        <div className="flex items-center justify-between gap-2 bg-slate-200 px-3 py-1.5 text-xs dark:bg-slate-800">
          <span className="truncate font-semibold">{artifact.title}</span>
          <button
            type="button"
            onClick={() => setShowSource(!showSource)}
            aria-pressed={showSource}
            className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-bold dark:bg-slate-700"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.viewSource')}
          </button>
        </div>
        {showSource ? (
          <pre className="overflow-x-auto bg-midnight p-3 text-xs leading-relaxed text-slate-100">{artifact.source.join('\n')}</pre>
        ) : (
          <p className="bg-white p-6 text-center font-display text-lg font-extrabold dark:bg-card-dark">{artifact.visible}</p>
        )}
      </div>
    )
  }
  if (artifact.kind === 'table') {
    return (
      <div className={box}>
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        <table className="mt-1 w-full text-left text-xs sm:text-sm">
          <tbody>
            {(artifact.rows ?? []).map(([name, value]) => (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="py-1 pr-3 align-top font-bold whitespace-nowrap">
                  {name}
                </th>
                <td className="select-all break-all py-1">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (artifact.kind === 'posts') {
    return (
      <div className="mt-3 space-y-2 rounded-xl bg-slate-100 p-3 dark:bg-midnight">
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        {(artifact.posts ?? []).map((post) => (
          <p key={post} className="rounded-lg bg-white p-2 text-sm dark:bg-card-dark">
            {post}
          </p>
        ))}
      </div>
    )
  }
  // kind: hash
  return (
    <div className={box}>
      <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
      <p className="mt-1 select-all break-all">{artifact.hash}</p>
      <p className="mt-3 text-xs font-bold text-slate-500">{t('ctf.wordlist')}</p>
      <p className="mt-1 flex flex-wrap gap-2">
        {(artifact.words ?? []).map((word) => (
          <span key={word} className="select-all rounded bg-white px-1.5 dark:bg-card-dark">
            {word}
          </span>
        ))}
      </p>
    </div>
  )
}
