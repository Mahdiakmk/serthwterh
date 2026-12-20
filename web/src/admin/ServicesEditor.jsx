import { useCallback, useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, apiPut } from '../lib/api'
import { Button, Empty, Label, Notice, Panel, Select, TextArea, TextInput } from './ui'

const ICONS = ['gear', 'piston', 'globe', 'chain', 'bearing', 'matrix']

const blank = () => ({
  id: null,
  title_fa: '',
  title_en: '',
  summary_fa: '',
  summary_en: '',
  detail_fa: '',
  detail_en: '',
  icon: 'gear',
  sort: 99,
  published: true,
})

export default function ServicesEditor() {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiGet('/admin/services')
      setItems(data.services)
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load services: ${error.message}` })
      setItems([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const set = (field) => (event) =>
    setForm((current) => ({
      ...current,
      [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }))

  const save = async (event) => {
    event.preventDefault()
    if (!form) return
    setBusy(true)
    setNotice(null)
    try {
      const payload = {
        title_fa: form.title_fa,
        title_en: form.title_en,
        summary_fa: form.summary_fa,
        summary_en: form.summary_en,
        detail_fa: form.detail_fa,
        detail_en: form.detail_en,
        icon: form.icon,
        sort: Number(form.sort) || 0,
        published: Boolean(form.published),
      }
      if (form.id) await apiPut(`/admin/services/${form.id}`, payload)
      else await apiPost('/admin/services', payload)
      await load()
      setForm(null)
      setNotice({ tone: 'success', text: 'Service saved.' })
    } catch (error) {
      setNotice({ tone: 'error', text: `Save failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.title_en}”?`)) return
    setBusy(true)
    try {
      await apiDelete(`/admin/services/${item.id}`)
      await load()
      if (form?.id === item.id) setForm(null)
      setNotice({ tone: 'success', text: 'Service deleted.' })
    } catch (error) {
      setNotice({ tone: 'error', text: `Delete failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
          {items?.length ?? 0} capability lines
        </div>
        <Button variant="primary" onClick={() => setForm(blank())}>
          New service
        </Button>
      </div>

      {form && (
        <Panel
          title={form.id ? `Edit · ${form.title_en || form.title_fa}` : 'New service'}
          meta="Bilingual capability record"
          actions={<Button onClick={() => setForm(null)}>Close</Button>}
        >
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <Label>Title (Persian)</Label>
                <TextInput dir="rtl" value={form.title_fa} onChange={set('title_fa')} required />
              </label>
              <label className="block">
                <Label>Title (English)</Label>
                <TextInput dir="ltr" value={form.title_en} onChange={set('title_en')} required />
              </label>
              <label className="block">
                <Label>Summary (Persian)</Label>
                <TextArea dir="rtl" rows={3} value={form.summary_fa} onChange={set('summary_fa')} />
              </label>
              <label className="block">
                <Label>Summary (English)</Label>
                <TextArea dir="ltr" rows={3} value={form.summary_en} onChange={set('summary_en')} />
              </label>
              <label className="block">
                <Label>Detail (Persian)</Label>
                <TextArea dir="rtl" rows={4} value={form.detail_fa} onChange={set('detail_fa')} />
              </label>
              <label className="block">
                <Label>Detail (English)</Label>
                <TextArea dir="ltr" rows={4} value={form.detail_en} onChange={set('detail_en')} />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <Label>Icon</Label>
                <Select value={form.icon} onChange={set('icon')}>
                  {ICONS.map((icon) => (
                    <option key={icon} value={icon} className="bg-steel">
                      {icon}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block">
                <Label>Sort order</Label>
                <TextInput
                  type="number"
                  value={form.sort}
                  onChange={set('sort')}
                  min="0"
                  dir="ltr"
                />
              </label>
              <label className="flex items-center gap-3 pt-6">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={set('published')}
                  className="h-4 w-4 accent-[#00f0ff]"
                />
                <span className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
                  Published
                </span>
              </label>
            </div>

            <div className="flex gap-2">
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save service'}
              </Button>
              <Button onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Panel>
      )}

      {items === null ? (
        <Empty>Loading services…</Empty>
      ) : items.length === 0 ? (
        <Empty>No services yet</Empty>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 border border-white/10 bg-steel/40 px-5 py-4"
            >
              <span className="font-mono text-[10px] text-ion/70">
                {String(item.sort).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] text-platinum">{item.title_en}</div>
                <div className="text-[12px] text-anodized" dir="rtl">
                  {item.title_fa}
                </div>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-widest2 text-anodized">
                {item.icon}
              </span>
              <span
                className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest2 ${
                  item.published
                    ? 'border-emerald-400/40 text-emerald-300'
                    : 'border-white/15 text-anodized'
                }`}
              >
                {item.published ? 'live' : 'draft'}
              </span>
              <Button onClick={() => setForm({ ...item })}>Edit</Button>
              <Button variant="danger" onClick={() => remove(item)} disabled={busy}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
