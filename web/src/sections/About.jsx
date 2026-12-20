import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Reveal from '../components/Reveal'
import SectionLabel from '../components/SectionLabel'
import { useSite } from '../lib/store'

export default function About() {
  const { s, lang, t } = useSite()
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [40, -40])

  const specs =
    lang === 'fa'
      ? [
          ['تأسیس', '۱۳۸۶'],
          ['دفتر مرکزی', 'تهران'],
          ['بازارهای فعال', '۴۲ کشور'],
          ['کنترل کیفیت', 'سه‌مرحله‌ای'],
        ]
      : [
          ['Established', '2007'],
          ['Headquarters', 'Tehran'],
          ['Active markets', '42 countries'],
          ['Quality control', 'Three-stage'],
        ]

  return (
    <section
      id="about"
      data-section
      ref={ref}
      className="relative overflow-hidden border-t border-white/10 py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#080809_0%,rgba(8,8,9,0.82)_35%,rgba(8,8,9,0.86)_65%,#080809_100%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-32">
              <SectionLabel index="01">{s('about.kicker')}</SectionLabel>

              <motion.div style={{ y: drift }} className="mt-10 hidden lg:block">
                <div className="font-display text-[86px] font-light leading-none text-transparent [-webkit-text-stroke:1px_rgba(226,232,240,0.16)]">
                  {lang === 'fa' ? '۰۱' : '01'}
                </div>
                <div className="mt-6 space-y-0">
                  {specs.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3"
                    >
                      <span className="mono-label" data-i18n>
                        {label}
                      </span>
                      <span className="font-mono text-[11px] text-platinum/80" data-i18n>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </aside>

          <div className="lg:col-span-9 lg:col-start-4">
            <Reveal>
              <h2 className="display max-w-3xl text-[clamp(1.8rem,3.6vw,3.1rem)]" data-i18n>
                {s('about.title')}
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-10 md:grid-cols-2">
              <Reveal delay={0.1}>
                <p className="text-[17px] leading-[1.9] text-platinum/80" data-i18n>
                  {s('about.body')}
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <p className="text-[17px] leading-[1.9] text-anodized-2" data-i18n>
                  {s('about.body_2')}
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.1} className="mt-14">
              <blockquote className="relative border-s-2 border-ion/60 ps-6 md:ps-10">
                <p className="font-display text-[clamp(1.25rem,2.2vw,1.9rem)] leading-[1.5] text-platinum" data-i18n>
                  {s('about.quote')}
                </p>
                <footer className="mt-5 flex items-center gap-3">
                  <span className="mono-label text-ion/80">PARSEH</span>
                  <span className="h-px w-16 bg-white/15" />
                  <span className="mono-label" data-i18n>
                    {t('contact_hub')}
                  </span>
                </footer>
              </blockquote>
            </Reveal>

            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-3 lg:hidden">
              {specs.map(([label, value]) => (
                <div key={label} className="border-t border-white/10 pt-2">
                  <div className="mono-label" data-i18n>
                    {label}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-platinum/80" data-i18n>
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
