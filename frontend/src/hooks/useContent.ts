import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  newsService, eventsService, leadersService, historyService, siteSettingsService, documentsService, programsService,
  branchesService, departmentsService, sermonsService, galleryService,
  contactService, usersService, mediaService, heroService, verseService,
} from '../services/content.service'

// ── Query keys ────────────────────────────────────────────────────────────────
export const KEYS = {
  news: (p?: object) => ['news', p] as const,
  newsItem: (id: number) => ['news', id] as const,
  events: (p?: object) => ['events', p] as const,
  leaders: ['leaders'] as const,
  programs: (p?: object) => ['programs', p] as const,
  branches: ['branches'] as const,
  departments: ['departments'] as const,
  sermons: (p?: object) => ['sermons', p] as const,
  gallery: (p?: object) => ['gallery', p] as const,
  users: ['users'] as const,
  messages: ['contact-messages'] as const,
  prayers: ['prayer-requests'] as const,
}

// ── News ─────────────────────────────────────────────────────────────────────
export function useNews(params?: { page?: number; per_page?: number; category?: string; featured?: boolean; include_drafts?: boolean }) {
  return useQuery({ queryKey: KEYS.news(params), queryFn: () => newsService.list(params) })
}
export function useNewsItem(id: number) {
  return useQuery({
    queryKey: KEYS.newsItem(id),
    queryFn: () => newsService.get(id),
    enabled: Number.isInteger(id) && id > 0,
    // 404 means the article doesn't exist: no point retrying it
    retry: (count, error) => (error as { response?: { status?: number } })?.response?.status !== 404 && count < 2,
  })
}
export function useCreateNews() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: newsService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  })
}
export function useUpdateNews(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: unknown) => newsService.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  })
}
export function useDeleteNews() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: newsService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  })
}

// ── Events ───────────────────────────────────────────────────────────────────
export function useEvents(params?: { page?: number; per_page?: number; include_drafts?: boolean; upcoming?: boolean }) {
  return useQuery({ queryKey: KEYS.events(params), queryFn: () => eventsService.list(params) })
}
export function useCreateEvent() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: eventsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }) })
}
export function useUpdateEvent(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => eventsService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }) })
}
export function useDeleteEvent() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: eventsService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }) })
}

// ── Leaders ──────────────────────────────────────────────────────────────────
export function useLeaders(opts?: { includeDrafts?: boolean }) {
  const includeDrafts = opts?.includeDrafts ?? false
  return useQuery({
    queryKey: [...KEYS.leaders, includeDrafts],
    queryFn: () => leadersService.list(includeDrafts ? { include_drafts: true } : undefined),
  })
}
export function useCreateLeader() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: leadersService.create, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.leaders }) })
}
export function useUpdateLeader(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => leadersService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.leaders }) })
}
export function useDeleteLeader() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: leadersService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.leaders }) })
}

// ── Programs ─────────────────────────────────────────────────────────────────
export function usePrograms(params?: { page?: number; per_page?: number; include_drafts?: boolean }) {
  return useQuery({ queryKey: KEYS.programs(params), queryFn: () => programsService.list(params) })
}
export function useCreateProgram() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: programsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }) })
}
export function useUpdateProgram(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => programsService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }) })
}
export function useDeleteProgram() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: programsService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }) })
}

// ── Branches ─────────────────────────────────────────────────────────────────
export function useBranches(params?: { page?: number; per_page?: number; include_drafts?: boolean }) {
  return useQuery({ queryKey: [...KEYS.branches, params], queryFn: () => branchesService.list(params) })
}
export function useCreateBranch() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: branchesService.create, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.branches }) })
}
export function useUpdateBranch(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => branchesService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.branches }) })
}
export function useDeleteBranch() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: branchesService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.branches }) })
}

// ── Departments ──────────────────────────────────────────────────────────────
export function useDepartments(opts?: { includeDrafts?: boolean }) {
  const includeDrafts = opts?.includeDrafts ?? false
  return useQuery({
    queryKey: [...KEYS.departments, includeDrafts],
    queryFn: () => departmentsService.list(includeDrafts ? { include_drafts: true } : undefined),
  })
}
export function useCreateDepartment() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: departmentsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.departments }) })
}
export function useUpdateDepartment(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => departmentsService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.departments }) })
}
export function useDeleteDepartment() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: departmentsService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.departments }) })
}

// ── Sermons ──────────────────────────────────────────────────────────────────
export function useSermons(params?: { page?: number; per_page?: number; include_drafts?: boolean }) {
  return useQuery({ queryKey: KEYS.sermons(params), queryFn: () => sermonsService.list(params) })
}
export function useCreateSermon() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: sermonsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['sermons'] }) })
}
export function useUpdateSermon(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => sermonsService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['sermons'] }) })
}
export function useDeleteSermon() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: sermonsService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['sermons'] }) })
}

