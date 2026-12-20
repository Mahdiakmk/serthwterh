import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal'
import SectionLabel from '../components/SectionLabel'
import { useSite } from '../lib/store'

const EASE = [0.16, 1, 0.3, 1]

function Field({ label, children, htmlFor, hint }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="field-label" data-i18n>
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-widest2 text-anodized/70">
          {hint}
        </span>
      )}
    </label>
  )
}

function Success({ code, onReset, t }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative flex min-h-[420px] flex-col justify-center overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-ion/60" />
      <div className="mono-label text-ion" data-i18n>
        {t('transmission')}
      </div>
      <p className="mt-6 font-display text-2xl text-platinum" data-i18n>
        {t('success_title')}
      </p>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-anodized" data-i18n>
        {t('success_body')}
      </p>
      <div className="mt-8 border border-white/15 p-5">
        <div className="mono-label" data-i18n>
          {t('success_ref')}
        </div>
        <div className="mt-2 font-mono text-2xl tracking-[0.2em] text-ion" dir="ltr">
          {code}
        </div>
      </div>
      <button type="button" onClick={onReset} className="btn-mech mt-8 self-start">
        {t('success_again')}
      </button>
    </motion.div>
  )
}

function ServiceForm() {
  const { services, pick, t, lang } = useSite()
  const [values, setValues] = useState({
    full_name: '',
    company: '',
    phone: '',
    email: '',
    service_id: '',
    description: '',
  })
  const [file, setFile] = useState(null)
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const fileRef = useRef(null)

  const update = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }))

  const validate = () => {
    if (values.full_name.trim().length < 2) return t('form_required')
    if (values.phone.trim().length < 6) return t('form_invalid_phone')
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
      return t('form_invalid_email')
    }
    if (values.description.trim().length < 10) return t('form_description_short')
    return ''
  }

  const submit = async (event) => {
    event.preventDefault()
    const validation = validate()
    if (validation) {
      setError(validation)
      return
    }
    setError('')
    setState('sending')
    try {
      const form = new FormData()
      Object.entries(values).forEach(([key, value]) => form.append(key, value))
      if (file) form.append('attachment', file)

      const response = await fetch('/api/requests', { method: 'POST', body: form })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const code = data?.error
        if (code === 'file_too_large') throw new Error(t('form_too_large'))
        if (code === 'unsupported_file_type') throw new Error(t('form_bad_type'))
        if (code === 'invalid_email') throw new Error(t('form_invalid_email'))
        if (code === 'invalid_phone') throw new Error(t('form_invalid_phone'))
        if (code === 'invalid_description') throw new Error(t('form_description_short'))
        throw new Error(t('form_error'))
      }
      setReference(data.ref)
      setState('done')
    } catch (err) {
      setError(err.message || t('form_error'))
      setState('idle')
    }
  }

  const reset = () => {
    setValues({ full_name: '', company: '', phone: '', email: '', service_id: '', description: '' })
    setFile(null)
    setReference('')
    setState('idle')
    setError('')
  }

  if (state === 'done') {
    return <Success code={reference} onReset={reset} t={t} />
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label={t('form_full_name')} htmlFor="srv-name">
          <input
            id="srv-name"
            className="field"
            value={values.full_name}
            onChange={update('full_name')}
            autoComplete="name"
            required
          />
        </Field>
        <Field label={t('form_company')} htmlFor="srv-company">
          <input
            id="srv-company"
            className="field"
            value={values.company}
            onChange={update('company')}
            autoComplete="organization"
          />
        </Field>
        <Field label={t('form_phone')} htmlFor="srv-phone">
          <input
            id="srv-phone"
            className="field"
            value={values.phone}
            onChange={update('phone')}
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            required
          />
        </Field>
        <Field label={t('form_email')} htmlFor="srv-email">
          <input
            id="srv-email"
            className="field"
            value={values.email}
            onChange={update('email')}
            inputMode="email"
            dir="ltr"
            autoComplete="email"
          />
        </Field>
      </div>

      <Field label={t('form_service')} htmlFor="srv-service">
        <select
          id="srv-service"
          className="field appearance-none"
          value={values.service_id}
          onChange={update('service_id')}
        >
          <option value="">{t('form_select_service')}</option>
          {services.map((service) => (
            <option key={service.id} value={service.id} className="bg-steel">
              {pick(service, 'title')}
            </option>
          ))}
        </select>
      </Field>

      <Field label={t('form_description')} htmlFor="srv-description" hint={t('form_description_hint')}>
        <textarea
          id="srv-description"
          className="field min-h-[110px] resize-y"
          value={values.description}
          onChange={update('description')}
          rows={4}
          required
        />
      </Field>

      <div>
        <span className="field-label" data-i18n>
          {t('form_attachment')}
        </span>
        <input
          ref={fileRef}
          type="file"
          id="srv-file"
          className="sr-only"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.zip,.xlsx,.docx"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-mech !min-h-[44px] !px-4 !text-[10px]"
          >
            {t('form_choose_file')}
          </button>
          <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-anodized" dir="ltr">
            {file ? file.name : t('form_attachment_hint')}
          </span>
          {file && (
            <button
              type="button"
              onClick={() => {
                setFile(null)
                if (fileRef.current) fileRef.current.value = ''
              }}
              className="font-mono text-[10px] uppercase tracking-widest2 text-anodized hover:text-platinum"
            >
              {t('form_remove_file')}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="border-s-2 border-red-400/70 ps-3 text-[13px] text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="btn-ion w-full disabled:opacity-60"
      >
        {state === 'sending' ? t('form_submitting') : t('form_submit')}
      </button>
      <p className="font-mono text-[9px] uppercase tracking-widest2 text-anodized/60">
        {lang === 'fa' ? 'SECURE CHANNEL · TLS 1.3' : 'SECURE CHANNEL · TLS 1.3'}
      </p>
    </form>
  )
}

function ConsultForm() {
  const { t, lang } = useSite()
  const [values, setValues] = useState({
    full_name: '',
    company: '',
    phone: '',
    email: '',
    preferred_time: '',
    topic: '',
    message: '',
  })
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')

  const update = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    if (values.full_name.trim().length < 2) return setError(t('form_required'))
    if (values.phone.trim().length < 6) return setError(t('form_invalid_phone'))
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
      return setError(t('form_invalid_email'))
    }
    if (values.message.trim().length < 10) return setError(t('form_description_short'))

    setError('')
    setState('sending')
    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(t('form_error'))
      setReference(data.ref)
      setState('done')
    } catch (err) {
      setError(err.message || t('form_error'))
      setState('idle')
    }
  }

  const reset = () => {
    setValues({
      full_name: '',
      company: '',
      phone: '',
      email: '',
      preferred_time: '',
      topic: '',
      message: '',
    })
    setReference('')
    setState('idle')
    setError('')
  }

  if (state === 'done') {
    return <Success code={reference} onReset={reset} t={t} />
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label={t('form_full_name')} htmlFor="cns-name">
          <input
            id="cns-name"
            className="field"
            value={values.full_name}
            onChange={update('full_name')}
            autoComplete="name"
            required
          />
        </Field>
        <Field label={t('form_company')} htmlFor="cns-company">
          <input
            id="cns-company"
            className="field"
            value={values.company}
            onChange={update('company')}
            autoComplete="organization"
          />
        </Field>
        <Field label={t('form_phone')} htmlFor="cns-phone">
          <input
            id="cns-phone"
            className="field"
            value={values.phone}
            onChange={update('phone')}
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            required
          />
        </Field>
        <Field label={t('form_email')} htmlFor="cns-email">
          <input
            id="cns-email"
            className="field"
            value={values.email}
            onChange={update('email')}
            inputMode="email"
            dir="ltr"
            autoComplete="email"
          />
        </Field>
      </div>

      <Field label={t('consult_time')} htmlFor="cns-time">
        <select
          id="cns-time"
          className="field appearance-none"
          value={values.preferred_time}
          onChange={update('preferred_time')}
        >
          <option value="">{t('form_select_service')}</option>
          <option value="morning" className="bg-steel">
            {t('consult_morning')}
          </option>
          <option value="afternoon" className="bg-steel">
            {t('consult_afternoon')}
          </option>
          <option value="evening" className="bg-steel">
            {t('consult_evening')}
          </option>
        </select>
      </Field>

      <Field label={t('consult_topic')} htmlFor="cns-topic">
        <input
          id="cns-topic"
          className="field"
          value={values.topic}
          onChange={update('topic')}
        />
      </Field>

      <Field label={t('consult_message')} htmlFor="cns-message">
        <textarea
          id="cns-message"
          className="field min-h-[90px] resize-y"
          value={values.message}
          onChange={update('message')}
          rows={3}
          required
        />
      </Field>

      {error && (
        <p role="alert" className="border-s-2 border-red-400/70 ps-3 text-[13px] text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="btn-mech w-full !border-ion/40 !text-ion hover:!bg-ion/10 disabled:opacity-60"
      >
        {state === 'sending' ? t('form_submitting') : t('consult_submit')}
      </button>
      <p className="font-mono text-[9px] uppercase tracking-widest2 text-anodized/60">
        {lang === 'fa' ? 'زمان پاسخ: کمتر از یک روز کاری' : 'Response time: under one business day'}
      </p>
    </form>
  )
}

function Panel({ code, label, kicker, title, intro, children, accent = false }) {
  return (
    <Reveal className="relative h-full">
      <div
        className={`relative flex h-full flex-col border p-6 md:p-9 ${
          accent ? 'border-ion/25 bg-obsidian/60' : 'border-white/10 bg-obsidian/55'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="mono-label text-ion/80">{code}</span>
          <span className="mono-label">{label}</span>
        </div>

        <div className="mt-7">
          <div className="mono-label" data-i18n>
            {kicker}
          </div>
          <h3 className="mt-3 font-display text-[clamp(1.3rem,2vw,1.75rem)] text-platinum" data-i18n>
            {title}
          </h3>
          <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-anodized" data-i18n>
            {intro}
          </p>
        </div>

        {children}
      </div>
    </Reveal>
  )
}

export default function RequestForms() {
  const { s, lang } = useSite()

  return (
    <section
      id="request"
      data-section
      className="relative overflow-hidden border-t border-white/10 py-24 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#080809_0%,rgba(8,8,9,0.92)_20%,rgba(8,8,9,0.94)_80%,#080809_100%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="04">{s('request.kicker')}</SectionLabel>
            <Reveal delay={0.05}>
              <h2 className="display mt-6 text-[clamp(1.8rem,3.6vw,3.1rem)]" data-i18n>
                {s('request.title')}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:self-end">
            <Reveal delay={0.1}>
              <p className="text-[15px] leading-[1.9] text-anodized" data-i18n>
                {s('request.intro')}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Panel
              code="SRV / 01"
              label={lang === 'fa' ? 'برگ مشخصات' : 'Spec sheet'}
              kicker={s('request.kicker')}
              title={s('request.title')}
              intro={s('request.intro')}
              accent
            >
              <ServiceForm />
            </Panel>
          </div>
          <div className="lg:col-span-5">
            <Panel
              code="CNS / 02"
              label={lang === 'fa' ? 'جلسه مشاوره' : 'Consultation'}
              kicker={s('consult.kicker')}
              title={s('consult.title')}
              intro={s('consult.intro')}
            >
              <ConsultForm />
            </Panel>
          </div>
        </div>
      </div>
    </section>
  )
}
