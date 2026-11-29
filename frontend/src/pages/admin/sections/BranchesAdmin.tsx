import { useState } from 'react'
import { GitBranch, MapPin, Phone, Mail, Clock, User } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, Toggle, BilingualRow, RowActions,
} from '../../../components/admin/AdminModal'
import { useBranches } from '../../../hooks/useContent'
import { branchesService } from '../../../services/content.service'
import { useQueryClient } from '@tanstack/react-query'
import { KEYS } from '../../../hooks/useContent'

const EMPTY = {
  name: '', location_sw: '', location_en: '', address: '',
  leader: '', phone: '', email: '',
  service_time_sw: '', service_time_en: '',
  map_url: '', image: '', lat: '', lng: '', is_active: true,
}

export default function BranchesAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)

  const { data: branches, isLoading, isError } = useBranches({ per_page: 100, include_drafts: true })
  const qc = useQueryClient()

  const items = ((branches as any)?.items ?? []).filter((b: any) =>
    !search || b.name?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      name: item.name ?? '', location_sw: item.location_sw ?? '', location_en: item.location_en ?? '',
      address: item.address ?? '', leader: item.leader ?? '', phone: item.phone ?? '',
      email: item.email ?? '', service_time_sw: item.service_time_sw ?? '', service_time_en: item.service_time_en ?? '',
      map_url: item.map_url ?? '', image: item.image ?? '',
      lat: String(item.lat ?? ''), lng: String(item.lng ?? ''), is_active: item.is_active ?? true,
    })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name) return toast.error('Jina la tawi linahitajika')
    setSaving(true)
    try {
      const payload = { ...form, lat: form.lat ? Number(form.lat) : null, lng: form.lng ? Number(form.lng) : null }
      editId
        ? await branchesService.update(editId, payload)
        : await branchesService.create(payload)
      qc.invalidateQueries({ queryKey: KEYS.branches })
      toast.success(editId ? 'Tawi limesasishwa.' : 'Tawi limeongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: number) {
    if (!confirm('Futa tawi hili?')) return
    try {
      await branchesService.remove(id)
      qc.invalidateQueries({ queryKey: KEYS.branches })
      toast.success('Imefutwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Matawi ya Kanisa"
        addLabel="Ongeza Tawi"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta tawi...' }}
        emptyIcon={<GitBranch size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna matawi bado"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any, i: number) => (
            <motion.div key={item.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card-base p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-white font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                  {item.name}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: item.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)', color: item.is_active ? '#34d399' : 'var(--color-muted)' }}>
                  {item.is_active ? 'Amilifu' : 'Amezimwa'}
                </span>
              </div>
              <div className="space-y-1.5 mb-4 text-xs">
                <InfoLine icon={<MapPin size={11} />} text={item.location_sw} />
                <InfoLine icon={<User size={11} />} text={item.leader} />
                {item.phone && <InfoLine icon={<Phone size={11} />} text={item.phone} />}
                {item.email && <InfoLine icon={<Mail size={11} />} text={item.email} />}
                <InfoLine icon={<Clock size={11} />} text={item.service_time_sw} />
              </div>
              {item.map_url && (
                <a href={item.map_url} target="_blank" rel="noopener noreferrer"
                  className="text-xs mb-3 block" style={{ color: 'var(--color-accent-400)' }}>
                  📍 Tazama Ramani
                </a>
              )}
              <div className="pt-3 border-t border-white/[0.06]">
                <RowActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item.id)} />
              </div>
            </motion.div>
          ))}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? 'Hariri Tawi' : 'Ongeza Tawi Jipya'}
        onSubmit={handleSubmit} submitting={saving} wide>

        <FormField label="Jina la Tawi *">
          <TextInput value={form.name} onChange={f('name') as (v: string) => void} placeholder="Kanisa la Moravian – Mbeya" />
        </FormField>

        <BilingualRow labelSw="Eneo (SW)" labelEn="Location (EN)"
          sw={form.location_sw} en={form.location_en}
          onSwChange={f('location_sw')} onEnChange={f('location_en')} placeholder="Mbeya, Tanzania" />

        <FormField label="Anwani Kamili">
          <TextInput value={form.address} onChange={f('address') as (v: string) => void} placeholder="S.L.P 16, Mbeya" />
        </FormField>

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Kiongozi wa Tawi">
            <TextInput value={form.leader} onChange={f('leader') as (v: string) => void} placeholder="Rev. Jina" />
          </FormField>
          <FormField label="Simu">
            <TextInput value={form.phone} onChange={f('phone') as (v: string) => void} placeholder="+255 ..." />
          </FormField>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Barua Pepe">
            <TextInput value={form.email} onChange={f('email') as (v: string) => void} type="email" placeholder="tawi@moravian-tz.or.tz" />
          </FormField>
          <FormField label="Kiungo cha Ramani">
            <TextInput value={form.map_url} onChange={f('map_url') as (v: string) => void} placeholder="https://maps.google.com/..." />
          </FormField>
        </div>

        <BilingualRow labelSw="Wakati wa Ibada (SW)" labelEn="Service Time (EN)"
          sw={form.service_time_sw} en={form.service_time_en}
          onSwChange={f('service_time_sw')} onEnChange={f('service_time_en')} placeholder="Jumapili 9:00 AM" />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Latitudo">
            <TextInput value={form.lat} onChange={f('lat') as (v: string) => void} type="number" placeholder="-8.900" />
          </FormField>
          <FormField label="Longitudo">
            <TextInput value={form.lng} onChange={f('lng') as (v: string) => void} type="number" placeholder="33.460" />
          </FormField>
        </div>

        <Toggle value={form.is_active} onChange={f('is_active') as (v: boolean) => void} label="Tawi amilifu" />
      </AdminModal>
    </>
  )
}

function InfoLine({ icon, text }: { icon: React.ReactNode; text?: string }) {
  if (!text) return null
  return (
    <div className="flex items-center gap-2 truncate" style={{ color: 'var(--color-muted)' }}>
      <span style={{ color: 'var(--color-accent-400)', flexShrink: 0 }}>{icon}</span>
      <span className="truncate">{text}</span>
    </div>
  )
}
