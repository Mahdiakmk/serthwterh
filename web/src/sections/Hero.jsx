import { motion, useReducedMotion } from 'framer-motion'
import { useSite } from '../lib/store'

const EASE = [0.16, 1, 0.3, 1]

export default function Hero() {
  const { s, metrics, t, lang, other } = useSite()
  const reduced = useReducedMotion()
  const headline = s('hero.headline')
  const otherHeadline =
    lang === 'fa' ? undefined : undefined

  const words = headline.split(' ')

  return (
    <section
      id="home"
      data-section
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 md:px-10">
        <div className="grid items-end gap-12 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <motion.div
              className="mb-8 flex items-center gap-4"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE }}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 animate-[ion-pulse_2.4s_ease-in-out_infinite] rounded-full bg-ion" />
              </span>
              <span className="mono-label text-platinum/70" data-i18n>
                {s('hero.eyebrow')}
              </span>
            </motion.div>

            <h1 className="display text-[clamp(2.1rem,5.6vw,4.6rem)]">
              {words.map((word, index) => (
                <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-1 align-bottom">
                  <motion.span
                    className="inline-block"
                    data-i18n
                    initial={reduced ? false : { y: '110%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 1.05,
                      delay: 0.18 + index * 0.07,
                      ease: EASE,
                    }}
                  >
                    {word}
                    {index < words.length - 1 ? '\u00A0' : ''}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              className="mt-7 max-w-xl text-[17px] leading-[1.8] text-anodized-2 md:text-[19px]"
              data-i18n
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6, ease: EASE }}
            >
              {s('hero.sub')}
            </motion.p>

            <motion.div
              className="mt-10 flex flex-wrap items-center gap-3"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.78, ease: EASE }}
            >
              <a href="#about" className="btn-ion">
                {s('hero.cta_primary')}
              </a>
              <a href="#request" className="btn-mech">
                {s('hero.cta_secondary')}
              </a>
            </motion.div>
          </div>

          <motion.div
            className="lg:col-span-4 lg:text-end"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, delay: 1, ease: EASE }}
          >
            <p className="font-display text-[13px] uppercase leading-relaxed tracking-widest2 text-anodized">
              {lang === 'fa' ? 'Smart Automotive Parts Supply Beyond Borders' : 'تأمین هوشمند قطعات خودرو، فراتر از مرزها'}
            </p>
            <div className="mt-6 flex items-center gap-3 lg:justify-end">
              <span className="mono-label">35.6892° N / 51.3890° E</span>
              <span className="h-px w-10 bg-platinum/20" />
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-obsidian/40 backdrop-blur-[2px]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-stretch px-5 md:px-10">
          {metrics.slice(0, 4).map((metric, index) => (
            <div
              key={metric.id}
              className={`flex flex-1 basis-1/2 items-baseline gap-3 py-5 md:basis-auto ${
                index > 0 ? 'md:border-s md:border-white/10 md:ps-6' : ''
              }`}
            >
              <span className="font-display text-2xl font-medium text-platinum md:text-3xl">
                {metric.value}
              </span>
              <span className="mono-label text-ion/80" data-i18n>
                {lang === 'fa' ? metric.unit_fa : metric.unit_en}
              </span>
              <span className="mono-label ms-auto hidden md:ms-4 md:inline" data-i18n>
                {lang === 'fa' ? metric.title_fa : metric.title_en}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-3 py-5 md:border-s md:border-white/10 md:ps-6">
            <span className="mono-label">{t('scroll')}</span>
            <span className="relative block h-8 w-px overflow-hidden bg-white/15">
              <span className="absolute inset-x-0 top-0 h-3 animate-[scan_2.6s_ease-in-out_infinite] bg-ion" />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
