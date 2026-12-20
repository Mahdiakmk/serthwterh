import { useEffect, useState } from 'react'
import EngineScene from '../three/EngineScene'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import Logo from '../components/Logo'
import Hero from '../sections/Hero'
import About from '../sections/About'
import Activities from '../sections/Activities'
import WhyUs from '../sections/WhyUs'
import RequestForms from '../sections/RequestForms'
import Contact from '../sections/Contact'
import { useSite } from '../lib/store'

function BootScreen({ error, onRetry }) {
  const { t } = useSite()
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <Logo showWordmark={false} className="text-platinum" />
      <div className="mt-6 font-mono text-[10px] uppercase tracking-widest2 text-anodized">
        {error ? t('error_loading') : t('loading')}
      </div>
      <div className="mt-4 h-px w-40 overflow-hidden bg-white/10">
        <div className="h-full w-1/3 animate-[scan_2s_ease-in-out_infinite] bg-ion" />
      </div>
      {(error || slow) && (
        <button type="button" onClick={onRetry} className="btn-mech mt-8">
          {t('retry')}
        </button>
      )}
    </div>
  )
}

export default function Home() {
  const { ready, error, reload, s } = useSite()

  useEffect(() => {
    if (!ready) return
    const title = s('seo.title')
    if (title) document.title = title
    const description = s('seo.description')
    if (description) {
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', description)
    }
  }, [ready, s])

  if (!ready) {
    return (
      <>
        <EngineScene />
        <BootScreen error={error} onRetry={reload} />
      </>
    )
  }

  return (
    <>
      <EngineScene />
      <div className="relative z-10">
        <Nav />
        <main>
          <Hero />
          <About />
          <Activities />
          <WhyUs />
          <RequestForms />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
