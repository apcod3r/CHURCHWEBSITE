import { useState } from 'react'
import { Users, Mail, Phone } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, Toggle, BilingualRow, RowActions, ImageUpload,
} from '../../../components/admin/AdminModal'
import { useLeaders, useCreateLeader, useUpdateLeader, useDeleteLeader } from '../../../hooks/useContent'

const EMPTY = {
  name: '', role_sw: '', role_en: '', bio_sw: '', bio_en: '',
  email: '', phone: '', sort_order: 0, is_active: true, is_former: false, image: '',
}

export default function LeadersAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY })

  // Staff see hidden and former leaders too
  const { data: leaders, isLoading, isError } = useLeaders({ includeDrafts: true })
  const create = useCreateLeader()
  const update = useUpdateLeader(editId ?? 0)
  const del = useDeleteLeader()

  const items = ((leaders as any[]) ?? [])
    .filter(l => !search || l.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  const f = (k: keyof typeof form) => (v: string | boolean | number) =>
    setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      name: item.name ?? '', role_sw: item.role_sw ?? '', role_en: item.role_en ?? '',
      bio_sw: item.bio_sw ?? '', bio_en: item.bio_en ?? '',
      email: item.email ?? '', phone: item.phone ?? '',
      sort_order: item.sort_order ?? 0, is_active: item.is_active ?? true,
      is_former: item.is_former ?? false, image: item.image ?? '',
    })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name) return toast.error('Jina linahitajika')
    try {
      editId ? await update.mutateAsync(form) : await create.mutateAsync(form)
      toast.success(editId ? 'Kiongozi amesasishwa.' : 'Kiongozi ameongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
  }

  async function handleDelete(id: number) {
    if (!confirm('Futa kiongozi huyu?')) return
    try { await del.mutateAsync(id); toast.success('Imefutwa.') }
    catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Viongozi wa Jimbo"
        addLabel="Ongeza Kiongozi"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta kiongozi...' }}
        emptyIcon={<Users size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna viongozi bado"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any, i: number) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card-base p-5"
            >
              {/* Avatar + name */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shrink-0"
                  style={{ background: 'linear-gradient(135deg, var(--color-accent-800), var(--color-accent-600))' }}>
                  {item.name?.charAt(0) ?? '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-semibold truncate">{item.name}</div>
                  <div className="text-sm truncate" style={{ color: 'var(--color-accent-400)' }}>{item.role_sw}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: item.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)', color: item.is_active ? '#34d399' : 'var(--color-muted)' }}>
                      #{item.sort_order} · {item.is_active ? 'Amilifu' : 'Amezimwa'}
                    </span>
                    {item.is_former && (
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: 'var(--color-gold-500)' }}>
                        Wa zamani
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-1.5 mb-4">
                {item.email && (
                  <div className="flex items-center gap-2 text-xs truncate" style={{ color: 'var(--color-muted)' }}>
                    <Mail size={11} style={{ color: 'var(--color-accent-400)', flexShrink: 0 }} />
                    {item.email}
                  </div>
                )}
                {item.phone && (
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                    <Phone size={11} style={{ color: 'var(--color-accent-400)' }} />
                    {item.phone}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                <RowActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? 'Hariri Kiongozi' : 'Ongeza Kiongozi Mpya'}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending} wide>

        <FormField label="Jina Kamili *">
          <TextInput value={form.name} onChange={f('name') as (v: string) => void} placeholder="Jina la kiongozi" />
        </FormField>

        <BilingualRow labelSw="Cheo (SW)" labelEn="Role (EN)"
          sw={form.role_sw} en={form.role_en}
          onSwChange={f('role_sw')} onEnChange={f('role_en')} placeholder="Cheo" />

        <BilingualRow labelSw="Wasifu (SW)" labelEn="Biography (EN)"
          sw={form.bio_sw} en={form.bio_en}
          onSwChange={f('bio_sw')} onEnChange={f('bio_en')} placeholder="Wasifu..." area rows={4} />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Barua Pepe">
            <TextInput value={form.email} onChange={f('email') as (v: string) => void} type="email" placeholder="email@example.com" />
          </FormField>
          <FormField label="Simu">
            <TextInput value={form.phone} onChange={f('phone') as (v: string) => void} placeholder="+255 ..." />
          </FormField>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Nambari ya Mpangilio">
            <TextInput value={String(form.sort_order)} onChange={v => f('sort_order')(Number(v))} type="number" placeholder="0" />
          </FormField>
        </div>
        <ImageUpload label="Picha ya Kiongozi" value={form.image} onChange={f('image') as (v: string) => void} />

        <Toggle value={form.is_active} onChange={f('is_active') as (v: boolean) => void} label="Kiongozi amilifu" />
        <Toggle value={form.is_former} onChange={f('is_former') as (v: boolean) => void}
          label="Kiongozi wa zamani – onyesha kwenye ukurasa wa Historia" />
      </AdminModal>
    </>
  )
}