// ── Gallery ──────────────────────────────────────────────────────────────────
export function useGallery(params?: { page?: number; per_page?: number; include_drafts?: boolean }) {
  return useQuery({ queryKey: KEYS.gallery(params), queryFn: () => galleryService.list(params) })
}
export function useCreateAlbum() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: galleryService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }) })
}
export function useUpdateAlbum(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => galleryService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }) })
}
export function useDeleteAlbum() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: galleryService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }) })
}

// ── Contact ──────────────────────────────────────────────────────────────────
export function useSendMessage() {
  return useMutation({ mutationFn: contactService.sendMessage })
}
export function useSendPrayer() {
  return useMutation({ mutationFn: contactService.sendPrayer })
}
export function useContactMessages() {
  return useQuery({ queryKey: KEYS.messages, queryFn: contactService.listMessages, refetchInterval: 60_000 })
}
export function usePrayerRequests() {
  return useQuery({ queryKey: KEYS.prayers, queryFn: contactService.listPrayers, refetchInterval: 60_000 })
}

// ── Media ─────────────────────────────────────────────────────────────────────
export function useUploadMedia() {
  return useMutation({ mutationFn: mediaService.upload })
}
export function useDeleteMedia() {
  return useMutation({ mutationFn: mediaService.delete })
}

// ── Hero settings ─────────────────────────────────────────────────────────────
export function useHeroSettings() {
  return useQuery({ queryKey: ['hero'], queryFn: heroService.get, staleTime: 60_000 })
}
export function useUpdateHeroSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: heroService.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hero'] }),
  })
}

// ── Daily verses ──────────────────────────────────────────────────────────────
export function useVerses(params?: { page?: number; per_page?: number }) {
  return useQuery({ queryKey: ['verses', params], queryFn: () => verseService.list(params) })
}
export function useCreateVerse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: verseService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['verses'] }),
  })
}
export function useUpdateVerse(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (b: unknown) => verseService.update(id, b),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['verses'] }),
  })
}
export function useDeleteVerse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: verseService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['verses'] }),
  })
}

// ── Users ─────────────────────────────────────────────────────────────────────
export function useUsers() {
  return useQuery({ queryKey: KEYS.users, queryFn: usersService.list })
}
export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: usersService.create, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.users }) })
}
export function useUpdateUser(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => usersService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.users }) })
}
export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: usersService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.users }) })
}

// ── History timeline ─────────────────────────────────────────────────────────
export function useHistory(opts?: { includeDrafts?: boolean }) {
  const includeDrafts = opts?.includeDrafts ?? false
  return useQuery({
    queryKey: ['history', includeDrafts],
    queryFn: () => historyService.list(includeDrafts ? { include_drafts: true } : undefined),
  })
}
export function useCreateHistory() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: historyService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['history'] }) })
}
export function useUpdateHistory(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => historyService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['history'] }) })
}
export function useDeleteHistory() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: historyService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['history'] }) })
}

// ── Site settings ────────────────────────────────────────────────────────────
export function useSiteSettings() {
  return useQuery({ queryKey: ['site-settings'], queryFn: siteSettingsService.get, staleTime: 5 * 60 * 1000 })
}
export function useUpdateSiteSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: siteSettingsService.update,
    onSuccess: (data) => qc.setQueryData(['site-settings'], data),
  })
}

// ── Inbox (contact messages and prayer requests) ─────────────────────────────
export function useUpdateMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, is_read }: { id: number; is_read: boolean }) => contactService.updateMessage(id, { is_read }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.messages }),
  })
}
export function useDeleteMessage() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: contactService.removeMessage, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.messages }) })
}
export function useUpdatePrayer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'pending' | 'prayed' }) => contactService.updatePrayer(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.prayers }),
  })
}
export function useDeletePrayer() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: contactService.removePrayer, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.prayers }) })
}

// ── Documents ────────────────────────────────────────────────────────────────
export function useDocuments(opts?: { includeDrafts?: boolean }) {
  const includeDrafts = opts?.includeDrafts ?? false
  return useQuery({
    queryKey: ['documents', includeDrafts],
    queryFn: () => documentsService.list(includeDrafts ? { include_drafts: true } : undefined),
  })
}
export function useCreateDocument() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: documentsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }) })
}
export function useUpdateDocument(id: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: unknown) => documentsService.update(id, b), onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }) })
}
export function useDeleteDocument() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: documentsService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }) })
}
