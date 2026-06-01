import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  Plus, Edit2, Trash2, Eye, Search,
  ArrowLeft, Save, X
} from 'lucide-react'
import { mockNews } from '../../data/mockData'
import type { Language } from '../../i18n'

type EditorMode = 'list' | 'edit' | 'new'

export default function ContentEditor({ type = 'news' }: { type?: string }) {
  const { i18n } = useTranslation()
  const lang = i18n.language as Language
  const [mode, setMode] = useState<EditorMode>('list')
  const [search, setSearch] = useState('')
  const [editForm, setEditForm] = useState({
    title_sw: '', title_en: '', content_sw: '', content_en: '',
    category: '', author: '', published: false,
  })

  const TYPE_LABELS: Record<string, string> = {
    news: 'Habari', events: 'Matukio', programs: 'Programu',
    leaders: 'Viongozi', branches: 'Matawi', media: 'Media',
  }

  const filtered = mockNews.filter(n =>
    search === '' ||
    n.title[lang].toLowerCase().includes(search.toLowerCase())
  )

  if (mode === 'edit' || mode === 'new') {
    return (
      <div className="max-w-4xl">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setMode('list')} className="btn-ghost flex items-center gap-2">
            <ArrowLeft size={16} /> Rudi
          </button>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
            {mode === 'new' ? `Ongeza ${TYPE_LABELS[type] ?? type}` : `Hariri ${TYPE_LABELS[type] ?? type}`}
          </h1>
        </div>

        <div className="space-y-6">
          {/* Bilingual title inputs */}
          <div className="card-base p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="tag">Kichwa cha Habari</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-5">
              <LabeledInput
                label="🇹🇿 Kiswahili"
                value={editForm.title_sw}
                onChange={v => setEditForm(f => ({ ...f, title_sw: v }))}
                placeholder="Andika kichwa kwa Kiswahili..."
              />
              <LabeledInput
                label="🇬🇧 English"
                value={editForm.title_en}
                onChange={v => setEditForm(f => ({ ...f, title_en: v }))}
                placeholder="Write title in English..."
              />
            </div>
          </div>

          {/* Content editors */}
          <div className="card-base p-6">
            <h3 className="text-white font-semibold mb-4">
              <span className="tag">Maudhui</span>
            </h3>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                  🇹🇿 Maudhui kwa Kiswahili
                </label>
                <textarea
                  value={editForm.content_sw}
                  onChange={e => setEditForm(f => ({ ...f, content_sw: e.target.value }))}
                  rows={8}
                  placeholder="Andika maudhui kamili kwa Kiswahili..."
                  className="w-full px-4 py-3 rounded-xl text-sm text-white resize-none outline-none transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                    fontFamily: 'var(--font-body)',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                  🇬🇧 Content in English
                </label>
                <textarea
                  value={editForm.content_en}
                  onChange={e => setEditForm(f => ({ ...f, content_en: e.target.value }))}
                  rows={8}
                  placeholder="Write full content in English..."
                  className="w-full px-4 py-3 rounded-xl text-sm text-white resize-none outline-none transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                />
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className="card-base p-6">
            <h3 className="text-white font-semibold mb-4">
              <span className="tag">Maelezo ya Ziada</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-5">
              <LabeledInput
                label="Kategoria"
                value={editForm.category}
                onChange={v => setEditForm(f => ({ ...f, category: v }))}
                placeholder="e.g. matukio, vijana..."
              />
              <LabeledInput
                label="Mwandishi"
                value={editForm.author}
                onChange={v => setEditForm(f => ({ ...f, author: v }))}
                placeholder="Jina la mwandishi..."
              />
            </div>
            {/* Publish toggle */}
            <div className="flex items-center gap-4 mt-5 pt-5 border-t border-white/[0.06]">
              <button
                onClick={() => setEditForm(f => ({ ...f, published: !f.published }))}
                className="relative w-12 h-6 rounded-full transition-all duration-300 cursor-pointer"
                style={{ backgroundColor: editForm.published ? 'var(--color-accent-600)' : 'rgba(255,255,255,0.15)' }}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${editForm.published ? 'left-7' : 'left-1'}`} />
              </button>
              <div>
                <div className="text-white text-sm font-medium">
                  {editForm.published ? 'Imechapishwa' : 'Rasimu'}
                </div>
                <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {editForm.published ? 'Maudhui yanaonekana kwa umma' : 'Bado haijachapishwa'}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button className="btn-primary flex items-center gap-2">
              <Save size={16} />
              <span>Hifadhi</span>
            </button>
            <button className="btn-outline flex items-center gap-2">
              <Eye size={16} />
              <span>Angalia</span>
            </button>
            <button onClick={() => setMode('list')} className="btn-ghost flex items-center gap-2">
              <X size={16} />
              <span>Ghairi</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
          {TYPE_LABELS[type] ?? type}
        </h1>
        <button onClick={() => setMode('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          <span>Ongeza {TYPE_LABELS[type] ?? type}</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-muted)' }} />
        <input
          type="text"
          placeholder="Tafuta..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full max-w-sm pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
          style={{
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'white',
          }}
        />
      </div>

      {/* Table */}
      <div className="card-base overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Kichwa', 'Kategoria', 'Mwandishi', 'Tarehe', 'Hali', 'Vitendo'].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="group transition-colors duration-150"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}
                >
                  <td className="px-5 py-4">
                    <div className="text-white text-sm font-medium max-w-[220px] truncate">
                      {item.title[lang]}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="tag text-[11px]">{item.category}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{item.author}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                      {new Date(item.publishedAt).toLocaleDateString('sw-KE')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${item.featured ? 'text-emerald-400' : 'text-slate-400'}`}
                      style={{ backgroundColor: item.featured ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)' }}>
                      <span className={`w-1.5 h-1.5 rounded-full ${item.featured ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                      {item.featured ? 'Imechapishwa' : 'Rasimu'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setMode('edit')}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 cursor-pointer"
                        style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(124,58,237,0.2)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)')}>
                        <Edit2 size={14} style={{ color: 'var(--color-accent-400)' }} />
                      </button>
                      <button
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 cursor-pointer"
                        style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.2)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)')}>
                        <Trash2 size={14} style={{ color: 'var(--color-crimson-500)' }} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center" style={{ color: 'var(--color-muted)' }}>
            Hakuna matokeo yaliyopatikana.
          </div>
        )}
      </div>
    </div>
  )
}

function LabeledInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
        style={{
          backgroundColor: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'white',
        }}
        onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
        onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
      />
    </div>
  )
}
