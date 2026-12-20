import { useCallback, useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, apiPut } from '../lib/api'
import { Button, Empty, Label, Notice, Panel, TextInput } from './ui'

const blank = () => ({ id: null, label_fa: '', label_en: '', href: '#', sort: 99, visible: true })

export default function NavEditor() {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiGet('/admin/nav')
      setItems(data.nav)
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load navigation: ${error.message}` })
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
        label_fa: form.label_fa,
        label_en: form.label_en,
        href: form.href,
        sort: Number(form.sort) || 0,
        visible: Boolean(form.visible),
      }
      if (form.id) await apiPut(`/admin/nav/${form.id}`, payload)
      else await apiPost('/admin/nav', payload)
      await load()
      setForm(null)
      setNotice({ tone: 'success', text: 'Navigation item saved.' })
    } catch (error) {
      setNotice({ tone: 'error', text: `Save failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.label_en}”?`)) return
    setBusy(true)
    try {
      await apiDelete(`/admin/nav/${item.id}`)
      await load()
      if (form?.id === item.id) setForm(null)
      setNotice({ tone: 'success', text: 'Navigation item deleted.' })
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
          {items?.length ?? 0} menu entries
        </div>
        <Button variant="primary" onClick={() => setForm(blank())}>
          New item
        </Button>
      </div>

      {form && (
        <Panel
          title={form.id ? `Edit · ${form.label_en}` : 'New navigation item'}
          meta="Anchor link shown in the site header"
          actions={<Button onClick={() => setForm(null)}>Close</Button>}
        >
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <Label>Label (Persian)</Label>
                <TextInput dir="rtl" value={form.label_fa} onChange={set('label_fa')} required />
              </label>
              <label className="block">
                <Label>Label (English)</Label>
                <TextInput dir="ltr" value={form.label_en} onChange={set('label_en')} required />
              </label>
              <label className="block">
                <Label>Href</Label>
                <TextInput dir="ltr" value={form.href} onChange={set('href')} />
              </label>
              <label className="block">
                <Label>Sort order</Label>
                <TextInput type="number" value={form.sort} onChange={set('sort')} min="0" dir="ltr" />
              </label>
            </div>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.visible}
                onChange={set('visible')}
                className="h-4 w-4 accent-[#00f0ff]"
              />
              <span className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
                Visible
              </span>
            </label>

            <div className="flex gap-2">
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save item'}
              </Button>
              <Button onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Panel>
      )}

      {items === null ? (
        <Empty>Loading navigation…</Empty>
      ) : items.length === 0 ? (
        <Empty>No navigation items</Empty>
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
                <div className="text-[14px] text-platinum">{item.label_en}</div>
                <div className="text-[12px] text-anodized" dir="rtl">
                  {item.label_fa}
                </div>
              </div>
              <span className="font-mono text-[10px] text-anodized" dir="ltr">
                {item.href}
              </span>
              <span
                className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest2 ${
                  item.visible
                    ? 'border-emerald-400/40 text-emerald-300'
                    : 'border-white/15 text-anodized'
                }`}
              >
                {item.visible ? 'visible' : 'hidden'}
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
