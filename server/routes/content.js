import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

router.get('/content', async (req, res, next) => {
  try {
    const [settings, nav, services, highlights] = await Promise.all([
      query('select key, value_fa, value_en, section, sort from settings order by section, sort, key'),
      query('select id, label_fa, label_en, href, sort from nav_items where visible = true order by sort, id'),
      query(
        `select id, slug, title_fa, title_en, summary_fa, summary_en, detail_fa, detail_en, icon, sort
         from services where published = true order by sort, id`,
      ),
      query(
        `select id, kind, value, unit_fa, unit_en, title_fa, title_en, desc_fa, desc_en, sort
         from highlights order by sort, id`,
      ),
    ])

    res.json({
      settings: settings.rows,
      nav: nav.rows,
      services: services.rows,
      highlights: highlights.rows,
    })
  } catch (error) {
    next(error)
  }
})

export default router
