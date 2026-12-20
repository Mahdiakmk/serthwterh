import { motion, useReducedMotion } from 'framer-motion'

export default function SectionLabel({ index, children, className = '', align = 'start' }) {
  const reduced = useReducedMotion()
  return (
    <div
      className={`flex items-center gap-4 ${align === 'end' ? 'justify-end' : ''} ${className}`}
    >
      {index && (
        <span className="font-mono text-[10px] tracking-widest2 text-ion/80">{index}</span>
      )}
      <motion.span
        className="h-px w-10 shrink-0 bg-platinum/20"
        initial={reduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        style={{ transformOrigin: 'left center' }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      />
      <span className="mono-label text-platinum/70" data-i18n>
        {children}
      </span>
    </div>
  )
}
