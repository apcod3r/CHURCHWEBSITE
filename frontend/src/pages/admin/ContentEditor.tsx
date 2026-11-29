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
import SettingsAdmin from './sections/SettingsAdmin'
import DepartmentsAdmin from './sections/DepartmentsAdmin'
import InboxAdmin from './sections/InboxAdmin'
import AccountAdmin from './sections/AccountAdmin'
import DocumentsAdmin from './sections/DocumentsAdmin'

interface ContentEditorProps {
  type: string
}

export default function ContentEditor({ type }: ContentEditorProps) {
  switch (type) {
    case 'news':     return <NewsAdmin />
    case 'events':   return <EventsAdmin />
    case 'leaders':  return <LeadersAdmin />
    case 'history':  return <HistoryAdmin />
    case 'departments': return <DepartmentsAdmin />
    case 'inbox':    return <InboxAdmin />
    case 'account':  return <AccountAdmin />
    case 'documents': return <DocumentsAdmin />
    case 'programs': return <ProgramsAdmin />
    case 'branches': return <BranchesAdmin />
    case 'media':    return <MediaAdmin />
    case 'gallery':  return <GalleryAdmin />
    case 'users':    return <UsersAdmin />
    case 'hero':     return <HeroAdmin />
    case 'settings': return <SettingsAdmin />
    default:         return <div className="text-white p-8">Sehemu hii haijatekelezwa bado.</div>
  }
}
