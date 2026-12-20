import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal'
import SectionLabel from '../components/SectionLabel'
import { useSite } from '../lib/store'

function Counter({ raw, lang }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduced = useReducedMotion()
  const numeric = Number.parseFloat(String(raw).replace(/,/g, '')) || 0
  const decimals = String(raw).includes('.') ? 1 : 0
  const [value, setValue] = useState(reduced ? numeric : 0)

  useEffect(() => {
    if (!inView || reduced) return undefined
    const controls = animate(0, numeric, {
      duration: 1.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setValue(latest),
    })
    return () => controls.stop()
  }, [inView, numeric, reduced])

  const formatted = value.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return <span ref={ref}>{formatted}</span>
}

export default function WhyUs() {
  const { s, metrics, advantages, lang } = useSite()

  return (
    <section
      id="why"
      data-section
      className="relative overflow-hidden border-t border-white/10 py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#080809_0%,rgba(8,8,9,0.86)_25%,rgba(8,8,9,0.9)_75%,#080809_100%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="03">{s('why.kicker')}</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="display mt-6 text-[clamp(1.8rem,3.6vw,3.1rem)]" data-i18n>
                {s('why.title')}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <Reveal delay={0.1}>
              <p className="text-[15px] leading-[1.9] text-anodized" data-i18n>
                {s('why.intro')}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 md:gap-x-0">
          {metrics.map((metric, index) => (
            <Reveal
              key={metric.id}
              delay={index * 0.08}
              className={`border-t border-white/15 pt-6 ${
                index > 0 ? 'md:border-s md:border-white/10 md:ps-8' : ''
              }`}
            >
              <div className="flex items-baseline gap-1">
                <span className="font-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-none text-platinum">
                  <Counter raw={metric.value} lang={lang} />
                </span>
                <span className="mono-label text-ion" data-i18n>
                  {lang === 'fa' ? metric.unit_fa : metric.unit_en}
                </span>
              </div>
              <div className="mt-4 font-display text-[15px] text-platinum/90" data-i18n>
                {lang === 'fa' ? metric.title_fa : metric.title_en}
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-anodized" data-i18n>
                {lang === 'fa' ? metric.desc_fa : metric.desc_en}
              </p>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 grid gap-x-14 gap-y-0 md:grid-cols-2">
          {advantages.map((item, index) => (
            <Reveal key={item.id} delay={(index % 2) * 0.08}>
              <div className="group flex items-start gap-5 border-b border-white/10 py-6">
                <span className="mono-label mt-1 shrink-0 text-ion/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3
                    className="font-display text-[17px] font-medium text-platinum transition-colors duration-300 group-hover:text-ion"
                    data-i18n
                  >
                    {lang === 'fa' ? item.title_fa : item.title_en}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-anodized" data-i18n>
                    {lang === 'fa' ? item.desc_fa : item.desc_en}
                  </p>
                </div>
                <span className="mt-2 h-px w-6 shrink-0 bg-white/20 transition-all duration-500 group-hover:w-10 group-hover:bg-ion" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
