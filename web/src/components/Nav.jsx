import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Logo from './Logo'
import { useSite } from '../lib/store'

const EASE = [0.16, 1, 0.3, 1]

export default function Nav() {
  const { nav, pick, lang, toggleLang, t, s } = useSite()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('[data-section]'))
    if (!sections.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const links = nav.length
    ? nav
    : [{ id: 'x', label_fa: 'خانه', label_en: 'Home', href: '#home' }]

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled ? 'border-b border-white/10 bg-obsidian/85 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10">
          <a
            href="#home"
            className="flex items-center text-platinum transition-opacity hover:opacity-80"
            aria-label={s('brand.name')}
          >
            <Logo />
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="primary">
            {links.map((item) => (
              <a
                key={item.id}
                href={item.href}
                data-i18n
                className={`relative font-mono text-[11px] uppercase tracking-widest2 transition-colors duration-300 ${
                  active === item.href ? 'text-platinum' : 'text-anodized hover:text-platinum'
                }`}
              >
                {pick(item, 'label')}
                {active === item.href && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute -bottom-2 start-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ion"
                  />
                )}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              type="button"
              onClick={toggleLang}
              className="flex h-11 items-center gap-2 border border-white/15 px-3 font-mono text-[10px] uppercase tracking-widest2 text-anodized transition-colors hover:border-ion/50 hover:text-platinum"
              aria-label={t('lang_label')}
            >
              <span className={lang === 'fa' ? 'text-ion' : ''}>FA</span>
              <span className="text-white/20">/</span>
              <span className={lang === 'en' ? 'text-ion' : ''}>EN</span>
            </button>

            <a href="#request" className="btn-ion hidden !px-5 !text-[10px] md:inline-flex">
              {s('hero.cta_secondary')}
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center border border-white/15 text-platinum lg:hidden"
              aria-expanded={open}
              aria-label={open ? t('close') : t('menu')}
            >
              <span className="relative block h-3 w-5">
                <span
                  className={`absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300 ${
                    open ? 'translate-y-1.5 rotate-45' : ''
                  }`}
                />
                <span
                  className={`absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-300 ${
                    open ? '-translate-y-1.5 -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-center bg-obsidian/95 px-6 pt-24 backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav className="flex flex-col" aria-label="mobile">
              {links.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  data-i18n
                  className="flex items-baseline justify-between border-b border-white/10 py-5 font-display text-3xl text-platinum"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * index, duration: 0.6, ease: EASE }}
                >
                  {pick(item, 'label')}
                  <span className="font-mono text-[10px] tracking-widest2 text-anodized">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </motion.a>
              ))}
            </nav>
            <a
              href="#request"
              onClick={() => setOpen(false)}
              className="btn-ion mt-8 w-full"
            >
              {s('hero.cta_secondary')}
            </a>
            <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest2 text-anodized">
              <span>{s('brand.tagline')}</span>
              <a href="/admin" className="hover:text-platinum">
                {t('footer_admin')}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
