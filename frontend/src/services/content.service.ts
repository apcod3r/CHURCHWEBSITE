import { api } from './api'

export interface PaginatedResponse<T> {
  total: number
  page: number
  per_page: number
  pages: number
  items: T[]
}

// ── Generic paginated fetch ──────────────────────────────────────────────────
// ── Translation ──────────────────────────────────────────────────────────────
export async function translateText(text: string, source = 'sw', target = 'en'): Promise<string> {
  const { data } = await api.post<{ translated: string }>('/translate', { text, source, target })
  return data.translated
}

// ── Generic paginated fetch ──────────────────────────────────────────────────
async function getList<T>(
  endpoint: string,
  params?: Record<string, unknown>
): Promise<PaginatedResponse<T>> {
  const { data } = await api.get<PaginatedResponse<T>>(endpoint, { params })
  return data
}

async function getOne<T>(endpoint: string, id: number): Promise<T> {
  const { data } = await api.get<T>(`${endpoint}/${id}`)
  return data
}

async function create<T>(endpoint: string, payload: unknown): Promise<T> {
  const { data } = await api.post<T>(endpoint, payload)
  return data
}

async function update<T>(endpoint: string, id: number, payload: unknown): Promise<T> {
  const { data } = await api.patch<T>(`${endpoint}/${id}`, payload)
  return data
}

async function remove(endpoint: string, id: number): Promise<void> {
  await api.delete(`${endpoint}/${id}`)
}

// ── News ─────────────────────────────────────────────────────────────────────
export const newsService = {
  list: (p?: { page?: number; per_page?: number; category?: string; featured?: boolean; include_drafts?: boolean }) =>
    getList('/news', p),
  get: (id: number) => getOne('/news', id),
  create: (body: unknown) => create('/news', body),
  update: (id: number, body: unknown) => update('/news', id, body),
  remove: (id: number) => remove('/news', id),
}

// ── Events ───────────────────────────────────────────────────────────────────
export const eventsService = {
  list: (p?: { page?: number; per_page?: number; include_drafts?: boolean; upcoming?: boolean }) => getList('/events', p),
  get: (id: number) => getOne('/events', id),
  create: (body: unknown) => create('/events', body),
  update: (id: number, body: unknown) => update('/events', id, body),
  remove: (id: number) => remove('/events', id),
}

// ── History timeline ─────────────────────────────────────────────────────────
export const historyService = {
  /** Plain list, ordered by the server. include_drafts only works for signed-in staff. */
  list: (p?: { include_drafts?: boolean }) =>
    api.get('/history/', { params: p }).then((r) => r.data) as Promise<unknown[]>,
  create: (body: unknown) => create('/history', body),
  update: (id: number, body: unknown) => update('/history', id, body),
  remove: (id: number) => remove('/history', id),
}

// ── Site settings (contacts, links, live TV/radio) ──────────────────────────
export const siteSettingsService = {
  get: () => api.get('/site-settings').then((r) => r.data) as Promise<Record<string, unknown>>,
  update: (body: Record<string, unknown>) =>
    api.put('/site-settings', body).then((r) => r.data) as Promise<Record<string, unknown>>,
}

// ── Documents (constitution, policies) ───────────────────────────────────────
export const documentsService = {
  /** include_drafts only works for signed-in staff; the server ignores it otherwise. */
  list: (p?: { include_drafts?: boolean }) =>
    api.get('/documents/', { params: p }).then((r) => r.data) as Promise<unknown[]>,
  create: (body: unknown) => create('/documents', body),
  update: (id: number, body: unknown) => update('/documents', id, body),
  remove: (id: number) => remove('/documents', id),
}

// ── Leaders ──────────────────────────────────────────────────────────────────
export const leadersService = {
  /** include_drafts only works for signed-in staff; the server ignores it otherwise. */
  list: (p?: { include_drafts?: boolean }) =>
    api.get('/leaders/', { params: p }).then((r) => r.data) as Promise<unknown[]>,
  get: (id: number) => getOne('/leaders', id),
  create: (body: unknown) => create('/leaders', body),
  update: (id: number, body: unknown) => update('/leaders', id, body),
  remove: (id: number) => remove('/leaders', id),
}

// ── Programs ─────────────────────────────────────────────────────────────────
export const programsService = {
  list: (p?: { page?: number; per_page?: number; include_drafts?: boolean }) => getList('/programs', p),
  get: (id: number) => getOne('/programs', id),
  create: (body: unknown) => create('/programs', body),
  update: (id: number, body: unknown) => update('/programs', id, body),
  remove: (id: number) => remove('/programs', id),
}

