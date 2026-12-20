import { useCallback, useEffect, useRef, useState } from 'react'
import { api, apiDelete, apiGet } from '../lib/api'
import { Button, Empty, Notice, Panel } from './ui'

const formatSize = (bytes) => {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MediaPanel() {
  const [items, setItems] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const inputRef = useRef(null)

  const load = useCallback(async () => {
    try {
      const data = await apiGet('/admin/media')
      setItems(data.media)
    } catch (error) {
      setNotice({ tone: 'error', text: `Could not load media: ${error.message}` })
      setItems([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    setNotice(null)
    try {
      const form = new FormData()
      form.append('file', file)
      await api('/admin/media', { method: 'POST', body: form })
      await load()
      setNotice({ tone: 'success', text: `${file.name} uploaded.` })
    } catch (error) {
      setNotice({ tone: 'error', text: `Upload failed: ${error.message}` })
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url)
      setNotice({ tone: 'success', text: 'Asset URL copied.' })
    } catch {
      setNotice({ tone: 'error', text: 'Copy failed — select the URL manually.' })
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.original_name}”?`)) return
    setBusy(true)
    try {
      await apiDelete(`/admin/media/${item.id}`)
      await load()
      setNotice({ tone: 'success', text: 'Asset deleted.' })
    } catch (error) {
      setNotice({ tone: 'error', text: `Delete failed: ${error.message}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      <Panel
        title="Upload asset"
        meta="Images and documents used across the site"
        actions={
          <Button variant="primary" onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? 'Uploading…' : 'Choose file'}
          </Button>
        }
      >
        <input ref={inputRef} type="file" className="sr-only" onChange={upload} />
        <p className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
          {items?.length ?? 0} assets stored
        </p>
      </Panel>

      {items === null ? (
        <Empty>Loading media…</Empty>
      ) : items.length === 0 ? (
        <Empty>No media uploaded yet</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const url = `/api/media/${item.filename}`
            const isImage = (item.mime || '').startsWith('image/')
            return (
              <div key={item.id} className="border border-white/10 bg-steel/40">
                <div className="flex h-[140px] items-center justify-center overflow-hidden border-b border-white/10 bg-obsidian/60">
                  {isImage ? (
                    <img src={url} alt={item.original_name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-widest2 text-anodized">
                      {item.mime || 'file'}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="truncate text-[12.5px] text-platinum">{item.original_name}</div>
                  <div className="mt-1 font-mono text-[9px] uppercase tracking-widest2 text-anodized">
                    {formatSize(item.size)} ·{' '}
                    {new Date(item.created_at).toLocaleDateString('en-GB')}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button onClick={() => copy(url)}>Copy URL</Button>
                    <Button variant="danger" onClick={() => remove(item)} disabled={busy}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
