export interface BilingualText {
  sw: string
  en: string
}

export interface NewsItem {
  id: string
  title: BilingualText
  excerpt: BilingualText
  content: BilingualText
  image: string
  category: string
  publishedAt: string
  author: string
  featured: boolean
  tags: string[]
}

export interface Event {
  id: string
  title: BilingualText
  description: BilingualText
  date: string
  time: string
  location: BilingualText
  image: string
  category: 'ibada' | 'programu' | 'mkutano' | 'maalum'
  featured: boolean
}

export interface Leader {
  id: string
  name: string
  role: BilingualText
  bio: BilingualText
  image: string
  email?: string
  phone?: string
  order: number
}

export interface Program {
  id: string
  title: BilingualText
  description: BilingualText
  image: string
  schedule: BilingualText
  leader: string
  category: 'kanisa' | 'jamii' | 'vijana' | 'wanawake' | 'watoto'
  featured: boolean
}

export interface Branch {
  id: string
  name: string
  location: BilingualText
  address: string
  leader: string
  phone: string
  email: string
  serviceTime: BilingualText
  mapUrl: string
  image: string
  lat: number
  lng: number
}

export interface Department {
  id: string
  name: BilingualText
  description: BilingualText
  leader: string
  leaderImage: string
  image: string
  icon: string
  activities: BilingualText[]
  contactEmail: string
  color: string
}

export interface MediaItem {
  id: string
  title: BilingualText
  description: BilingualText
  type: 'video' | 'audio' | 'photo'
  url: string
  thumbnail: string
  duration?: string
  date: string
  category: string
  featured: boolean
}

export interface Sermon {
  id: string
  title: BilingualText
  preacher: string
  date: string
  duration: string
  videoUrl?: string
  audioUrl?: string
  thumbnail: string
  series?: BilingualText
  scripture?: string
}

export interface HistoryMilestone {
  id: string
  year: number
  title: BilingualText
  description: BilingualText
  image?: string
  type: 'founding' | 'growth' | 'leadership' | 'achievement'
}

export interface GalleryAlbum {
  id: string
  title: BilingualText
  description: BilingualText
  coverImage: string
  photos: string[]
  date: string
  category: string
}

export interface User {
  id: string
  name: string
  email: string
  role: 'super_admin' | 'admin' | 'editor' | 'viewer'
  avatar?: string
  lastLogin: string
  active: boolean
}

export interface ContactFormData {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
}

export interface PrayerRequest {
  id: string
  name: string
  request: string
  isPrivate: boolean
  date: string
  status: 'pending' | 'prayed'
}

export interface AdminStats {
  totalNews: number
  totalEvents: number
  totalMembers: number
  totalBranches: number
  totalPrograms: number
  totalMedia: number
  recentActivity: ActivityLog[]
}

export interface ActivityLog {
  id: string
  action: string
  user: string
  timestamp: string
  type: 'create' | 'update' | 'delete' | 'publish'
}
