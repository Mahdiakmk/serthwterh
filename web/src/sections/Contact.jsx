import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal'
import SectionLabel from '../components/SectionLabel'
import { useSite } from '../lib/store'

const HUBS = [
  { id: 'hamburg', fa: 'هامبورگ', en: 'Hamburg', x: 196, y: 150, lane: 'DE · EU' },
  { id: 'yokohama', fa: 'یوکوهاما', en: 'Yokohama', x: 392, y: 168, lane: 'JP · APAC' },
  { id: 'busan', fa: 'بوسان', en: 'Busan', x: 372, y: 196, lane: 'KR · APAC' },
  { id: 'istanbul', fa: 'استانبول', en: 'Istanbul', x: 226, y: 196, lane: 'TR · EU' },
  { id: 'shanghai', fa: 'شانگهای', en: 'Shanghai', x: 356, y: 208, lane: 'CN · APAC' },
]

const HUB = { x: 268, y: 208 }

function SupplyMap() {
  const { lang, s } = useSite()
  const [active, setActive] = useState(null)
  const reduced = useReducedMotion()

  return (
    <div className="relative border border-white/10 bg-obsidian/50 p-4 md:p-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <span className="mono-label text-ion/80">LANE MATRIX</span>
        <span className="mono-label" data-i18n>
          {s('contact.map_note')}
        </span>
      </div>

      <svg viewBox="0 0 520 380" className="mt-3 w-full" role="img" aria-label="Supply lanes">
        <defs>
          <radialGradient id="globeGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={HUB.x} cy={HUB.y} r="160" fill="url(#globeGlow)" />

        <g stroke="#E2E8F0" strokeOpacity="0.14" fill="none" strokeWidth="0.8">
          <circle cx={HUB.x} cy={HUB.y} r="150" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="150" ry="150" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="110" ry="150" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="58" ry="150" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="150" ry="112" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="150" ry="58" />
          <line x1={HUB.x - 150} y1={HUB.y} x2={HUB.x + 150} y2={HUB.y} />
        </g>

        {HUBS.map((hub, index) => {
          const isActive = active === hub.id
          const midX = (HUB.x + hub.x) / 2
          const midY = Math.min(HUB.y, hub.y) - 34 - index * 3
          return (
            <g
              key={hub.id}
              onMouseEnter={() => setActive(hub.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(hub.id)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              className="cursor-pointer outline-none"
            >
              <path
                d={`M ${HUB.x} ${HUB.y} Q ${midX} ${midY} ${hub.x} ${hub.y}`}
                fill="none"
                stroke={isActive ? '#00f0ff' : '#5c7683'}
                strokeOpacity={isActive ? 0.95 : 0.5}
                strokeWidth={isActive ? 1.6 : 1}
                strokeDasharray="5 6"
              >
                {!reduced && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-44"
                    dur={isActive ? '1.2s' : '2.6s'}
                    repeatCount="indefinite"
                  />
                )}
              </path>
              <circle
                cx={hub.x}
                cy={hub.y}
                r={isActive ? 5 : 3.2}
                fill={isActive ? '#00f0ff' : '#E2E8F0'}
                fillOpacity={isActive ? 1 : 0.7}
              />
              <circle cx={hub.x} cy={hub.y} r="9" fill="none" stroke="#00f0ff" strokeOpacity={isActive ? 0.7 : 0.18} />
              <text
                x={hub.x + (hub.x > HUB.x ? 12 : -12)}
                y={hub.y - 8}
                textAnchor={hub.x > HUB.x ? 'start' : 'end'}
                className="font-mono"
                fontSize="9"
                letterSpacing="1.6"
                fill={isActive ? '#00f0ff' : '#64748B'}
              >
                {lang === 'fa' ? hub.fa : hub.en}
              </text>
              <text
                x={hub.x + (hub.x > HUB.x ? 12 : -12)}
                y={hub.y + 4}
                textAnchor={hub.x > HUB.x ? 'start' : 'end'}
                className="font-mono"
                fontSize="7"
                letterSpacing="1.2"
                fill="#3f4b5b"
              >
                {hub.lane}
              </text>
            </g>
          )
        })}

        <g>
          <circle cx={HUB.x} cy={HUB.y} r="7" fill="#00f0ff" />
          <circle cx={HUB.x} cy={HUB.y} r="16" fill="none" stroke="#00f0ff" strokeOpacity="0.35">
            {!reduced && (
              <animate attributeName="r" values="10;24;10" dur="3.2s" repeatCount="indefinite" />
            )}
          </circle>
          <circle cx={HUB.x} cy={HUB.y} r="16" fill="none" stroke="#00f0ff" strokeOpacity="0.5" />
          <text
            x={HUB.x}
            y={HUB.y + 34}
            textAnchor="middle"
            className="font-mono"
            fontSize="9"
            letterSpacing="2"
            fill="#E2E8F0"
          >
            {lang === 'fa' ? 'تهران' : 'TEHRAN'}
          </text>
        </g>
      </svg>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
        <span className="mono-label">
          {active
            ? `${HUBS.find((h) => h.id === active)?.[lang] || ''} ↔ ${lang === 'fa' ? 'تهران' : 'Tehran'}`
            : lang === 'fa'
              ? 'روی یک هاب تأمین نگه دارید'
              : 'Hover a supply hub'}
        </span>
        <span className="mono-label text-ion/70">05 / {HUBS.length}</span>
      </div>
    </div>
  )
}

export default function Contact() {
  const { s, t, lang } = useSite()

  const whatsapp = String(s('contact.whatsapp')).replace(/[^\d]/g, '')
  const telegram = String(s('contact.telegram')).replace(/^@/, '')
  const instagram = String(s('contact.instagram')).replace(/^@/, '')
  const linkedin = String(s('contact.linkedin')).replace(/^@/, '')

  const rows = [
    { label: t('contact_call'), value: s('contact.phone'), href: `tel:${s('contact.phone').replace(/\s/g, '')}`, ltr: true },
    { label: t('contact_call'), value: s('contact.phone_alt'), href: `tel:${s('contact.phone_alt').replace(/\s/g, '')}`, ltr: true },
    { label: t('contact_email'), value: s('contact.email'), href: `mailto:${s('contact.email')}`, ltr: true },
    { label: t('contact_address'), value: s('contact.address') },
    { label: t('contact_hours'), value: s('contact.hours') },
  ]

  return (
    <section
      id="contact"
      data-section
      className="relative overflow-hidden border-t border-white/10 py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#080809_0%,rgba(8,8,9,0.9)_25%,rgba(8,8,9,0.95)_80%,#080809_100%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="05">{s('contact.kicker')}</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="display mt-6 text-[clamp(1.8rem,3.6vw,3.1rem)]" data-i18n>
                {s('contact.title')}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <Reveal delay={0.1}>
              <p className="font-mono text-[11px] uppercase leading-relaxed tracking-widest2 text-anodized" data-i18n>
                {s('brand.legal')}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="border-t border-white/15">
              {rows.map((row, index) => (
                <Reveal key={`${row.label}-${index}`} delay={index * 0.05}>
                  <div className="group flex items-start justify-between gap-6 border-b border-white/10 py-5">
                    <span className="mono-label pt-1" data-i18n>
                      {row.label}
                    </span>
                    {row.href ? (
                      <a
                        href={row.href}
                        dir={row.ltr ? 'ltr' : undefined}
                        className="text-end font-display text-[16px] text-platinum transition-colors group-hover:text-ion"
                      >
                        {row.value}
                      </a>
                    ) : (
                      <span className="max-w-[62%] text-end font-display text-[15px] leading-relaxed text-platinum/85" data-i18n>
                        {row.value}
                      </span>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-ion !px-5 !text-[10px]"
              >
                {t('contact_whatsapp')}
              </a>
              <a
                href={`https://t.me/${telegram}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-mech !px-5 !text-[10px]"
              >
                {t('contact_telegram')}
              </a>
              <a
                href={`https://instagram.com/${instagram}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-mech !px-5 !text-[10px]"
              >
                {t('contact_instagram')}
              </a>
              <a
                href={`https://linkedin.com/company/${linkedin}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-mech !px-5 !text-[10px]"
              >
                {t('contact_linkedin')}
              </a>
            </div>

            <div className="mt-10 flex items-center gap-3">
              <span className="mono-label">{lang === 'fa' ? 'مسیر مستقیم تأمین' : 'Direct sourcing line'}</span>
              <span className="h-px flex-1 bg-white/10" />
              <a
                href={`mailto:${s('contact.email')}`}
                dir="ltr"
                className="font-mono text-[11px] tracking-wide text-ion hover:underline"
              >
                {s('contact.email')}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <SupplyMap />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
