// Every page of the website and every part of each page that the admin panel
// can switch on or off. A part id is "<page>.<part>", for example "learn.todayPlan".
// Names shown in the panel: admin.pages.<page> and admin.parts.<page>.<part>.
//
// page: false = not a page of its own (shared parts such as the header or the lesson screen).
// locked: true = the page can't be switched off (the app needs it).
import { CTF_IDS, EXTRA_LABS } from '../data/extras.js'

export const ADMIN_PAGES = [
  { id: 'learn', path: '/learn', locked: true, parts: ['announcement', 'whatsNew', 'streakRisk', 'todayPlan', 'event', 'trackCard', 'pathMascot'] },
  { id: 'practice', path: '/practice', parts: ['due', 'mistakes', 'review', 'weak', 'generated', 'puzzles', 'exam', 'phishGame', 'arena', 'shieldTip'] },
  { id: 'crisis', path: '/crisis', parts: [] },
  { id: 'duels', path: '/duels', parts: [] },
  { id: 'live', path: '/live', parts: [] },
  { id: 'puzzles', path: '/puzzles', parts: ['rated', 'rush', 'topics'] },
  { id: 'labs', path: '/labs', parts: ['pathLabs', ...EXTRA_LABS.map((lab) => `extra_${lab.id}`)] },
  { id: 'threat', path: '/threat', parts: [] },
  { id: 'ctf', path: '/ctf', parts: ['toolbox', ...CTF_IDS.map((id) => `c_${id}`)] },
  { id: 'careers', path: '/careers', parts: ['soc', 'pentester', 'cloud', 'appsec', 'grc', 'forensics', 'interview', 'resume'] },
  { id: 'portfolio', path: '/portfolio', parts: [] },
  { id: 'cheatsheets', path: '/cheatsheets', parts: ['everyday', 'linux', 'ports', 'owasp', 'incident', 'http', 'crypto', 'windows', 'networking', 'cloud', 'sqli_xss', 'soc_logs', 'devsecops', 'ai_sec'] },
  { id: 'leagues', path: '/leagues', parts: ['league', 'quests', 'weekly'] },
  { id: 'shop', path: '/shop', parts: ['refill', 'freeze', 'repair', 'wardrobe'] },
  { id: 'profile', path: '/profile', parts: ['stats', 'calendar', 'week', 'score', 'skills', 'badges', 'certificates', 'demo', 'reset'] },
  { id: 'glossary', path: '/glossary', parts: [] },
  { id: 'settings', path: '/settings', locked: true, parts: [] },
  { id: 'layout', page: false, parts: ['headerStats', 'notifications', 'language', 'theme', 'install', 'rail', 'railQuests', 'railLeague', 'railExtras', 'sidebarTip'] },
  { id: 'lesson', page: false, parts: ['coach', 'stepDots', 'sidebar', 'wordChips', 'hints', 'report'] },
]
