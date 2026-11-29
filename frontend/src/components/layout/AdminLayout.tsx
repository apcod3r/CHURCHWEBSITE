import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import {
  LayoutDashboard, Newspaper, Calendar, Users, Image,
  GitBranch, Building2, Radio, Settings, LogOut,
  Menu, ChevronRight, Layout, Landmark, Shapes, Inbox, FileText,
} from 'lucide-react'
import { cn } from '../../utils/cn'

const ADMIN_NAV = [
  { icon: LayoutDashboard, label: 'Dashibodi', path: '/admin' },
  { icon: Newspaper, label: 'Habari', path: '/admin/news' },
  { icon: Calendar, label: 'Matukio', path: '/admin/events' },
  { icon: Users, label: 'Viongozi', path: '/admin/leaders' },
  { icon: Landmark, label: 'Historia', path: '/admin/history' },
  { icon: FileText, label: 'Nyaraka', path: '/admin/documents' },
  { icon: Building2, label: 'Programu', path: '/admin/programs' },
  { icon: GitBranch, label: 'Matawi', path: '/admin/branches' },
  { icon: Shapes, label: 'Idara', path: '/admin/departments' },
  { icon: Radio, label: 'Media', path: '/admin/media' },
  { icon: Image, label: 'Galeria', path: '/admin/gallery' },
  { icon: Inbox, label: 'Ujumbe na Maombi', path: '/admin/inbox' },
  { icon: Users, label: 'Watumiaji', path: '/admin/users' },
  { icon: Layout, label: 'Ukurasa wa Kwanza', path: '/admin/hero' },
  { icon: Settings, label: 'Mipangilio', path: '/admin/settings' },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const isActive = (path: string) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold"
            style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
            K
          </div>
          {sidebarOpen && (
            <div>
              <div className="text-white font-bold text-base" style={{ fontFamily: 'var(--font-display)' }}>KANISA</div>
              <div className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--color-accent-400)' }}>Admin Panel</div>
            </div>
          )}
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {ADMIN_NAV.map(({ icon: Icon, label, path }) => (
          <Link
            key={path}
            to={path}
            onClick={() => setMobileSidebarOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
              isActive(path)
                ? 'text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            )}
            style={isActive(path) ? {
              backgroundColor: 'rgba(124,58,237,0.2)',
              color: 'var(--color-accent-300)',
              borderLeft: '3px solid var(--color-accent-600)',
            } : {}}
          >
            <Icon size={18} className="shrink-0" />
            {sidebarOpen && <span className="text-sm">{label}</span>}
            {sidebarOpen && isActive(path) && (
              <ChevronRight size={14} className="ml-auto" />
            )}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className={cn('flex items-center gap-3 mb-3', !sidebarOpen && 'justify-center')}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
            style={{ backgroundColor: 'var(--color-accent-700)' }}>
            A
          </div>
          {sidebarOpen && (
            <Link to="/admin/account" className="min-w-0 group" title="Akaunti yangu – badilisha nenosiri">
              <div className="text-white text-sm font-medium truncate group-hover:underline">{user?.name ?? 'Admin'}</div>
              <div className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{user?.email ?? ''}</div>
            </Link>
          )}
        </div>
        <button
          onClick={() => { logout(); navigate('/admin/login') }}
          className={cn(
            'flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer',
            'text-slate-400 hover:text-red-400 hover:bg-red-500/10',
            !sidebarOpen && 'justify-center'
          )}
        >
          <LogOut size={16} />
          {sidebarOpen && <span>Toka</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--color-primary-950)' }}>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 64 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex flex-col shrink-0 relative"
        style={{
          backgroundColor: 'var(--color-primary-900)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center z-10 cursor-pointer"
          style={{
            backgroundColor: 'var(--color-accent-700)',
            border: '2px solid var(--color-primary-900)',
          }}
        >
          <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }} transition={{ duration: 0.3 }}>
            <ChevronRight size={12} className="text-white" />
          </motion.div>
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 lg:hidden"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed left-0 top-0 bottom-0 w-60 z-50 lg:hidden"
              style={{
                backgroundColor: 'var(--color-primary-900)',
                borderRight: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="shrink-0 h-16 flex items-center justify-between px-6"
          style={{
            backgroundColor: 'var(--color-primary-900)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden btn-ghost p-2"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <Link to="/" className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--color-muted)', backgroundColor: 'rgba(255,255,255,0.04)' }}>
              ← Rudi Tovuti
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
