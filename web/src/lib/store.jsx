import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { apiGet } from './api'
import { UI, dirFor } from './i18n'
import { scrollState } from './scroll'

const ContentContext = createContext(null)
const STORAGE_KEY = 'parseh.lang'

export function ContentProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    return saved === 'en' ? 'en' : 'fa'
  })
  const [content, setContent] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      const data = await apiGet('/content')
      setContent(data)
    } catch (err) {
      setError(err)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = dirFor(lang)
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* storage unavailable */
    }
    // Cinematic transition: typography re-assembles and the 3D camera orbits.
    root.setAttribute('data-lang-flip', 'true')
    scrollState.orbit += Math.PI
    const timer = setTimeout(() => root.removeAttribute('data-lang-flip'), 700)
    return () => clearTimeout(timer)
  }, [lang])

  const settingsMap = useMemo(() => {
    const map = {}
    for (const row of content?.settings || []) {
      map[row.key] = { fa: row.value_fa, en: row.value_en }
    }
    return map
  }, [content])

  const value = useMemo(() => {
    const other = lang === 'fa' ? 'en' : 'fa'
    return {
      lang,
      other,
      dir: dirFor(lang),
      setLang,
      toggleLang: () => setLang((current) => (current === 'fa' ? 'en' : 'fa')),
      content,
      settings: settingsMap,
      services: content?.services || [],
      nav: content?.nav || [],
      highlights: content?.highlights || [],
      metrics: (content?.highlights || []).filter((h) => h.kind === 'metric'),
      advantages: (content?.highlights || []).filter((h) => h.kind === 'advantage'),
      ready: Boolean(content),
      error,
      reload: load,
      t: (key) => UI[lang][key] ?? key,
      s: (key) => settingsMap[key]?.[lang] ?? settingsMap[key]?.[other] ?? '',
      pick: (row, field) => row?.[`${field}_${lang}`] ?? row?.[`${field}_${other}`] ?? '',
    }
  }, [lang, content, settingsMap, error, load])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useSite() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useSite must be used inside ContentProvider')
  return context
}
