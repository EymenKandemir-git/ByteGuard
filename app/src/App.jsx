// The list of pages (routes). Each URL shows a different page.
// HashRouter puts the page in the address after a "#" (e.g. /#/labs), which
// works on any simple web host without extra server settings.
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import AppShell from './components/layout/AppShell.jsx'
import GuidebookPage from './pages/GuidebookPage.jsx'
import LabsPage from './pages/LabsPage.jsx'
import LeaguesPage from './pages/LeaguesPage.jsx'
import LearnPage from './pages/LearnPage.jsx'
import { LessonPage, PracticeSessionPage } from './pages/LessonPage.jsx'
import PracticePage from './pages/PracticePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import RulesPage from './pages/RulesPage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ThreatPage from './pages/ThreatPage.jsx'

export default function App() {
  return (
    <HashRouter>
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
        </Route>

        {/* Lessons fill the whole screen, without the menu, so learners can focus */}
        <Route path="/lesson/:unitId/:lessonId" element={<LessonPage />} />
        <Route path="/practice/session/:mode" element={<PracticeSessionPage />} />

        {/* Any unknown address goes to Learn */}
        <Route path="*" element={<Navigate to="/learn" replace />} />
      </Routes>
    </HashRouter>
  )
}
