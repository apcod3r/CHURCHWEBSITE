import NewsAdmin from './sections/NewsAdmin'
import EventsAdmin from './sections/EventsAdmin'
import LeadersAdmin from './sections/LeadersAdmin'
import ProgramsAdmin from './sections/ProgramsAdmin'
import BranchesAdmin from './sections/BranchesAdmin'
import MediaAdmin from './sections/MediaAdmin'
import GalleryAdmin from './sections/GalleryAdmin'
import UsersAdmin from './sections/UsersAdmin'
import HeroAdmin from './sections/HeroAdmin'
import HistoryAdmin from './sections/HistoryAdmin'

interface ContentEditorProps {
  type: string
}

export default function ContentEditor({ type }: ContentEditorProps) {
  switch (type) {
    case 'news':     return <NewsAdmin />
    case 'events':   return <EventsAdmin />
    case 'leaders':  return <LeadersAdmin />
    case 'history':  return <HistoryAdmin />
    case 'programs': return <ProgramsAdmin />
    case 'branches': return <BranchesAdmin />
    case 'media':    return <MediaAdmin />
    case 'gallery':  return <GalleryAdmin />
    case 'users':    return <UsersAdmin />
    case 'hero':     return <HeroAdmin />
    case 'settings': return <SettingsPlaceholder />
    default:         return <div className="text-white p-8">Sehemu hii haijatekelezwa bado.</div>
  }
}

function SettingsPlaceholder() {
  return (
    <div className="max-w-2xl card-base p-10 text-center">
      <div className="text-4xl mb-4">⚙️</div>
      <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
        Mipangilio ya Mfumo
      </h2>
      <p style={{ color: 'var(--color-muted)' }}>
        Sehemu hii itakamilishwa katika toleo lijalo. Mipangilio ya kanisa, mada ya tovuti,
        na mipangilio ya media itapatikana hapa.
      </p>
    </div>
  )
}
