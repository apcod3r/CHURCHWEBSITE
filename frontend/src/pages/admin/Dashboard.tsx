import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Newspaper, Calendar, Users, GitBranch, Radio,
  ArrowUpRight, Activity, Clock, Plus,
} from 'lucide-react'
import { useNews, useEvents, useLeaders, usePrograms, useBranches, useSermons } from '../../hooks/useContent'
import { useAuth } from '../../contexts/AuthContext'
import AnimatedNumber from '../../components/ui/AnimatedNumber'

function StatCard({
  label, value, icon: Icon, color, change, path, loading,
}: {
  label: string; value: number; icon: typeof Newspaper
  color: string; change?: string; path: string; loading?: boolean
}) {
  return (
    <Link to={path}>
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ duration: 0.2 }}
        className="card-base p-6 group cursor-pointer"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: color + '22' }}>
            <Icon size={22} style={{ color }} />
          </div>
          <ArrowUpRight size={16} style={{ color: 'var(--color-muted)' }}
            className="group-hover:text-white transition-colors" />
        </div>
        <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          {loading
            ? <span className="skeleton inline-block w-16 h-8 rounded-lg" />
            : <AnimatedNumber end={value} duration={1200} separator="," />
          }
        </div>
        <div className="text-sm mb-1" style={{ color: 'var(--color-muted)' }}>{label}</div>
        {change && <div className="text-xs text-emerald-400">{change}</div>}
      </motion.div>
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()

  const { data: news, isLoading: lNews } = useNews({ per_page: 1, include_drafts: true })
  const { data: events, isLoading: lEvents } = useEvents({ per_page: 1, include_drafts: true })
  const { data: leaders, isLoading: lLeaders } = useLeaders({ includeDrafts: true })
  const { data: programs, isLoading: lPrograms } = usePrograms({ per_page: 1, include_drafts: true })
  const { data: branches, isLoading: lBranches } = useBranches({ per_page: 1, include_drafts: true })
  const { data: sermons, isLoading: lSermons } = useSermons({ per_page: 1, include_drafts: true })

  const STATS = [
    { label: 'Habari', value: (news as any)?.total ?? 0, icon: Newspaper, color: 'var(--color-accent-500)', path: '/admin/news', loading: lNews },
    { label: 'Matukio', value: (events as any)?.total ?? 0, icon: Calendar, color: 'var(--color-gold-500)', path: '/admin/events', loading: lEvents },
    { label: 'Viongozi', value: ((leaders as any[]) ?? []).length, icon: Users, color: '#10b981', path: '/admin/leaders', loading: lLeaders },
    { label: 'Programu', value: (programs as any)?.total ?? 0, icon: Activity, color: 'var(--color-crimson-500)', path: '/admin/programs', loading: lPrograms },
    { label: 'Matawi', value: (branches as any)?.total ?? 0, icon: GitBranch, color: '#06b6d4', path: '/admin/branches', loading: lBranches },
    { label: 'Mahubiri', value: (sermons as any)?.total ?? 0, icon: Radio, color: '#8b5cf6', path: '/admin/media', loading: lSermons },
  ]

  const QUICK_LINKS = [
    { label: 'Habari Mpya', path: '/admin/news', color: 'var(--color-accent-700)' },
    { label: 'Tukio Jipya', path: '/admin/events', color: 'var(--color-gold-500)' },
    { label: 'Albamu Mpya', path: '/admin/gallery', color: '#10b981' },
    { label: 'Mahubiri Mapya', path: '/admin/media', color: '#8b5cf6' },
  ]

  return (
    <div className="max-w-7xl space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
              Karibu, {user?.name ?? 'Admin'} 👋
            </h1>
            <p style={{ color: 'var(--color-muted)' }}>
              Kanisa la Moravian Tanzania – Jimbo la Kusini Magharibi &nbsp;·&nbsp;
              {new Date().toLocaleDateString('sw-TZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-2">
            {QUICK_LINKS.map(({ label, path, color }) => (
              <Link key={path} to={path}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-80"
                style={{ backgroundColor: color }}>
                <Plus size={14} />{label}
              </Link>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {STATS.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      {/* Recent news + system status */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent news */}
        <motion.div
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 card-base p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-bold text-lg flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
              <Newspaper size={18} style={{ color: 'var(--color-accent-400)' }} />
              Habari za Hivi Karibuni
            </h2>
            <Link to="/admin/news" className="text-xs" style={{ color: 'var(--color-accent-400)' }}>Tazama Zote →</Link>
          </div>

          {lNews ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}
            </div>
          ) : ((news as any)?.items ?? []).length === 0 ? (
            <p className="text-center py-8 text-sm" style={{ color: 'var(--color-muted)' }}>
              Hakuna habari bado.{' '}
              <Link to="/admin/news" style={{ color: 'var(--color-accent-400)' }}>Ongeza ya kwanza →</Link>
            </p>
          ) : (
            <div className="space-y-3">
              {((news as any)?.items ?? []).map((item: any) => (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl transition-colors"
                  style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                    <Newspaper size={14} style={{ color: 'var(--color-accent-400)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{item.title_sw}</div>
                    <div className="text-xs flex items-center gap-2 mt-0.5" style={{ color: 'var(--color-muted)' }}>
                      <Clock size={10} />
                      {item.published_at ? new Date(item.published_at).toLocaleDateString('sw-TZ') : 'Rasimu'}
                      &nbsp;·&nbsp;{item.author}
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: item.published ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
                      color: item.published ? '#34d399' : 'var(--color-muted)',
                    }}>
                    {item.published ? 'Live' : 'Rasimu'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* System status */}
        <motion.div
          initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
          className="card-base p-6"
        >
          <h2 className="text-white font-bold text-lg mb-5" style={{ fontFamily: 'var(--font-display)' }}>
            Hali ya Mfumo
          </h2>

          <div className="space-y-3 mb-6">
            {[
              { label: 'API Server', ok: !lNews },
              { label: 'Database', ok: !lNews },
              { label: 'Auth Service', ok: !!user },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center justify-between py-1.5">
                <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{label}</span>
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${ok ? 'bg-emerald-500 animate-pulse' : 'bg-yellow-500'}`} />
                  <span className="text-xs font-medium" style={{ color: ok ? '#34d399' : '#fbbf24' }}>
                    {ok ? 'Online' : 'Inasubiri...'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/[0.06]">
            <div className="text-xs mb-3 font-semibold uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>
              Akaunti Yangu
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: 'var(--color-accent-700)' }}>
                {user?.name?.charAt(0) ?? 'A'}
              </div>
              <div>
                <div className="text-white text-sm font-medium">{user?.name}</div>
                <div className="text-xs capitalize" style={{ color: 'var(--color-accent-400)' }}>
                  {user?.role?.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Link to="/" className="text-xs px-3 py-1.5 rounded-lg transition-colors block text-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--color-muted)' }}>
              ← Rudi Tovuti
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
