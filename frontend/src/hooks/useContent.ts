import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  newsService, eventsService, leadersService, programsService,
  branchesService, departmentsService, sermonsService, galleryService,
  contactService, usersService, mediaService,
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
export function useNews(params?: { page?: number; per_page?: number; category?: string; featured?: boolean }) {
  return useQuery({ queryKey: KEYS.news(params), queryFn: () => newsService.list(params) })
}
export function useNewsItem(id: number) {
  return useQuery({ queryKey: KEYS.newsItem(id), queryFn: () => newsService.get(id) })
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
export function useEvents(params?: { page?: number; per_page?: number }) {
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
export function useLeaders() {
  return useQuery({ queryKey: KEYS.leaders, queryFn: leadersService.list })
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
export function usePrograms(params?: { page?: number; per_page?: number }) {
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

// ── Branches ─────────────────────────────────────────────────────────────────
export function useBranches() {
  return useQuery({ queryKey: KEYS.branches, queryFn: branchesService.list })
}

// ── Departments ──────────────────────────────────────────────────────────────
export function useDepartments() {
  return useQuery({ queryKey: KEYS.departments, queryFn: departmentsService.list })
}

// ── Sermons ──────────────────────────────────────────────────────────────────
export function useSermons(params?: { page?: number; per_page?: number }) {
  return useQuery({ queryKey: KEYS.sermons(params), queryFn: () => sermonsService.list(params) })
}
export function useCreateSermon() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: sermonsService.create, onSuccess: () => qc.invalidateQueries({ queryKey: ['sermons'] }) })
}

// ── Gallery ──────────────────────────────────────────────────────────────────
export function useGallery(params?: { page?: number; per_page?: number }) {
  return useQuery({ queryKey: KEYS.gallery(params), queryFn: () => galleryService.list(params) })
}

// ── Contact ──────────────────────────────────────────────────────────────────
export function useSendMessage() {
  return useMutation({ mutationFn: contactService.sendMessage })
}
export function useSendPrayer() {
  return useMutation({ mutationFn: contactService.sendPrayer })
}
export function useContactMessages() {
  return useQuery({ queryKey: KEYS.messages, queryFn: contactService.listMessages })
}
export function usePrayerRequests() {
  return useQuery({ queryKey: KEYS.prayers, queryFn: contactService.listPrayers })
}

// ── Media ─────────────────────────────────────────────────────────────────────
export function useUploadMedia() {
  return useMutation({ mutationFn: mediaService.upload })
}

// ── Users ─────────────────────────────────────────────────────────────────────
export function useUsers() {
  return useQuery({ queryKey: KEYS.users, queryFn: usersService.list })
}
export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: usersService.create, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.users }) })
}
export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: usersService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.users }) })
}
