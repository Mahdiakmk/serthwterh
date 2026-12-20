import { useCallback, useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPatch } from '../lib/api'
import { Button, Empty, Label, Notice, Panel, Select, StatusPill, TextArea } from './ui'

const STATUSES = ['new', 'in_progress', 'quoted', 'won', 'closed', 'archived']

export default function RequestsPanel({ type = 'service' }) {
  const [items, setItems] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [openId, setOpenId] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const load = useCallback(async () => {
    try {
      const query = statusFilter ? `?type=${type}&status=${statusFilter}` : `?type=${type}`
      const data = await apiGet(`/admin/requests${query}`)
      setItems(data.items)
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load requests: ${error.message}` })
      setItems([])
    }
  }, [type, statusFilter])

  useEffect(() => {
    load()
  }, [load])

  const draftFor = (item) =>
    drafts[item.id] || { status: item.status, notes: item.notes || '' }

  const updateDraft = (item, field) => (event) =>
    setDrafts((current) => ({
      ...current,
      [item.id]: { ...draftFor(item), [field]: event.target.value },
    }))

  const save = async (item) => {
    const draft = draftFor(item)
    setBusy(true)
    setNotice(null)
    try {
      const data = await apiPatch(`/admin/requests/${type}/${item.id}`, {
        status: draft.status,
        notes: draft.notes,
      })
      setItems((current) =>
        (current || []).map((row) => (row.id === item.id ? data.item : row)),
      )
      setDrafts((current) => {
        const next = { ...current }
        delete next[item.id]
        return next
      })
      setNotice({ tone: 'success', text: `${item.ref} updated.` })
    } catch (error) {
      setNotice({ tone: 'error', text: `Update failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete request ${item.ref}?`)) return
    setBusy(true)
    try {
      await apiDelete(`/admin/requests/${type}/${item.id}`)
      setItems((current) => (current || []).filter((row) => row.id !== item.id))
      setOpenId(null)
      setNotice({ tone: 'success', text: `${item.ref} deleted.` })
    } catch (error) {
      setNotice({ tone: 'error', text: `Delete failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      <div className="flex flex-wrap items-end gap-3 border border-white/10 bg-steel/40 px-5 py-4">
        <label className="min-w-[180px]">
          <Label>Status filter</Label>
          <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="" className="bg-steel">
              All statuses
            </option>
            {STATUSES.map((status) => (
              <option key={status} value={status} className="bg-steel">
                {status.replace('_', ' ')}
              </option>
            ))}
          </Select>
        </label>
        <div className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
          {items?.length ?? 0} records
        </div>
        <Button onClick={load} className="ms-auto">
          Refresh
        </Button>
      </div>

      {items === null ? (
        <Empty>Loading requests…</Empty>
      ) : items.length === 0 ? (
        <Empty>No {type} requests logged yet</Empty>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const open = openId === item.id
            const draft = draftFor(item)
            return (
              <div key={item.id} className="border border-white/10 bg-steel/40">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-start transition-colors hover:bg-white/5"
                >
                  <span className="font-mono text-[10px] text-ion">{item.ref}</span>
                  <span className="text-[13px] text-platinum">{item.full_name}</span>
                  <span className="text-[12px] text-anodized">{item.company || '—'}</span>
                  <span className="ms-auto font-mono text-[10px] text-anodized">
                    {new Date(item.created_at).toLocaleString('en-GB')}
                  </span>
                  <StatusPill status={item.status} />
                </button>

                {open && (
                  <div className="border-t border-white/10 px-5 py-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 text-[12.5px]">
                        <div>
                          <span className="mono-label">Phone</span>
                          <div className="text-platinum" dir="ltr">
                            {item.phone}
                          </div>
                        </div>
                        <div>
                          <span className="mono-label">Email</span>
                          <div className="text-platinum" dir="ltr">
                            {item.email || '—'}
                          </div>
                        </div>
                        {type === 'service' ? (
                          <div>
                            <span className="mono-label">Service</span>
                            <div className="text-platinum" dir="rtl">
                              {item.service_label || '—'}
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <span className="mono-label">Preferred time</span>
                              <div className="text-platinum">{item.preferred_time || '—'}</div>
                            </div>
                            <div>
                              <span className="mono-label">Topic</span>
                              <div className="text-platinum">{item.topic || '—'}</div>
                            </div>
                          </>
                        )}
                        {item.attachment_name && (
                          <div>
                            <span className="mono-label">Attachment</span>
                            <a
                              href={`/api/admin/requests/${type}/${item.id}/attachment`}
                              className="block text-ion hover:underline"
                              dir="ltr"
                            >
                              {item.attachment_name}
                            </a>
                          </div>
                        )}
                      </div>

                      <div>
                        <span className="mono-label">
                          {type === 'service' ? 'Requirement' : 'Message'}
                        </span>
                        <p className="mt-1 whitespace-pre-wrap text-[12.5px] leading-relaxed text-platinum/80">
                          {item.description || item.message || '—'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 md:grid-cols-[180px_1fr_auto]">
                      <label className="block">
                        <Label>Status</Label>
                        <Select value={draft.status} onChange={updateDraft(item, 'status')}>
                          {STATUSES.map((status) => (
                            <option key={status} value={status} className="bg-steel">
                              {status.replace('_', ' ')}
                            </option>
                          ))}
                        </Select>
                      </label>
                      <label className="block">
                        <Label>Internal notes</Label>
                        <TextArea
                          rows={2}
                          value={draft.notes}
                          onChange={updateDraft(item, 'notes')}
                        />
                      </label>
                      <div className="flex items-end gap-2">
                        <Button variant="primary" onClick={() => save(item)} disabled={busy}>
                          Save
                        </Button>
                        <Button variant="danger" onClick={() => remove(item)} disabled={busy}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
