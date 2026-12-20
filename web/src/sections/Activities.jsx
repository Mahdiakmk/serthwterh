import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal'
import SectionLabel from '../components/SectionLabel'
import PartGlyph from '../components/PartGlyph'
import { useSite } from '../lib/store'

const EASE = [0.16, 1, 0.3, 1]

function ActivityRow({ service, index, open, onToggle }) {
  const { pick, lang, t } = useSite()
  const reduced = useReducedMotion()
  const title = pick(service, 'title')
  const summary = pick(service, 'summary')
  const detail = pick(service, 'detail')

  return (
    <div
      className={`group relative border-b border-white/10 transition-colors duration-500 ${
        open ? 'bg-white/[0.025]' : 'hover:bg-white/[0.015]'
      }`}
    >
      <span
        className={`absolute inset-y-0 start-0 w-px bg-ion transition-transform duration-700 ${
          open ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'
        }`}
        style={{ transformOrigin: 'top' }}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-5 px-2 py-7 text-start md:gap-8 md:px-6 md:py-9"
      >
        <span className="mono-label w-8 shrink-0 pt-1 text-ion/70">
          {String(index + 1).padStart(2, '0')}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className="block font-display text-[clamp(1.25rem,2.6vw,2.1rem)] font-medium leading-tight text-platinum transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            data-i18n
          >
            {title}
          </span>
          <span className="mt-2 block max-w-2xl text-[14px] leading-relaxed text-anodized" data-i18n>
            {summary}
          </span>
        </span>

        <span className="hidden shrink-0 text-platinum/70 md:block">
          <PartGlyph name={service.icon} active={open} className="h-14 w-16" />
        </span>

        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-platinum transition-colors group-hover:border-ion/50">
          <span className="absolute h-px w-3 bg-current" />
          <span
            className={`absolute h-3 w-px bg-current transition-transform duration-500 ${
              open ? 'scale-y-0' : ''
            }`}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="grid gap-8 px-2 pb-10 ps-14 md:grid-cols-12 md:px-6 md:ps-16">
              <div className="md:col-span-7">
                <div className="mono-label mb-3 text-ion/80">{t('view_detail')}</div>
                <p className="text-[15px] leading-[1.9] text-platinum/80" data-i18n>
                  {detail}
                </p>
                <a
                  href="#request"
                  className="mt-6 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest2 text-platinum transition-colors hover:text-ion"
                >
                  {lang === 'fa' ? 'ثبت درخواست برای این خدمت' : 'Request this service'}
                  <span className="h-px w-8 bg-current" />
                </a>
              </div>

              <div className="relative md:col-span-5">
                <div className="relative flex h-40 items-center justify-center border border-white/10">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,240,255,0.10),transparent_65%)]" />
                  <motion.div
                    animate={reduced ? undefined : { rotate: [0, 8, 0] }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-ion"
                  >
                    <PartGlyph name={service.icon} active className="h-28 w-32" />
                  </motion.div>
                  <span className="absolute bottom-2 end-3 font-mono text-[9px] uppercase tracking-widest2 text-anodized">
                    {service.slug}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Activities() {
  const { s, services, lang } = useSite()
  const [openId, setOpenId] = useState(null)

  return (
    <section
      id="activities"
      data-section
      className="relative overflow-hidden border-t border-white/10 py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#080809_0%,rgba(8,8,9,0.7)_30%,rgba(8,8,9,0.7)_70%,#080809_100%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="02">{s('activities.kicker')}</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="display mt-6 text-[clamp(1.8rem,3.6vw,3.1rem)]" data-i18n>
                {s('activities.title')}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:self-end">
            <Reveal delay={0.12}>
              <p className="text-[15px] leading-[1.9] text-anodized" data-i18n>
                {s('activities.intro')}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="mono-label text-ion/80">{services.length}</span>
                <span className="mono-label" data-i18n>
                  {lang === 'fa' ? 'ردیف خدمت فعال' : 'active service lines'}
                </span>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10">
          {services.map((service, index) => (
            <ActivityRow
              key={service.id}
              service={service}
              index={index}
              open={openId === service.id}
              onToggle={() => setOpenId(openId === service.id ? null : service.id)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
