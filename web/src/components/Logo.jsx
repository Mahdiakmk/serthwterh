export default function Logo({ className = '', showWordmark = true }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
        <path
          d="M24 3.5 41 13.4v21.2L24 44.5 7 34.6V13.4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          opacity="0.55"
        />
        <circle cx="24" cy="24" r="8.4" fill="none" stroke="#00f0ff" strokeWidth="1.4" />
        <path
          d="M24 15.6v-4.2M24 36.6v-4.2M15.6 24h-4.2M36.6 24h-4.2M18 18l-3-3M30 30l3 3M30 18l3-3M18 30l-3 3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-semibold uppercase tracking-widest2 text-platinum">
            Parseh
          </span>
          <span className="mt-1 font-mono text-[8px] uppercase tracking-widest3 text-anodized">
            Precision supply
          </span>
        </span>
      )}
    </span>
  )
}
