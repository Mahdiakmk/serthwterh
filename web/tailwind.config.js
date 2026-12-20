/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080809',
        abyss: '#050506',
        steel: '#141518',
        'steel-2': '#1B1D22',
        ion: '#00F0FF',
        'ion-dim': '#0A7C86',
        platinum: '#E2E8F0',
        anodized: '#64748B',
        'anodized-2': '#8B98AB',
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Vazirmatn', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.28em',
        widest3: '0.42em',
      },
      transitionTimingFunction: {
        mechanical: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      boxShadow: {
        ion: '0 0 0 1px rgba(0,240,255,0.35), 0 0 40px -8px rgba(0,240,255,0.35)',
      },
    },
  },
  plugins: [],
}
