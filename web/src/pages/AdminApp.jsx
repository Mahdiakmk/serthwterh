import { useCallback, useEffect, useState } from 'react'
import Logo from '../components/Logo'
import { apiGet, apiPost } from '../lib/api'
import { Button, Empty, Label, Panel, StatusPill, TextInput } from '../admin/ui'
import ContentEditor from '../admin/ContentEditor'
import ServicesEditor from '../admin/ServicesEditor'
import HighlightsEditor from '../admin/HighlightsEditor'
import RequestsPanel from '../admin/RequestsPanel'
import NavEditor from '../admin/NavEditor'
import MediaPanel from '../admin/MediaPanel'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'content', label: 'Homepage content' },
  { id: 'services', label: 'Services' },
  { id: 'highlights', label: 'Metrics & advantages' },
  { id: 'requests', label: 'Service requests' },
  { id: 'consultations', label: 'Consultations' },
  { id: 'nav', label: 'Navigation' },
  { id: 'media', label: 'Media' },
]

function Login({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await apiPost('/admin/login', { email, password })
      onSuccess(data.admin)
    } catch (err) {
      setError(err.status === 401 ? 'Invalid email or password.' : 'Sign-in failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-obsidian px-5">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(226,232,240,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(226,232,240,0.035)_1px,transparent_1px)] bg-[size:64px_64px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(0,240,255,0.08),transparent_55%)]" />

      <form onSubmit={submit} className="relative w-full max-w-[420px] border border-white/10 bg-steel/50 p-8 backdrop-blur">
        <Logo />
        <h1 className="mt-8 font-display text-xl text-platinum">Control room</h1>
        <p className="mt-1.5 font-mono text-[9px] uppercase tracking-widest2 text-anodized">
          Authorised operators only
        </p>

        <div className="mt-8 space-y-5">
          <label className="block">
            <Label>Email</Label>
            <TextInput
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              dir="ltr"
              required
            />
          </label>
          <label className="block">
            <Label>Password</Label>
            <TextInput
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              dir="ltr"
              required
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-4 border-s-2 border-red-400/60 ps-3 text-[12.5px] text-red-300">
            {error}
          </p>
        )}

        <Button variant="primary" type="submit" disabled={busy} className="mt-6 w-full">
          {busy ? 'Verifying…' : 'Enter control room'}
        </Button>

        <a
          href="/"
          className="mt-6 block text-center font-mono text-[9px] uppercase tracking-widest2 text-anodized hover:text-platinum"
        >
          ← Back to site
        </a>
      </form>
    </div>
  )
}

function Overview({ onGoTo }) {
  const [data, setData] = useState(null)
  const [recent, setRecent] = useState([])

  const load = useCallback(async () => {
    try {
      const [overview, requests] = await Promise.all([
        apiGet('/admin/overview'),
        apiGet('/admin/requests?type=service'),
      ])
      setData(overview)
      setRecent(requests.items.slice(0, 6))
    } catch {
      setData(null)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const tiles = [
    { label: 'Service requests', value: data?.requests.total ?? '—', note: `${data?.requests.fresh ?? 0} new`, tab: 'requests' },
    { label: 'Consultations', value: data?.consultations.total ?? '—', note: `${data?.consultations.fresh ?? 0} new`, tab: 'consultations' },
    { label: 'Published services', value: data?.services ?? '—', note: 'capability lines', tab: 'services' },
    { label: 'Media assets', value: data?.media ?? '—', note: 'uploaded files', tab: 'media' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={() => onGoTo(tile.tab)}
            className="border border-white/10 bg-steel/40 p-5 text-start transition-colors hover:border-ion/40"
          >
            <div className="font-mono text-[9px] uppercase tracking-widest2 text-anodized">
              {tile.label}
            </div>
            <div className="mt-3 font-display text-3xl text-platinum">{tile.value}</div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-widest2 text-ion/70">
              {tile.note}
            </div>
          </button>
        ))}
      </div>

      <Panel
        title="Latest inbound"
        meta="Service request log stream"
        actions={
          <Button onClick={() => onGoTo('requests')}>Open pipeline</Button>
        }
      >
        {recent.length === 0 ? (
          <Empty>No requests logged yet</Empty>
        ) : (
          <ul className="divide-y divide-white/10">
            {recent.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="font-mono text-[10px] text-ion">{item.ref}</span>
                <span className="text-[13px] text-platinum">{item.full_name}</span>
                <span className="text-[12px] text-anodized">{item.company || '—'}</span>
                <span className="ms-auto font-mono text-[10px] text-anodized">
                  {new Date(item.created_at).toLocaleString('en-GB')}
                </span>
                <StatusPill status={item.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

export default function AdminApp() {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    apiGet('/admin/me')
      .then((data) => setAdmin(data.admin))
      .catch(() => setAdmin(null))
      .finally(() => setChecking(false))
  }, [])

  const logout = async () => {
    try {
      await apiPost('/admin/logout')
    } finally {
      setAdmin(null)
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian font-mono text-[10px] uppercase tracking-widest2 text-anodized">
        Authenticating…
      </div>
    )
  }

  if (!admin) return <Login onSuccess={setAdmin} />

  return (
    <div className="min-h-screen bg-obsidian text-platinum">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col lg:flex-row">
        <aside className="border-b border-white/10 lg:min-h-screen lg:w-[248px] lg:shrink-0 lg:border-b-0 lg:border-e">
          <div className="flex items-center justify-between px-5 py-5">
            <Logo />
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 no-scrollbar lg:flex-col lg:overflow-visible">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap px-3 py-2.5 text-start font-mono text-[10px] uppercase tracking-widest2 transition-colors ${
                  tab === item.id
                    ? 'bg-ion/10 text-ion'
                    : 'text-anodized hover:bg-white/5 hover:text-platinum'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
            <div className="font-mono text-[9px] uppercase tracking-widest2 text-anodized">Signed in</div>
            <div className="mt-1 truncate text-[12px] text-platinum/80">{admin.email}</div>
            <Button onClick={logout} className="mt-3 w-full">
              Sign out
            </Button>
            <a
              href="/"
              className="mt-3 block font-mono text-[9px] uppercase tracking-widest2 text-anodized hover:text-platinum"
            >
              ← View site
            </a>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
          <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-widest2 text-ion/70">
                Parseh control room
              </div>
              <h1 className="mt-1 font-display text-2xl text-platinum">
                {TABS.find((item) => item.id === tab)?.label}
              </h1>
            </div>
            <Button onClick={logout} className="lg:hidden">
              Sign out
            </Button>
          </header>

          {tab === 'overview' && <Overview onGoTo={setTab} />}
          {tab === 'content' && <ContentEditor />}
          {tab === 'services' && <ServicesEditor />}
          {tab === 'highlights' && <HighlightsEditor />}
          {tab === 'requests' && <RequestsPanel type="service" />}
          {tab === 'consultations' && <RequestsPanel type="consultation" />}
          {tab === 'nav' && <NavEditor />}
          {tab === 'media' && <MediaPanel />}
        </main>
      </div>
    </div>
  )
}
