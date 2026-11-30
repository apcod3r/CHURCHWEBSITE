import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Layouts
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'

// Public pages
import Home from './pages/public/Home'
import Historia from './pages/public/Historia'
import Utawala from './pages/public/Utawala'
import Habari from './pages/public/Habari'
import HabariDetail from './pages/public/HabariDetail'
import Programu from './pages/public/Programu'
import Media from './pages/public/Media'
import Shirika from './pages/public/Shirika'
import Idara from './pages/public/Idara'
import Mawasiliano from './pages/public/Mawasiliano'

// Admin pages
import AdminLogin from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import NewsAdmin from './pages/admin/sections/NewsAdmin'
import NewsForm from './pages/admin/sections/NewsForm'
import EventsAdmin from './pages/admin/sections/EventsAdmin'
import LeadersAdmin from './pages/admin/sections/LeadersAdmin'
import ProgramsAdmin from './pages/admin/sections/ProgramsAdmin'
import BranchesAdmin from './pages/admin/sections/BranchesAdmin'
import MediaAdmin from './pages/admin/sections/MediaAdmin'
import GalleryAdmin from './pages/admin/sections/GalleryAdmin'
import UsersAdmin from './pages/admin/sections/UsersAdmin'
import HeroAdmin from './pages/admin/sections/HeroAdmin'
import HistoryAdmin from './pages/admin/sections/HistoryAdmin'
import SettingsAdmin from './pages/admin/sections/SettingsAdmin'
import DepartmentsAdmin from './pages/admin/sections/DepartmentsAdmin'
import InboxAdmin from './pages/admin/sections/InboxAdmin'
import AccountAdmin from './pages/admin/sections/AccountAdmin'
import DocumentsAdmin from './pages/admin/sections/DocumentsAdmin'
import type { ReactNode } from 'react'

/** Sections not yet rebuilt (admin plan Part D) keep their original dark look. */
function Legacy({ children }: { children: ReactNode }) {
  return <div className="a-legacy">{children}</div>
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4"
      style={{ backgroundColor: 'var(--color-primary-800)' }}>
      <div className="text-8xl font-bold mb-4 text-gradient-accent" style={{ fontFamily: 'var(--font-display)' }}>
        404
      </div>
      <h1 className="text-2xl font-bold text-white mb-3">Ukurasa Haukupatikana</h1>
      <p className="mb-8" style={{ color: 'var(--color-muted)' }}>
        Ukurasa unaotafuta haupo au umehamishwa.
      </p>
      <a href="/" className="btn-primary">
        <span>Rudi Nyumbani</span>
      </a>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--color-primary-900)',
            color: 'white',
            border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: '0.75rem',
          },
        }}
      />
      <Routes>
        {/* ── Public routes ── */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/historia" element={<Historia />} />
          <Route path="/utawala" element={<Utawala />} />
          <Route path="/habari" element={<Habari />} />
          <Route path="/habari/:id" element={<HabariDetail />} />
          <Route path="/programu" element={<Programu />} />
          <Route path="/media" element={<Media />} />
          <Route path="/media/tv" element={<Media />} />
          <Route path="/media/radio" element={<Media />} />
          <Route path="/media/gallery" element={<Media />} />
          <Route path="/shirika" element={<Shirika />} />
          <Route path="/idara" element={<Idara />} />
          <Route path="/mawasiliano" element={<Mawasiliano />} />
        </Route>

        {/* ── Admin login (public) ── */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ── Admin routes (protected) ── */}
        <Route path="/admin" element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Legacy><Dashboard /></Legacy>} />
            <Route path="news" element={<NewsAdmin />} />
            <Route path="news/new" element={<NewsForm />} />
            <Route path="news/:id" element={<NewsForm />} />
            <Route path="events" element={<Legacy><EventsAdmin /></Legacy>} />
            <Route path="programs" element={<Legacy><ProgramsAdmin /></Legacy>} />
            <Route path="sermons" element={<Legacy><MediaAdmin /></Legacy>} />
            <Route path="photos" element={<Legacy><GalleryAdmin /></Legacy>} />
            <Route path="live" element={<Legacy><SettingsAdmin /></Legacy>} />
            <Route path="departments" element={<Legacy><DepartmentsAdmin /></Legacy>} />
            <Route path="branches" element={<Legacy><BranchesAdmin /></Legacy>} />
            <Route path="leaders" element={<Legacy><LeadersAdmin /></Legacy>} />
            <Route path="history" element={<Legacy><HistoryAdmin /></Legacy>} />
            <Route path="documents" element={<Legacy><DocumentsAdmin /></Legacy>} />
            <Route path="front-page" element={<Legacy><HeroAdmin /></Legacy>} />
            <Route path="messages" element={<Legacy><InboxAdmin initialTab="messages" /></Legacy>} />
            <Route path="prayers" element={<Legacy><InboxAdmin initialTab="prayers" /></Legacy>} />
            <Route path="settings" element={<Legacy><SettingsAdmin /></Legacy>} />
            <Route path="users" element={<Legacy><UsersAdmin /></Legacy>} />
            <Route path="account" element={<Legacy><AccountAdmin /></Legacy>} />
            {/* Old addresses still work */}
            <Route path="media" element={<Navigate to="/admin/sermons" replace />} />
            <Route path="gallery" element={<Navigate to="/admin/photos" replace />} />
            <Route path="hero" element={<Navigate to="/admin/front-page" replace />} />
            <Route path="inbox" element={<Navigate to="/admin/messages" replace />} />
            <Route path="events/new" element={<Navigate to="/admin/events" replace />} />
            <Route path="leaders/new" element={<Navigate to="/admin/leaders" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
