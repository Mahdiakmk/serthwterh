export function Panel({ title, meta, actions, children, className = '' }) {
  return (
    <section className={`border border-white/10 bg-steel/40 ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-medium text-platinum">{title}</h2>
            {meta && (
              <p className="mt-1 font-mono text-[9px] uppercase tracking-widest2 text-anodized">
                {meta}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

export function Label({ children }) {
  return (
    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-widest2 text-anodized">
      {children}
    </span>
  )
}

const inputClass =
  'min-h-[40px] w-full border border-white/12 bg-obsidian/60 px-3 py-2 text-[13.5px] text-platinum outline-none transition-colors focus:border-ion/60'

export function TextInput({ className = '', ...props }) {
  return <input className={`${inputClass} ${className}`} {...props} />
}

export function TextArea({ className = '', rows = 4, ...props }) {
  return <textarea rows={rows} className={`${inputClass} resize-y ${className}`} {...props} />
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${inputClass} appearance-none ${className}`} {...props}>
      {children}
    </select>
  )
}

export function Button({ variant = 'ghost', className = '', children, ...props }) {
  const styles =
    variant === 'primary'
      ? 'bg-ion text-obsidian hover:brightness-110'
      : variant === 'danger'
        ? 'border border-red-400/40 text-red-300 hover:bg-red-500/10'
        : 'border border-white/15 text-platinum hover:border-ion/50'
  return (
    <button
      type="button"
      className={`inline-flex min-h-[38px] items-center justify-center gap-2 px-4 font-mono text-[10px] uppercase tracking-widest2 transition-colors disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

const STATUS_STYLES = {
  new: 'border-ion/50 text-ion',
  in_progress: 'border-amber-400/40 text-amber-300',
  quoted: 'border-sky-400/40 text-sky-300',
  won: 'border-emerald-400/40 text-emerald-300',
  closed: 'border-white/20 text-anodized',
  archived: 'border-white/10 text-anodized/70',
}

export function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest2 ${
        STATUS_STYLES[status] || STATUS_STYLES.closed
      }`}
    >
      {status.replace('_', ' ')}
    </span>
  )
}

export function Empty({ children }) {
  return (
    <div className="flex min-h-[120px] items-center justify-center border border-dashed border-white/10 font-mono text-[10px] uppercase tracking-widest2 text-anodized">
      {children}
    </div>
  )
}

export function Notice({ tone = 'info', children }) {
  const tones = {
    info: 'border-ion/30 text-ion/90',
    error: 'border-red-400/40 text-red-300',
    success: 'border-emerald-400/40 text-emerald-300',
  }
  if (!children) return null
  return (
    <div className={`mb-4 border-s-2 px-3 py-2 text-[12.5px] ${tones[tone]}`}>{children}</div>
  )
}
