import { api } from './api'

/** Every kind of content the admin manages, by its address on the server. */
export type AdminResource =
  | 'news' | 'events' | 'sermons' | 'programs' | 'gallery'
  | 'leaders' | 'branches' | 'departments' | 'history' | 'documents'

const PER_PAGE = 50

type Paged<T> = { items: T[]; pages?: number }

/** Staff see drafts and hidden items, all pages at once, as one list. */
export const adminService = {
  async list<T = Record<string, unknown>>(r: AdminResource): Promise<T[]> {
    const all: T[] = []
    for (let page = 1; ; page++) {
      const { data } = await api.get<Paged<T> | T[]>(`/${r}/`, { params: { include_drafts: true, per_page: PER_PAGE, page } })
      if (Array.isArray(data)) return data
      all.push(...data.items)
      if (!data.pages || page >= data.pages) return all
    }
  },
  async get<T = Record<string, unknown>>(r: AdminResource, id: number): Promise<T> {
    const { data } = await api.get<T>(`/${r}/${id}`)
    return data
  },
  async save<T = Record<string, unknown>>(r: AdminResource, id: number | null, body: unknown): Promise<T> {
    const { data } = id === null ? await api.post<T>(`/${r}/`, body) : await api.patch<T>(`/${r}/${id}`, body)
    return data
  },
  async remove(r: AdminResource, id: number): Promise<void> {
    await api.delete(`/${r}/${id}`)
  },
}
