import Logo from './Logo'
import { useSite } from '../lib/store'

export default function Footer() {
  const { s, nav, services, pick, lang, setLang, t } = useSite()
  const year = new Date().getFullYear()

  return (
    <footer className="relative z-10 border-t border-white/10 bg-obsidian/90 pt-16">
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-12 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm text-[13.5px] leading-relaxed text-anodized" data-i18n>
              {s('footer.about')}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="mono-label text-ion/80">{s('brand.tagline')}</span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="mono-label" data-i18n>
              {t('footer_nav')}
            </div>
            <ul className="mt-4 space-y-2.5">
              {nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    data-i18n
                    className="text-[13.5px] text-platinum/70 transition-colors hover:text-ion"
                  >
                    {pick(item, 'label')}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="mono-label" data-i18n>
              {t('footer_activities')}
            </div>
            <ul className="mt-4 space-y-2.5">
              {services.slice(0, 5).map((service) => (
                <li key={service.id}>
                  <a
                    href="#activities"
                    data-i18n
                    className="text-[13px] text-platinum/70 transition-colors hover:text-ion"
                  >
                    {pick(service, 'title')}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="mono-label" data-i18n>
              {t('footer_social')}
            </div>
            <ul className="mt-4 space-y-2.5">
              {[
                ['WhatsApp', `https://wa.me/${String(s('contact.whatsapp')).replace(/[^\d]/g, '')}`],
                ['Telegram', `https://t.me/${String(s('contact.telegram')).replace(/^@/, '')}`],
                ['Instagram', `https://instagram.com/${String(s('contact.instagram')).replace(/^@/, '')}`],
                ['LinkedIn', `https://linkedin.com/company/${String(s('contact.linkedin')).replace(/^@/, '')}`],
              ].map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-[13px] text-platinum/70 transition-colors hover:text-ion"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mono-label mt-8" data-i18n>
              {t('footer_lang')}
            </div>
            <div className="mt-3 inline-flex border border-white/15">
              <button
                type="button"
                onClick={() => setLang('fa')}
                className={`h-9 px-3 font-mono text-[10px] tracking-widest2 transition-colors ${
                  lang === 'fa' ? 'bg-ion text-obsidian' : 'text-anodized hover:text-platinum'
                }`}
              >
                FA
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`h-9 px-3 font-mono text-[10px] tracking-widest2 transition-colors ${
                  lang === 'en' ? 'bg-ion text-obsidian' : 'text-anodized hover:text-platinum'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6">
          <span className="mono-label" data-i18n>
            {s('footer.copyright')}
          </span>
          <div className="flex items-center gap-5">
            <a href="/admin" className="mono-label transition-colors hover:text-platinum" data-i18n>
              {t('footer_admin')}
            </a>
            <span className="mono-label text-anodized/50">{year}</span>
          </div>
        </div>

        <div className="relative -mb-6 overflow-hidden md:-mb-10">
          <div className="select-none whitespace-nowrap text-center font-display text-[clamp(4rem,15vw,13rem)] font-semibold uppercase leading-none tracking-tight text-transparent [-webkit-text-stroke:1px_rgba(226,232,240,0.08)]">
            PARSEH
          </div>
        </div>
      </div>
    </footer>
  )
}
