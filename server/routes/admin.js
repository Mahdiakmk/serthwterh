import fs from 'node:fs'
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { imageUpload, resolveUpload } from '../upload.js'
import {
  clearSessionCookie,
  requireAdmin,
  setSessionCookie,
  signSession,
} from '../auth.js'

const router = Router()

const STATUSES = ['new', 'in_progress', 'quoted', 'won', 'closed', 'archived']
const TABLES = {
  service: { table: 'service_requests', label: 'service request' },
  consultation: { table: 'consultations', label: 'consultation' },
}

const str = (value, max = 4000) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''
const bool = (value, fallback = true) =>
  typeof value === 'boolean' ? value : fallback
const int = (value, fallback = 0) => {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

router.post('/login', async (req, res, next) => {
  try {
    const email = str(req.body?.email, 160).toLowerCase()
    const password = str(req.body?.password, 200)
    if (!email || !password) return res.status(400).json({ error: 'missing_credentials' })

    const result = await query('select id, email, name, password_hash from admins where lower(email) = $1', [email])
    const admin = result.rows[0]
    if (!admin) return res.status(401).json({ error: 'invalid_credentials' })

    const valid = await bcrypt.compare(password, admin.password_hash)
    if (!valid) return res.status(401).json({ error: 'invalid_credentials' })

    setSessionCookie(res, signSession(admin))
    res.json({ ok: true, admin: { id: admin.id, email: admin.email, name: admin.name } })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', (req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin })
})

router.post('/password', requireAdmin, async (req, res, next) => {
  try {
    const current = str(req.body?.current_password, 200)
    const next_ = str(req.body?.new_password, 200)
    if (next_.length < 8) return res.status(400).json({ error: 'weak_password' })

    const result = await query('select password_hash from admins where id = $1', [req.admin.id])
    const valid = await bcrypt.compare(current, result.rows[0]?.password_hash || '')
    if (!valid) return res.status(401).json({ error: 'invalid_credentials' })

    const hash = await bcrypt.hash(next_, 10)
    await query('update admins set password_hash = $1 where id = $2', [hash, req.admin.id])
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

router.get('/overview', requireAdmin, async (req, res, next) => {
  try {
    const [requests, consultations, services, media] = await Promise.all([
      query(`select count(*)::int as total,
                    count(*) filter (where status = 'new')::int as fresh
             from service_requests`),
      query(`select count(*)::int as total,
                    count(*) filter (where status = 'new')::int as fresh
             from consultations`),
      query('select count(*)::int as total from services'),
      query('select count(*)::int as total from media'),
    ])
    res.json({
      requests: requests.rows[0],
      consultations: consultations.rows[0],
      services: services.rows[0].total,
      media: media.rows[0].total,
    })
  } catch (error) {
    next(error)
  }
})

/* ------------------------------- settings ------------------------------- */

router.get('/settings', requireAdmin, async (req, res, next) => {
  try {
    const result = await query(
      'select key, value_fa, value_en, section, sort from settings order by section, sort, key',
    )
    res.json({ settings: result.rows })
  } catch (error) {
    next(error)
  }
})

router.put('/settings', requireAdmin, async (req, res, next) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : []
    for (const item of items) {
      const key = str(item?.key, 120)
      if (!key) continue
      await query(
        `update settings set value_fa = $2, value_en = $3, updated_at = now() where key = $1`,
        [key, str(item.value_fa, 8000), str(item.value_en, 8000)],
      )
    }
    const result = await query(
      'select key, value_fa, value_en, section, sort from settings order by section, sort, key',
    )
    res.json({ ok: true, settings: result.rows })
  } catch (error) {
    next(error)
  }
})

/* ------------------------------- services ------------------------------- */

const slugify = (value) =>
  str(value, 80)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || `service-${Date.now().toString(36)}`

router.get('/services', requireAdmin, async (req, res, next) => {
  try {
    const result = await query('select * from services order by sort, id')
    res.json({ services: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/services', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `insert into services
        (slug, title_fa, title_en, summary_fa, summary_en, detail_fa, detail_en, icon, sort, published)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
      [
        str(body.slug, 80) || slugify(body.title_en || body.title_fa),
        str(body.title_fa, 160),
        str(body.title_en, 160),
        str(body.summary_fa, 600),
        str(body.summary_en, 600),
        str(body.detail_fa, 3000),
        str(body.detail_en, 3000),
        str(body.icon, 40) || 'gear',
        int(body.sort, 99),
        bool(body.published, true),
      ],
    )
    res.status(201).json({ service: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.put('/services/:id', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `update services set
        title_fa = $2, title_en = $3, summary_fa = $4, summary_en = $5,
        detail_fa = $6, detail_en = $7, icon = $8, sort = $9, published = $10
       where id = $1 returning *`,
      [
        int(req.params.id),
        str(body.title_fa, 160),
        str(body.title_en, 160),
        str(body.summary_fa, 600),
        str(body.summary_en, 600),
        str(body.detail_fa, 3000),
        str(body.detail_en, 3000),
        str(body.icon, 40) || 'gear',
        int(body.sort, 99),
        bool(body.published, true),
      ],
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json({ service: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/services/:id', requireAdmin, async (req, res, next) => {
  try {
    await query('delete from services where id = $1', [int(req.params.id)])
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

/* --------------------------------- nav ---------------------------------- */

router.get('/nav', requireAdmin, async (req, res, next) => {
  try {
    const result = await query('select * from nav_items order by sort, id')
    res.json({ nav: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/nav', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `insert into nav_items (label_fa, label_en, href, sort, visible)
       values ($1,$2,$3,$4,$5) returning *`,
      [
        str(body.label_fa, 80),
        str(body.label_en, 80),
        str(body.href, 120) || '#',
        int(body.sort, 99),
        bool(body.visible, true),
      ],
    )
    res.status(201).json({ item: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.put('/nav/:id', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `update nav_items set label_fa = $2, label_en = $3, href = $4, sort = $5, visible = $6
       where id = $1 returning *`,
      [
        int(req.params.id),
        str(body.label_fa, 80),
        str(body.label_en, 80),
        str(body.href, 120) || '#',
        int(body.sort, 99),
        bool(body.visible, true),
      ],
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json({ item: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/nav/:id', requireAdmin, async (req, res, next) => {
  try {
    await query('delete from nav_items where id = $1', [int(req.params.id)])
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

/* ------------------------------ highlights ------------------------------ */

router.get('/highlights', requireAdmin, async (req, res, next) => {
  try {
    const result = await query('select * from highlights order by sort, id')
    res.json({ highlights: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/highlights', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `insert into highlights (kind, value, unit_fa, unit_en, title_fa, title_en, desc_fa, desc_en, sort)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
      [
        str(body.kind, 20) === 'advantage' ? 'advantage' : 'metric',
        str(body.value, 20),
        str(body.unit_fa, 30),
        str(body.unit_en, 30),
        str(body.title_fa, 120),
        str(body.title_en, 120),
        str(body.desc_fa, 600),
        str(body.desc_en, 600),
        int(body.sort, 99),
      ],
    )
    res.status(201).json({ highlight: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.put('/highlights/:id', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    const result = await query(
      `update highlights set kind = $2, value = $3, unit_fa = $4, unit_en = $5,
        title_fa = $6, title_en = $7, desc_fa = $8, desc_en = $9, sort = $10
       where id = $1 returning *`,
      [
        int(req.params.id),
        str(body.kind, 20) === 'advantage' ? 'advantage' : 'metric',
        str(body.value, 20),
        str(body.unit_fa, 30),
        str(body.unit_en, 30),
        str(body.title_fa, 120),
        str(body.title_en, 120),
        str(body.desc_fa, 600),
        str(body.desc_en, 600),
        int(body.sort, 99),
      ],
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json({ highlight: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/highlights/:id', requireAdmin, async (req, res, next) => {
  try {
    await query('delete from highlights where id = $1', [int(req.params.id)])
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

/* ------------------------------- requests ------------------------------- */

router.get('/requests', requireAdmin, async (req, res, next) => {
  try {
    const type = TABLES[req.query.type] ? req.query.type : 'service'
    const { table } = TABLES[type]
    const status = str(req.query.status, 20)
    const params = []
    let where = ''
    if (STATUSES.includes(status)) {
      params.push(status)
      where = 'where status = $1'
    }
    const result = await query(
      `select * from ${table} ${where} order by created_at desc limit 200`,
      params,
    )
    res.json({ type, items: result.rows })
  } catch (error) {
    next(error)
  }
})

router.patch('/requests/:type/:id', requireAdmin, async (req, res, next) => {
  try {
    const type = req.params.type
    if (!TABLES[type]) return res.status(400).json({ error: 'invalid_type' })
    const status = str(req.body?.status, 20)
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'invalid_status' })
    const notes = str(req.body?.notes, 2000)

    const result = await query(
      `update ${TABLES[type].table} set status = $2, notes = $3 where id = $1 returning *`,
      [int(req.params.id), status, notes],
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'not_found' })
    res.json({ item: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/requests/:type/:id', requireAdmin, async (req, res, next) => {
  try {
    const type = req.params.type
    if (!TABLES[type]) return res.status(400).json({ error: 'invalid_type' })
    await query(`delete from ${TABLES[type].table} where id = $1`, [int(req.params.id)])
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

router.get('/requests/:type/:id/attachment', requireAdmin, async (req, res, next) => {
  try {
    const type = req.params.type
    if (!TABLES[type]) return res.status(400).json({ error: 'invalid_type' })
    const result = await query(
      `select attachment_path, attachment_name from ${TABLES[type].table} where id = $1`,
      [int(req.params.id)],
    )
    const row = result.rows[0]
    if (!row?.attachment_path) return res.status(404).json({ error: 'no_attachment' })
    const filePath = resolveUpload(row.attachment_path)
    if (!filePath || !fs.existsSync(filePath)) return res.status(404).json({ error: 'file_missing' })
    res.download(filePath, row.attachment_name || row.attachment_path)
  } catch (error) {
    next(error)
  }
})

/* --------------------------------- media -------------------------------- */

router.get('/media', requireAdmin, async (req, res, next) => {
  try {
    const result = await query('select * from media order by created_at desc')
    res.json({ media: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/media', requireAdmin, imageUpload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'missing_file' })
    const result = await query(
      `insert into media (filename, original_name, mime, size)
       values ($1,$2,$3,$4) returning *`,
      [req.file.filename, req.file.originalname.slice(0, 200), req.file.mimetype, req.file.size],
    )
    res.status(201).json({ item: result.rows[0], url: `/api/media/${req.file.filename}` })
  } catch (error) {
    next(error)
  }
})

router.delete('/media/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await query('delete from media where id = $1 returning filename', [
      int(req.params.id),
    ])
    const file = result.rows[0]
    if (file) {
      const filePath = resolveUpload(file.filename)
      if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath)
    }
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

export default router
