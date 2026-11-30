import type { ReactNode } from 'react'
import type { TFunction } from 'i18next'
import type { useBilingualForm } from '../../../hooks/useBilingualForm'
import type { PairSpec } from '../../../lib/bilingual'
import type { AdminResource } from '../../../services/admin.service'

export type Item = { id: number; [key: string]: unknown }
export type Form = ReturnType<typeof useBilingualForm>

export type FieldSpec =
  | { name: string; labelKey: string; kind: 'text' | 'email' | 'number' | 'date' | 'time'; optional?: boolean; helpKey?: string }
  | { name: string; labelKey: string; kind: 'select'; options: { value: string; labelKey: string }[] }
  | { name: string; labelKey: string; kind: 'switch' }
  | { name: string; labelKey: string; kind: 'image'; optional?: boolean }
  | { name: string; kind: 'custom'; render: (form: Form) => ReactNode }

export type SectionConfig = {
  resource: AdminResource
  /** i18n prefix in the admin namespace: title, help, add, newTitle, editTitle, confirm*, fields.* */
  ns: string
  pairs: PairSpec[]
  fields: FieldSpec[]
  visibleField: 'published' | 'is_active'
  defaults: Record<string, unknown>
  /** Fields (not language pairs) that must be filled before saving at all. */
  required?: string[]
  titleOf?: (item: Item, lang: string) => string
  metaOf?: (item: Item, t: TFunction, lang: string) => string
  imageOf?: (item: Item) => string | undefined
  featuredField?: string
  sort?: (a: Item, b: Item) => number
  /** Turns form values into what the server expects (numbers, empty dates, ...). */
  toBody?: (values: Record<string, unknown>) => Record<string, unknown>
}

