import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiGet, apiPut } from '../lib/api'
import { Button, Empty, Label, Notice, Panel, TextArea, TextInput } from './ui'

const SECTION_LABELS = {
  brand: 'Brand',
  hero: 'Hero',
  about: 'About',
  activities: 'Capabilities',
  why: 'Why Parseh',
  request: 'Requests',
  contact: 'Contact',
  footer: 'Footer',
  seo: 'SEO',
}

export default function ContentEditor() {
  const [rows, setRows] = useState(null)
  const [draft, setDraft] = useState({})
  const [filter, setFilter] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiGet('/admin/settings')
      setRows(data.settings)
      setDraft({})
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load content: ${error.message}` })
      setRows([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const grouped = useMemo(() => {
    const map = new Map()
    const needle = filter.trim().toLowerCase()
    for (const row of rows || []) {
      if (needle && !`${row.key} ${row.value_fa} ${row.value_en}`.toLowerCase().includes(needle)) {
        continue
      }
      if (!map.has(row.section)) map.set(row.section, [])
      map.get(row.section).push(row)
    }
    return [...map.entries()]
  }, [rows, filter])

  const valueFor = (row, field) => draft[row.key]?.[field] ?? row[field] ?? ''

  const update = (row, field) => (event) =>
    setDraft((current) => ({
      ...current,
      [row.key]: { ...current[row.key], [field]: event.target.value },
    }))

  const dirtyRows = (rows || []).filter((row) => {
    const item = draft[row.key]
    if (!item) return false
    return (
      (item.value_fa ?? row.value_fa) !== row.value_fa ||
      (item.value_en ?? row.value_en) !== row.value_en
    )
  })

  const save = async () => {
    if (!dirtyRows.length) return
    setBusy(true)
    setNotice(null)
    try {
      const items = dirtyRows.map((row) => ({
        key: row.key,
        value_fa: valueFor(row, 'value_fa'),
        value_en: valueFor(row, 'value_en'),
      }))
      const data = await apiPut('/admin/settings', { items })
      setRows(data.settings)
      setDraft({})
      setNotice({ tone: 'success', text: `${items.length} field${items.length === 1 ? '' : 's'} saved.` })
    } catch (error) {
      setNotice({ tone: 'error', text: `Save failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3 border border-white/10 bg-steel/40 px-5 py-4">
        <label className="min-w-[220px] flex-1">
          <Label>Search content</Label>
          <TextInput
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Key or copy…"
          />
        </label>
        <div className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
          {dirtyRows.length} unsaved
        </div>
        <Button variant="primary" onClick={save} disabled={busy || dirtyRows.length === 0}>
          {busy ? 'Saving…' : 'Save changes'}
        </Button>
        <Button onClick={load} disabled={busy}>
          Reload
        </Button>
      </div>

      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      {rows === null ? (
        <Empty>Loading content…</Empty>
      ) : grouped.length === 0 ? (
        <Empty>No content matches “{filter}”</Empty>
      ) : (
        grouped.map(([section, items]) => (
          <Panel
            key={section}
            title={SECTION_LABELS[section] || section}
            meta={`${items.length} fields · ${section}`}
          >
            <div className="space-y-4">
              {items.map((row) => {
                const long = (row.value_fa || '').length > 70 || (row.value_en || '').length > 70
                return (
                  <div key={row.key} className="border border-white/10 bg-obsidian/40 p-4">
                    <div className="font-mono text-[9px] uppercase tracking-widest2 text-ion/70">
                      {row.key}
                    </div>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <label className="block">
                        <Label>Persian</Label>
                        {long ? (
                          <TextArea
                            dir="rtl"
                            rows={3}
                            value={valueFor(row, 'value_fa')}
                            onChange={update(row, 'value_fa')}
                          />
                        ) : (
                          <TextInput
                            dir="rtl"
                            value={valueFor(row, 'value_fa')}
                            onChange={update(row, 'value_fa')}
                          />
                        )}
                      </label>
                      <label className="block">
                        <Label>English</Label>
                        {long ? (
                          <TextArea
                            dir="ltr"
                            rows={3}
                            value={valueFor(row, 'value_en')}
                            onChange={update(row, 'value_en')}
                          />
                        ) : (
                          <TextInput
                            dir="ltr"
                            value={valueFor(row, 'value_en')}
                            onChange={update(row, 'value_en')}
                          />
                        )}
                      </label>
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>
        ))
      )}
    </div>
  )
}
