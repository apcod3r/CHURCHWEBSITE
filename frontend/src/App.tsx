import { Routes, Route } from 'react-router-dom'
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
import ContentEditor from './pages/admin/ContentEditor'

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
            <Route index element={<Dashboard />} />
            <Route path="news" element={<ContentEditor type="news" />} />
            <Route path="news/new" element={<ContentEditor type="news" />} />
            <Route path="events" element={<ContentEditor type="events" />} />
            <Route path="events/new" element={<ContentEditor type="events" />} />
            <Route path="leaders" element={<ContentEditor type="leaders" />} />
            <Route path="leaders/new" element={<ContentEditor type="leaders" />} />
            <Route path="history" element={<ContentEditor type="history" />} />
            <Route path="departments" element={<ContentEditor type="departments" />} />
            <Route path="inbox" element={<ContentEditor type="inbox" />} />
            <Route path="account" element={<ContentEditor type="account" />} />
            <Route path="documents" element={<ContentEditor type="documents" />} />
            <Route path="programs" element={<ContentEditor type="programs" />} />
            <Route path="branches" element={<ContentEditor type="branches" />} />
            <Route path="media" element={<ContentEditor type="media" />} />
            <Route path="gallery" element={<ContentEditor type="gallery" />} />
            <Route path="users" element={<ContentEditor type="users" />} />
            <Route path="hero" element={<ContentEditor type="hero" />} />
            <Route path="settings" element={<ContentEditor type="settings" />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
