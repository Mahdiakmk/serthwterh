const GLYPHS = {
  piston: (
    <>
      <rect x="26" y="8" width="48" height="46" rx="3" />
      <path d="M26 22h48M26 34h48" />
      <path d="M50 54v18M42 72h16" />
      <path d="M34 15h8M58 15h8" />
    </>
  ),
  globe: (
    <>
      <circle cx="50" cy="44" r="34" />
      <path d="M16 44h68M50 10c12 10 18 22 18 34s-6 24-18 34c-12-10-18-22-18-34s6-24 18-34z" />
      <path d="M24 26h52M24 62h52" opacity="0.55" />
    </>
  ),
  chain: (
    <>
      <rect x="10" y="30" width="46" height="26" rx="13" />
      <rect x="44" y="30" width="46" height="26" rx="13" />
      <path d="M34 43h30" />
      <path d="M18 43h8M76 43h8" opacity="0.6" />
    </>
  ),
  bearing: (
    <>
      <circle cx="50" cy="44" r="34" />
      <circle cx="50" cy="44" r="20" />
      <circle cx="50" cy="44" r="7" />
      <path d="M50 10v9M50 69v9M16 44h9M75 44h9M26 20l6 6M68 62l6 6M74 20l-6 6M32 62l-6 6" />
    </>
  ),
  matrix: (
    <>
      <rect x="14" y="10" width="72" height="66" rx="2" />
      <path d="M38 10v66M62 10v66M14 32h72M14 54h72" opacity="0.7" />
      <circle cx="26" cy="21" r="3.5" />
      <circle cx="50" cy="43" r="3.5" />
      <circle cx="74" cy="65" r="3.5" />
    </>
  ),
  gear: (
    <>
      <circle cx="50" cy="44" r="26" />
      <circle cx="50" cy="44" r="9" />
      <path d="M50 8v12M50 68v12M14 44h12M74 44h12M25 19l8 8M67 61l8 8M75 19l-8 8M33 61l-8 8" />
    </>
  ),
}

export default function PartGlyph({ name = 'gear', className = '', active = false }) {
  const glyph = GLYPHS[name] || GLYPHS.gear
  return (
    <svg
      viewBox="0 0 100 88"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ color: active ? '#00f0ff' : undefined }}
    >
      <g opacity={active ? 1 : 0.55}>{glyph}</g>
    </svg>
  )
}
