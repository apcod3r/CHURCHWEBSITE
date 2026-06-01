import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Newspaper, Calendar, Users, Image, GitBranch, TrendingUp,
  Plus, ArrowUpRight, Activity, Clock
} from 'lucide-react'
import { mockAdminStats } from '../../data/mockData'
import AnimatedNumber from '../../components/ui/AnimatedNumber'

const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  create: '#10b981',
  update: 'var(--color-accent-500)',
  delete: 'var(--color-crimson-500)',
  publish: 'var(--color-gold-500)',
}

function StatBox({ label, value, icon: Icon, color, change, path }: {
  label: string; value: number | string; icon: typeof Newspaper;
  color: string; change?: string; path: string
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
          {typeof value === 'number'
            ? <AnimatedNumber end={value} duration={1500} separator="," />
            : value}
        </div>
        <div className="text-sm mb-2" style={{ color: 'var(--color-muted)' }}>{label}</div>
        {change && (
          <div className="flex items-center gap-1 text-xs" style={{ color: '#10b981' }}>
            <TrendingUp size={12} />
            <span>{change}</span>
          </div>
        )}
      </motion.div>
    </Link>
  )
}

export default function Dashboard() {
  const { t } = useTranslation(['common', 'pages'])
  const stats = mockAdminStats

  const STAT_CARDS = [
    { label: 'Habari', value: stats.totalNews, icon: Newspaper, color: 'var(--color-accent-500)', change: '+3 wiki hii', path: '/admin/news' },
    { label: 'Matukio', value: stats.totalEvents, icon: Calendar, color: 'var(--color-gold-500)', change: '+1 leo', path: '/admin/events' },
    { label: 'Wanachama', value: stats.totalMembers, icon: Users, color: '#10b981', change: '+24 mwezi huu', path: '/admin/users' },
    { label: 'Matawi', value: stats.totalBranches, icon: GitBranch, color: '#06b6d4', path: '/admin/branches' },
    { label: 'Programu', value: stats.totalPrograms, icon: Activity, color: 'var(--color-crimson-500)', path: '/admin/programs' },
    { label: 'Faili za Media', value: stats.totalMedia, icon: Image, color: '#8b5cf6', change: '+12 wiki hii', path: '/admin/media' },
  ]

  const QUICK_ACTIONS = [
    { label: 'Ongeza Habari', path: '/admin/news/new', color: 'var(--color-accent-600)' },
    { label: 'Ongeza Tukio', path: '/admin/events/new', color: 'var(--color-gold-500)' },
    { label: 'Pakia Media', path: '/admin/media', color: '#10b981' },
    { label: 'Ongeza Kiongozi', path: '/admin/leaders/new', color: 'var(--color-crimson-500)' },
  ]

  return (
    <div className="max-w-7xl">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:admin.welcome')} 👋
            </h1>
            <p style={{ color: 'var(--color-muted)' }}>
              {new Date().toLocaleDateString('sw-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-3">
            {QUICK_ACTIONS.map(({ label, path, color }) => (
              <Link key={path} to={path}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: color }}>
                <Plus size={16} />
                <span className="hidden sm:block">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
          >
            <StatBox {...card} />
          </motion.div>
        ))}
      </div>

      {/* Recent activity + Quick links */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Activity log */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="lg:col-span-2 card-base p-6"
        >
          <h2 className="text-white font-bold text-lg mb-5 flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
            <Activity size={18} style={{ color: 'var(--color-accent-400)' }} />
            {t('pages:admin.recentActivity')}
          </h2>
          <div className="space-y-4">
            {stats.recentActivity.map((log) => (
              <div key={log.id} className="flex items-start gap-4 pb-4 border-b border-white/[0.05] last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: ACTIVITY_TYPE_COLORS[log.type] + '22' }}>
                  <div className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: ACTIVITY_TYPE_COLORS[log.type] }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{log.action}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                    na {log.user}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs shrink-0" style={{ color: 'var(--color-surface-500)' }}>
                  <Clock size={11} />
                  <span>{log.timestamp.split(' ')[1]}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick content stats */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="card-base p-6"
        >
          <h2 className="text-white font-bold text-lg mb-5" style={{ fontFamily: 'var(--font-display)' }}>
            Hali ya Maudhui
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Habari Zilizochapishwa', value: 18, total: stats.totalNews, color: 'var(--color-accent-500)' },
              { label: 'Matukio Yanayokuja', value: 8, total: stats.totalEvents, color: 'var(--color-gold-500)' },
              { label: 'Picha Zilizopakiwa', value: 142, total: stats.totalMedia, color: '#10b981' },
              { label: 'Matawi Amilifu', value: 4, total: stats.totalBranches, color: '#06b6d4' },
            ].map(({ label, value, total, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span style={{ color: 'var(--color-muted)' }}>{label}</span>
                  <span className="text-white font-medium">{value}/{total}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(value / total) * 100}%` }}
                    transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* System status */}
          <div className="mt-6 pt-6 border-t border-white/[0.06]">
            <h3 className="text-white font-semibold text-sm mb-3">Hali ya Mfumo</h3>
            {[
              { label: 'API Server', status: 'Online' },
              { label: 'Database', status: 'Online' },
              { label: 'Media Storage', status: 'Online' },
            ].map(({ label, status }) => (
              <div key={label} className="flex items-center justify-between py-1.5">
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>{label}</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs text-emerald-400 font-medium">{status}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
