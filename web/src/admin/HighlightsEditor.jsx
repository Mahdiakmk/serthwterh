import { useCallback, useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, apiPut } from '../lib/api'
import { Button, Empty, Label, Notice, Panel, Select, TextArea, TextInput } from './ui'

const blank = () => ({
  id: null,
  kind: 'metric',
  value: '',
  unit_fa: '',
  unit_en: '',
  title_fa: '',
  title_en: '',
  desc_fa: '',
  desc_en: '',
  sort: 99,
})

export default function HighlightsEditor() {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiGet('/admin/highlights')
      setItems(data.highlights)
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load highlights: ${error.message}` })
      setItems([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const set = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const save = async (event) => {
    event.preventDefault()
    if (!form) return
    setBusy(true)
    setNotice(null)
    try {
      const payload = {
        kind: form.kind,
        value: form.value,
        unit_fa: form.unit_fa,
        unit_en: form.unit_en,
        title_fa: form.title_fa,
        title_en: form.title_en,
        desc_fa: form.desc_fa,
        desc_en: form.desc_en,
        sort: Number(form.sort) || 0,
      }
      if (form.id) await apiPut(`/admin/highlights/${form.id}`, payload)
      else await apiPost('/admin/highlights', payload)
      await load()
      setForm(null)
      setNotice({ tone: 'success', text: 'Highlight saved.' })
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
      await apiDelete(`/admin/highlights/${item.id}`)
      await load()
      if (form?.id === item.id) setForm(null)
      setNotice({ tone: 'success', text: 'Highlight deleted.' })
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
          {items?.length ?? 0} metrics and advantages
        </div>
        <Button variant="primary" onClick={() => setForm(blank())}>
          New highlight
        </Button>
      </div>

      {form && (
        <Panel
          title={form.id ? `Edit · ${form.title_en || form.title_fa}` : 'New highlight'}
          meta="Metric or advantage card"
          actions={<Button onClick={() => setForm(null)}>Close</Button>}
        >
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <label className="block">
                <Label>Kind</Label>
                <Select value={form.kind} onChange={set('kind')}>
                  <option value="metric" className="bg-steel">
                    metric
                  </option>
                  <option value="advantage" className="bg-steel">
                    advantage
                  </option>
                </Select>
              </label>
              <label className="block">
                <Label>Value</Label>
                <TextInput dir="ltr" value={form.value} onChange={set('value')} />
              </label>
              <label className="block">
                <Label>Unit (Persian)</Label>
                <TextInput dir="rtl" value={form.unit_fa} onChange={set('unit_fa')} />
              </label>
              <label className="block">
                <Label>Unit (English)</Label>
                <TextInput dir="ltr" value={form.unit_en} onChange={set('unit_en')} />
              </label>
            </div>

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
                <Label>Description (Persian)</Label>
                <TextArea dir="rtl" rows={3} value={form.desc_fa} onChange={set('desc_fa')} />
              </label>
              <label className="block">
                <Label>Description (English)</Label>
                <TextArea dir="ltr" rows={3} value={form.desc_en} onChange={set('desc_en')} />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <Label>Sort order</Label>
                <TextInput type="number" value={form.sort} onChange={set('sort')} min="0" dir="ltr" />
              </label>
            </div>

            <div className="flex gap-2">
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save highlight'}
              </Button>
              <Button onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Panel>
      )}

      {items === null ? (
        <Empty>Loading highlights…</Empty>
      ) : items.length === 0 ? (
        <Empty>No highlights yet</Empty>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 border border-white/10 bg-steel/40 px-5 py-4"
            >
              <span className="font-mono text-[9px] uppercase tracking-widest2 text-ion/70">
                {item.kind}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] text-platinum">
                  {item.value ? `${item.value} ` : ''}
                  {item.title_en}
                </div>
                <div className="text-[12px] text-anodized" dir="rtl">
                  {item.title_fa}
                </div>
              </div>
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
