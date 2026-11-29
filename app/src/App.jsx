// The list of pages (routes). Each URL shows a different page.
// HashRouter puts the page in the address after a "#" (e.g. /#/labs), which
// works on any simple web host without extra server settings.
import { Suspense, lazy } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import AppShell from './components/layout/AppShell.jsx'
import LearnPage from './pages/LearnPage.jsx'
import { LessonPage, PracticeSessionPage, TestOutPage } from './pages/LessonPage.jsx'

// Pages that are not needed right away are loaded only when opened (smaller first download).
const CertificatePage = lazy(() => import('./pages/CertificatePage.jsx'))
const GlossaryPage = lazy(() => import('./pages/GlossaryPage.jsx'))
const GuidebookPage = lazy(() => import('./pages/GuidebookPage.jsx'))
const LabsPage = lazy(() => import('./pages/LabsPage.jsx'))
const LeaguesPage = lazy(() => import('./pages/LeaguesPage.jsx'))
const OnboardingPage = lazy(() => import('./pages/OnboardingPage.jsx'))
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
        {/* Pages inside the frame (header, menu, right panel) */}
        <Route element={<AppShell />}>
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/labs" element={<LabsPage />} />
          <Route path="/threat" element={<ThreatPage />} />
          <Route path="/leagues" element={<LeaguesPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/guidebook/:unitId" element={<GuidebookPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/certificate/:trackId" element={<CertificatePage />} />
        </Route>

        {/* Lessons fill the whole screen, without the menu, so learners can focus */}
        <Route path="/lesson/:unitId/:lessonId" element={<LessonPage />} />
        <Route path="/practice/session/:mode" element={<PracticeSessionPage />} />
        <Route path="/testout/:unitId" element={<TestOutPage />} />
        <Route path="/welcome" element={<OnboardingPage />} />

        {/* Any unknown address goes to Learn */}
        <Route path="*" element={<Navigate to="/learn" replace />} />
      </Routes>
      </Suspense>
    </HashRouter>
  )
}
