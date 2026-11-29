// The menu items. The sidebar shows all of them.
// The phone bottom bar only has room for 5, so items with inBottomBar: false
// go into its "More" menu instead.
import { Award, BookA, Compass, Dumbbell, FileText, Flag, Gem, Map, NotebookPen, Puzzle, Radar, Settings, Terminal, Trophy } from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'learn', path: '/learn', icon: Compass, inBottomBar: true },
  { id: 'practice', path: '/practice', icon: Dumbbell, inBottomBar: true },
  { id: 'labs', path: '/labs', icon: Terminal, inBottomBar: true },
  { id: 'threat', path: '/threat', icon: Radar, inBottomBar: false },
  { id: 'puzzles', path: '/puzzles', icon: Puzzle, inBottomBar: true },
  { id: 'ctf', path: '/ctf', icon: Flag, inBottomBar: false },
  { id: 'careers', path: '/careers', icon: Map, inBottomBar: false },
  { id: 'portfolio', path: '/portfolio', icon: NotebookPen, inBottomBar: false },
  { id: 'cheatsheets', path: '/cheatsheets', icon: FileText, inBottomBar: false },
  { id: 'leagues', path: '/leagues', icon: Trophy, inBottomBar: false },
  { id: 'shop', path: '/shop', icon: Gem, inBottomBar: false },
  { id: 'profile', path: '/profile', icon: Award, inBottomBar: false },
  { id: 'glossary', path: '/glossary', icon: BookA, inBottomBar: false },
  { id: 'settings', path: '/settings', icon: Settings, inBottomBar: false },
]
// Translations: full name = nav.<id>, short name for the bottom bar = navShort.<id>