// ── Branches ─────────────────────────────────────────────────────────────────
export const branchesService = {
  list: (p?: { page?: number; per_page?: number; include_drafts?: boolean }) => getList('/branches', p),
  get: (id: number) => getOne('/branches', id),
  create: (body: unknown) => create('/branches', body),
  update: (id: number, body: unknown) => update('/branches', id, body),
  remove: (id: number) => remove('/branches', id),
}

// ── Departments ──────────────────────────────────────────────────────────────
export const departmentsService = {
  list: (p?: { include_drafts?: boolean }) =>
    api.get('/departments/', { params: p }).then((r) => r.data) as Promise<unknown[]>,
  get: (id: number) => getOne('/departments', id),
  create: (body: unknown) => create('/departments', body),
  update: (id: number, body: unknown) => update('/departments', id, body),
  remove: (id: number) => remove('/departments', id),
}

// ── Sermons ──────────────────────────────────────────────────────────────────
export const sermonsService = {
  list: (p?: { page?: number; per_page?: number; include_drafts?: boolean }) => getList('/sermons', p),
  get: (id: number) => getOne('/sermons', id),
  create: (body: unknown) => create('/sermons', body),
  update: (id: number, body: unknown) => update('/sermons', id, body),
  remove: (id: number) => remove('/sermons', id),
}

// ── Gallery ──────────────────────────────────────────────────────────────────
export const galleryService = {
  list: (p?: { page?: number; per_page?: number; include_drafts?: boolean }) => getList('/gallery', p),
  get: (id: number) => getOne('/gallery', id),
  create: (body: unknown) => create('/gallery', body),
  update: (id: number, body: unknown) => update('/gallery', id, body),
  remove: (id: number) => remove('/gallery', id),
}

// ── Contact ──────────────────────────────────────────────────────────────────
export const contactService = {
  sendMessage: (body: unknown) => api.post('/contact/message', body).then((r) => r.data),
  sendPrayer: (body: unknown) => api.post('/contact/prayer', body).then((r) => r.data),
  listMessages: () => api.get('/contact/messages').then((r) => r.data),
  listPrayers: () => api.get('/contact/prayers').then((r) => r.data),
  updateMessage: (id: number, body: { is_read: boolean }) =>
    api.patch(`/contact/messages/${id}`, body).then((r) => r.data),
  removeMessage: (id: number) => api.delete(`/contact/messages/${id}`).then((r) => r.data),
  updatePrayer: (id: number, body: { status: 'pending' | 'prayed' }) =>
    api.patch(`/contact/prayers/${id}`, body).then((r) => r.data),
  removePrayer: (id: number) => api.delete(`/contact/prayers/${id}`).then((r) => r.data),
}

// ── Media upload ─────────────────────────────────────────────────────────────
export const mediaService = {
  upload: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ filename: string; url: string; size: number }>(
      '/media/upload',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    ).then((r) => r.data)
  },
  delete: (filename: string) => api.delete(`/media/files/${filename}`),
}

// ── Users (admin only) ───────────────────────────────────────────────────────
export const usersService = {
  list: () => api.get('/users').then((r) => r.data),
  create: (body: unknown) => create('/users', body),
  update: (id: number, body: unknown) => update('/users', id, body),
  remove: (id: number) => remove('/users', id),
  /** An admin sets a new password for a staff member who forgot theirs. */
  setPassword: (id: number, newPassword: string) =>
    api.put(`/users/${id}/password`, { new_password: newPassword }).then((r) => r.data),
}

// ── Hero settings ─────────────────────────────────────────────────────────────
export const heroService = {
  get: () => api.get('/hero').then((r) => r.data),
  update: (body: unknown) => api.put('/hero', body).then((r) => r.data),
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ url: string; filename: string }>(
      '/hero/images',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    ).then((r) => r.data)
  },
  deleteImage: (filename: string) => api.delete(`/hero/images/${filename}`),
}

// ── Daily verses ──────────────────────────────────────────────────────────────
export const verseService = {
  list: (p?: { page?: number; per_page?: number }) => getList('/verses', p),
  create: (body: unknown) => create('/verses', body),
  update: (id: number, body: unknown) => api.put(`/verses/${id}`, body).then((r) => r.data),
  remove: (id: number) => remove('/verses', id),
}
