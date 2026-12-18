// The menu items, shown as pill links in the top menu (Header.jsx).
// Profile (/profile) is intentionally omitted so it is accessed via the profile picture in TopBar.jsx.
import { BookA, Compass, Dumbbell, FileText, Flag, Gem, Map, NotebookPen, Puzzle, Radar, Settings, Siren, Swords, Terminal, Trophy } from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'learn', path: '/learn', icon: Compass },
  { id: 'practice', path: '/practice', icon: Dumbbell },
  { id: 'labs', path: '/labs', icon: Terminal },
  { id: 'threat', path: '/threat', icon: Radar },
  { id: 'crisis', path: '/crisis', icon: Siren },
  { id: 'duels', path: '/duels', icon: Swords },
  { id: 'puzzles', path: '/puzzles', icon: Puzzle },
  { id: 'ctf', path: '/ctf', icon: Flag },
  { id: 'careers', path: '/careers', icon: Map },
  { id: 'portfolio', path: '/portfolio', icon: NotebookPen },
  { id: 'cheatsheets', path: '/cheatsheets', icon: FileText },
  { id: 'leagues', path: '/leagues', icon: Trophy },
  { id: 'shop', path: '/shop', icon: Gem },
  { id: 'glossary', path: '/glossary', icon: BookA },
  { id: 'settings', path: '/settings', icon: Settings },
]

// Pages that are not in the menu, and the menu item they belong to
// (so the "Section" pill in the top bar still names something sensible).
const SECTION_OF = { rules: 'learn', guidebook: 'learn', profile: 'profile', certificate: 'profile', live: 'duels' }

// Which menu item the address belongs to, e.g. "/threat/phishing" -> threat.
export function sectionFor(pathname) {
  const first = pathname.split('/')[1] ?? ''
  return NAV_ITEMS.find((item) => item.path === `/${first}`)?.id ?? SECTION_OF[first] ?? 'learn'
}
// Translations: the name of each item is nav.<id>
