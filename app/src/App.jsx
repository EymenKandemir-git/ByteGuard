// The list of pages (routes). Each URL shows a different page.
// HashRouter puts the page in the address after a "#" (e.g. /#/labs), which
// works on any simple web host without extra server settings.
import { Suspense, lazy } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { PageGate } from './admin/Part.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import AppShell from './components/layout/AppShell.jsx'
import LearnPage from './pages/LearnPage.jsx'

// Pages that are not needed right away are loaded only when opened (smaller first download).
// The lesson pages carry all the lesson content, so they load on demand too.
const LessonPage = lazy(() => import('./pages/LessonPage.jsx').then((m) => ({ default: m.LessonPage })))
const PracticeSessionPage = lazy(() => import('./pages/LessonPage.jsx').then((m) => ({ default: m.PracticeSessionPage })))
const TestOutPage = lazy(() => import('./pages/LessonPage.jsx').then((m) => ({ default: m.TestOutPage })))
const ExamPage = lazy(() => import('./pages/QuizPages.jsx').then((m) => ({ default: m.ExamPage })))
const PlacementPage = lazy(() => import('./pages/QuizPages.jsx').then((m) => ({ default: m.PlacementPage })))
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'))
const AdminPage = lazy(() => import('./admin/AdminPage.jsx'))
const PuzzlesPage = lazy(() => import('./pages/PuzzlesPage.jsx'))
const PuzzlePlayPage = lazy(() => import('./pages/PuzzlePlayPage.jsx').then((m) => ({ default: m.PuzzlePlayPage })))
const RushPage = lazy(() => import('./pages/PuzzlePlayPage.jsx').then((m) => ({ default: m.RushPage })))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage.jsx'))
const RefresherPage = lazy(() => import('./pages/QuizPages.jsx').then((m) => ({ default: m.RefresherPage })))
const InterviewPage = lazy(() => import('./pages/InterviewPage.jsx'))
const CareersPage = lazy(() => import('./pages/CareersPage.jsx'))
const CertificatePage = lazy(() => import('./pages/CertificatePage.jsx'))
const CheatSheetsPage = lazy(() => import('./pages/CheatSheetsPage.jsx'))
const CrisisPage = lazy(() => import('./pages/CrisisPage.jsx'))
const DuelsPage = lazy(() => import('./pages/DuelsPage.jsx'))
const LivePage = lazy(() => import('./pages/LivePage.jsx'))
const CtfPage = lazy(() => import('./pages/CtfPage.jsx'))
const ExtraLabPage = lazy(() => import('./pages/ExtraLabPage.jsx'))
const SandboxTerminalPage = lazy(() => import('./pages/SandboxTerminalPage.jsx'))
const GlossaryPage = lazy(() => import('./pages/GlossaryPage.jsx'))
const GuidebookPage = lazy(() => import('./pages/GuidebookPage.jsx'))
const LabsPage = lazy(() => import('./pages/LabsPage.jsx'))
const LeaguesPage = lazy(() => import('./pages/LeaguesPage.jsx'))
const OnboardingPage = lazy(() => import('./pages/OnboardingPage.jsx'))
const PhishOrLegitPage = lazy(() => import('./pages/PhishOrLegitPage.jsx'))
const PracticePage = lazy(() => import('./pages/PracticePage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const RulesPage = lazy(() => import('./pages/RulesPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
const ShopPage = lazy(() => import('./pages/ShopPage.jsx'))
const ThreatPage = lazy(() => import('./pages/ThreatPage.jsx'))

export default function App() {
  return (
    <HashRouter>
      {/* Shown for a moment while a page is loading */}
      <Suspense fallback={<div className="p-10 text-center text-slate-500" aria-busy="true">…</div>}>
      <Routes>
        {/* Log in and sign up (only used when the ByteGuard server runs) */}
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route path="/forgot" element={<AuthPage key="forgot" mode="forgot" />} />
        <Route path="/reset" element={<AuthPage key="reset" mode="reset" />} />

        {/* Every page below needs a log-in (when the server runs) */}
        <Route element={<RequireAuth />}>
        {/* Pages inside the frame (header, menu, right panel) */}
        <Route element={<AppShell />}>
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/practice" element={<PageGate page="practice"><PracticePage /></PageGate>} />
          <Route path="/labs" element={<PageGate page="labs"><LabsPage /></PageGate>} />
          <Route path="/threat" element={<PageGate page="threat"><ThreatPage /></PageGate>} />
          <Route path="/threat/:threatId" element={<PageGate page="threat"><ThreatPage /></PageGate>} />
          <Route path="/leagues" element={<PageGate page="leagues"><LeaguesPage /></PageGate>} />
          <Route path="/shop" element={<PageGate page="shop"><ShopPage /></PageGate>} />
          <Route path="/profile" element={<PageGate page="profile"><ProfilePage /></PageGate>} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/guidebook/:unitId" element={<GuidebookPage />} />
          <Route path="/glossary" element={<PageGate page="glossary"><GlossaryPage /></PageGate>} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/certificate/:trackId" element={<CertificatePage />} />
          <Route path="/puzzles" element={<PageGate page="puzzles"><PuzzlesPage /></PageGate>} />
          <Route path="/duels" element={<PageGate page="duels"><DuelsPage /></PageGate>} />
          <Route path="/duels/:runId" element={<PageGate page="duels"><DuelsPage /></PageGate>} />
          <Route path="/live" element={<PageGate page="live"><LivePage /></PageGate>} />
          <Route path="/live/:code" element={<PageGate page="live"><LivePage /></PageGate>} />
          <Route path="/crisis" element={<PageGate page="crisis"><CrisisPage /></PageGate>} />
          <Route path="/ctf" element={<PageGate page="ctf"><CtfPage /></PageGate>} />
          <Route path="/careers" element={<PageGate page="careers"><CareersPage /></PageGate>} />
          <Route path="/careers/interview" element={<PageGate page="careers"><InterviewPage /></PageGate>} />
          <Route path="/portfolio" element={<PageGate page="portfolio"><PortfolioPage /></PageGate>} />
          <Route path="/cheatsheets" element={<PageGate page="cheatsheets"><CheatSheetsPage /></PageGate>} />
        </Route>

        {/* Lessons fill the whole screen, without the menu, so learners can focus */}
        <Route path="/lesson/:unitId/:lessonId" element={<LessonPage />} />
        <Route path="/practice/session/:mode" element={<PageGate page="practice"><PracticeSessionPage /></PageGate>} />
        <Route path="/testout/:unitId" element={<TestOutPage />} />
        <Route path="/welcome" element={<OnboardingPage />} />
        <Route path="/practice/phish-or-legit" element={<PageGate page="practice"><PhishOrLegitPage /></PageGate>} />
        <Route path="/practice/exam" element={<PageGate page="practice"><ExamPage /></PageGate>} />
        <Route path="/placement/:trackId" element={<PlacementPage />} />
        <Route path="/refresher/:trackId" element={<RefresherPage />} />
        <Route path="/labs/extra/:labId" element={<PageGate page="labs"><ExtraLabPage /></PageGate>} />
        <Route path="/labs/sandbox" element={<PageGate page="labs"><SandboxTerminalPage /></PageGate>} />
        <Route path="/puzzles/play/:topic" element={<PageGate page="puzzles"><PuzzlePlayPage /></PageGate>} />
        <Route path="/puzzles/rush" element={<PageGate page="puzzles"><RushPage /></PageGate>} />
        </Route>

        {/* The admin panel (own layout, PIN protected) */}
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/:section" element={<AdminPage />} />

        {/* Any unknown address goes to Learn */}
        <Route path="*" element={<Navigate to="/learn" replace />} />
      </Routes>
      </Suspense>
    </HashRouter>
  )
}
