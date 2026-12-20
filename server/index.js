import fs from 'node:fs'
import express from 'express'
import cookieParser from 'cookie-parser'
import { pool, waitForDb } from './db.js'
import { UPLOAD_DIR, resolveUpload } from './upload.js'
import contentRoutes from './routes/content.js'
import requestRoutes from './routes/requests.js'
import adminRoutes from './routes/admin.js'

const app = express()
const PORT = Number.parseInt(process.env.PORT, 10) || 4000

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('select 1')
    res.json({ status: 'ok' })
  } catch {
    res.status(503).json({ status: 'degraded' })
  }
})

// Uploaded media is served read-only from the upload volume.
app.get('/api/media/:filename', (req, res) => {
  const filePath = resolveUpload(req.params.filename)
  if (!filePath || !fs.existsSync(filePath)) return res.status(404).json({ error: 'not_found' })
  return res.sendFile(filePath, { headers: { 'Cache-Control': 'public, max-age=86400' } })
})

app.use('/api', contentRoutes)
app.use('/api', requestRoutes)
app.use('/api/admin', adminRoutes)

app.use((req, res) => res.status(404).json({ error: 'not_found' }))

app.use((error, req, res, next) => {
  if (error?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'file_too_large' })
  }
  if (error?.message === 'unsupported_file_type') {
    return res.status(415).json({ error: 'unsupported_file_type' })
  }
  console.error(error)
  return res.status(500).json({ error: 'server_error' })
})

await waitForDb()
fs.mkdirSync(UPLOAD_DIR, { recursive: true })
app.listen(PORT, '0.0.0.0', () => {
  console.log(`parseh api listening on ${PORT}`)
})
