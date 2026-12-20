import { Router } from 'express'
import { query } from '../db.js'
import { documentUpload } from '../upload.js'

const router = Router()

const buckets = new Map()
function rateLimit(req, res, next) {
  const key = req.ip || 'unknown'
  const now = Date.now()
  const windowMs = 60_000
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs)
  if (hits.length >= 12) {
    return res.status(429).json({ error: 'too_many_requests' })
  }
  hits.push(now)
  buckets.set(key, hits)
  return next()
}

function makeRef(prefix) {
  const stamp = Date.now().toString(36).slice(-4).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase()
  return `${prefix}-${stamp}${rand}`
}

const clean = (value, max = 4000) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)

router.post('/requests', rateLimit, documentUpload.single('attachment'), async (req, res, next) => {
  try {
    const body = req.body || {}
    const fullName = clean(body.full_name, 120)
    const phone = clean(body.phone, 40)
    const email = clean(body.email, 160)
    const company = clean(body.company, 160)
    const description = clean(body.description, 4000)
    const serviceId = Number.parseInt(body.service_id, 10)

    if (fullName.length < 2) return res.status(400).json({ error: 'invalid_name' })
    if (phone.length < 6) return res.status(400).json({ error: 'invalid_phone' })
    if (email && !isEmail(email)) return res.status(400).json({ error: 'invalid_email' })
    if (description.length < 10) return res.status(400).json({ error: 'invalid_description' })

    let serviceLabel = ''
    let resolvedServiceId = null
    if (Number.isFinite(serviceId)) {
      const service = await query('select id, title_fa from services where id = $1', [serviceId])
      if (service.rows[0]) {
        resolvedServiceId = service.rows[0].id
        serviceLabel = service.rows[0].title_fa
      }
    }

    const ref = makeRef('SRV')
    const result = await query(
      `insert into service_requests
        (ref, full_name, company, phone, email, service_id, service_label, description,
         attachment_path, attachment_name, attachment_size)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id, ref, created_at`,
      [
        ref,
        fullName,
        company,
        phone,
        email,
        resolvedServiceId,
        serviceLabel,
        description,
        req.file ? req.file.filename : null,
        req.file ? req.file.originalname.slice(0, 200) : null,
        req.file ? req.file.size : null,
      ],
    )

    res.status(201).json({ ok: true, ref: result.rows[0].ref, createdAt: result.rows[0].created_at })
  } catch (error) {
    next(error)
  }
})

router.post('/consultations', rateLimit, async (req, res, next) => {
  try {
    const body = req.body || {}
    const fullName = clean(body.full_name, 120)
    const phone = clean(body.phone, 40)
    const email = clean(body.email, 160)
    const company = clean(body.company, 160)
    const preferredTime = clean(body.preferred_time, 80)
    const topic = clean(body.topic, 160)
    const message = clean(body.message, 4000)

    if (fullName.length < 2) return res.status(400).json({ error: 'invalid_name' })
    if (phone.length < 6) return res.status(400).json({ error: 'invalid_phone' })
    if (email && !isEmail(email)) return res.status(400).json({ error: 'invalid_email' })
    if (message.length < 10) return res.status(400).json({ error: 'invalid_message' })

    const ref = makeRef('CNS')
    const result = await query(
      `insert into consultations
        (ref, full_name, company, phone, email, preferred_time, topic, message)
       values ($1,$2,$3,$4,$5,$6,$7,$8) returning id, ref, created_at`,
      [ref, fullName, company, phone, email, preferredTime, topic, message],
    )

    res.status(201).json({ ok: true, ref: result.rows[0].ref, createdAt: result.rows[0].created_at })
  } catch (error) {
    next(error)
  }
})

export default router
