// A colour and an icon for every unit, so each topic has its own look
// (like the coloured sections of a language-learning path).
// Tailwind needs complete class names written out, so they are listed in full.
import {
  Brain,
  CreditCard,
  Globe,
  KeyRound,
  Lock,
  Network,
  Radar,
  Router,
  Siren,
  Smartphone,
  Terminal,
  Users,
  Fish,
  Bug,
  Fingerprint,
  Trophy,
  Wifi,
} from 'lucide-react'

const palette = {
  teal: { gradient: 'from-teal-500 to-emerald-500', solid: 'bg-teal-500', dark: 'border-teal-700', soft: 'bg-teal-500/10', text: 'text-teal-700 dark:text-teal-300' },
  sky: { gradient: 'from-sky-500 to-blue-500', solid: 'bg-sky-500', dark: 'border-sky-700', soft: 'bg-sky-500/10', text: 'text-sky-700 dark:text-sky-300' },
  violet: { gradient: 'from-violet-500 to-purple-500', solid: 'bg-violet-500', dark: 'border-violet-700', soft: 'bg-violet-500/10', text: 'text-violet-700 dark:text-violet-300' },
  amber: { gradient: 'from-amber-500 to-orange-500', solid: 'bg-amber-500', dark: 'border-amber-700', soft: 'bg-amber-500/10', text: 'text-amber-700 dark:text-amber-300' },
  rose: { gradient: 'from-rose-500 to-pink-500', solid: 'bg-rose-500', dark: 'border-rose-700', soft: 'bg-rose-500/10', text: 'text-rose-700 dark:text-rose-300' },
  emerald: { gradient: 'from-emerald-500 to-green-600', solid: 'bg-emerald-500', dark: 'border-emerald-700', soft: 'bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-300' },
  indigo: { gradient: 'from-indigo-500 to-blue-600', solid: 'bg-indigo-500', dark: 'border-indigo-700', soft: 'bg-indigo-500/10', text: 'text-indigo-700 dark:text-indigo-300' },
  slate: { gradient: 'from-slate-600 to-slate-800', solid: 'bg-slate-600', dark: 'border-slate-800', soft: 'bg-slate-500/10', text: 'text-slate-700 dark:text-slate-300' },
}

export const UNIT_THEMES = {
  accounts: { icon: KeyRound, ...palette.teal },
  scams: { icon: Fish, ...palette.sky },
  devices: { icon: Smartphone, ...palette.violet },
  homenet: { icon: Router, ...palette.amber },
  money: { icon: CreditCard, ...palette.emerald },
  family: { icon: Users, ...palette.rose },
  mindset: { icon: Brain, ...palette.indigo },
  network: { icon: Network, ...palette.sky },
  linux: { icon: Terminal, ...palette.slate },
  crypto: { icon: Lock, ...palette.violet },
  webapps: { icon: Globe, ...palette.amber },
  incident: { icon: Siren, ...palette.rose },
  internet: { icon: Wifi, ...palette.emerald },
  malware: { icon: Bug, ...palette.rose },
  iam: { icon: Fingerprint, ...palette.teal },
  capstone: { icon: Trophy, ...palette.amber },
  threat: { icon: Radar, ...palette.rose },
}

export const themeOf = (unitId) => UNIT_THEMES[unitId] ?? { icon: Brain, ...palette.teal }
