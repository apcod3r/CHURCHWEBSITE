import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard, Newspaper, Calendar, Building2, Mic, Image, Radio, Shapes, GitBranch, Users,
  Landmark, FileText, Layout, Mail, HeartHandshake, Settings, KeyRound, Menu, X, ExternalLink,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useUnreadCounts } from '../../hooks/useAdmin'
import LanguageSwitch from '../admin/LanguageSwitch'
import ProfileMenu from '../admin/ProfileMenu'
import { UndoProvider } from '../../lib/undo'

type Item = { to: string; key: string; icon: LucideIcon; count?: 'messages' | 'prayers'; adminOnly?: boolean; end?: boolean }

const GROUPS: { key: string; items: Item[] }[] = [
  { key: 'content', items: [
    { to: '/admin', key: 'home', icon: LayoutDashboard, end: true },
    { to: '/admin/news', key: 'news', icon: Newspaper },
    { to: '/admin/events', key: 'events', icon: Calendar },
    { to: '/admin/programs', key: 'programs', icon: Building2 },
    { to: '/admin/sermons', key: 'sermons', icon: Mic },
    { to: '/admin/photos', key: 'photos', icon: Image },
    { to: '/admin/live', key: 'live', icon: Radio },
  ] },
  { key: 'church', items: [
    { to: '/admin/departments', key: 'departments', icon: Shapes },
    { to: '/admin/branches', key: 'branches', icon: GitBranch },
    { to: '/admin/leaders', key: 'leaders', icon: Users },
    { to: '/admin/history', key: 'history', icon: Landmark },
    { to: '/admin/documents', key: 'documents', icon: FileText },
    { to: '/admin/front-page', key: 'frontPage', icon: Layout },
  ] },
  { key: 'messages', items: [
    { to: '/admin/messages', key: 'messages', icon: Mail, count: 'messages' },
    { to: '/admin/prayers', key: 'prayers', icon: HeartHandshake, count: 'prayers' },
  ] },
  { key: 'system', items: [
    { to: '/admin/settings', key: 'settings', icon: Settings },
    { to: '/admin/users', key: 'users', icon: KeyRound, adminOnly: true },
  ] },
]

const NARROW = 1024

function isNarrowNow() {
  return typeof window !== 'undefined' && window.innerWidth < NARROW
}

function useNarrow() {
  const [narrow, setNarrow] = useState(isNarrowNow)
  useEffect(() => {
    const onResize = () => { setNarrow(isNarrowNow()) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return narrow
}

/** The white admin: grouped sidebar (a menu button on phones), greeting, language and profile. */
export default function AdminLayout() {
  const { t } = useTranslation('admin')
  const { user } = useAuth()
  const counts = useUnreadCounts()
  const narrow = useNarrow()
  const [menuOpen, setMenuOpen] = useState(false)
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'

  return (
    <div className="a-root a-shell">
      {!narrow && <Sidebar isAdmin={isAdmin} counts={counts} />}
      {narrow && menuOpen && (
        <div className="a-side-overlay" onClick={(e) => { if (e.target === e.currentTarget) setMenuOpen(false) }}>
          <Sidebar isAdmin={isAdmin} counts={counts} onNavigate={() => setMenuOpen(false)} />
        </div>
      )}
      <div className="a-main">
        <header className="a-top">
          {narrow && (
            <button type="button" className="a-btn a-icon-btn" aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
          <div className="a-greeting">{t('nav.greeting', { name: user?.name ?? '' })}</div>
          <div className="a-top-right">
            <LanguageSwitch />
            <a href="/" target="_blank" rel="noopener noreferrer" className="a-btn a-view-site">
              <ExternalLink size={16} aria-hidden="true" /><span>{t('nav.viewSite')}</span>
            </a>
            <ProfileMenu />
          </div>
        </header>
        <main className="a-content"><UndoProvider><Outlet /></UndoProvider></main>
      </div>
    </div>
  )
}

function Sidebar({ isAdmin, counts, onNavigate }: {
  isAdmin: boolean; counts: { messages: number; prayers: number }; onNavigate?: () => void
}) {
  const { t } = useTranslation('admin')
  return (
    <nav className="a-side" aria-label={t('nav.mainMenu')}>
      <Link to="/admin" className="a-brand">
        <span className="a-brand-mark" aria-hidden="true">M</span>
        <span><span className="a-brand-name">{t('nav.brand')}</span><span className="a-brand-sub">{t('nav.panel')}</span></span>
      </Link>
      {GROUPS.map((g) => (
        <div key={g.key} className="a-side-group">
          <div className="a-side-label">{t(`nav.groups.${g.key}`)}</div>
          {g.items.filter((i) => !i.adminOnly || isAdmin).map(({ to, key, icon: Icon, count, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `a-side-link${isActive ? ' on' : ''}`}>
              <Icon size={17} aria-hidden="true" />
              <span>{t(`nav.${key}`)}</span>
              {count && counts[count] > 0 && <span className="a-count">{counts[count]}</span>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
