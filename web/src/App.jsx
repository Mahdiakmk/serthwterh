import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'

const AdminApp = lazy(() => import('./pages/AdminApp'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/admin/*"
        element={
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-obsidian font-mono text-[10px] uppercase tracking-widest2 text-anodized">
                Loading control room…
              </div>
            }
          >
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
