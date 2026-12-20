import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'

export const UPLOAD_DIR = process.env.UPLOAD_DIR || '/data/uploads'
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safe = (file.originalname || 'file')
      .replace(/[^\w.\-]+/g, '_')
      .slice(-64)
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    cb(null, `${unique}-${safe}`)
  },
})

const documentTypes =
  /^(image\/(png|jpe?g|webp)|application\/pdf|application\/zip|application\/vnd\.openxmlformats-officedocument\.|application\/vnd\.ms-excel)/

export const documentUpload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (documentTypes.test(file.mimetype)) return cb(null, true)
    return cb(new Error('unsupported_file_type'))
  },
})

export const imageUpload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(png|jpe?g|webp|avif|svg\+xml)$/.test(file.mimetype)) return cb(null, true)
    return cb(new Error('unsupported_file_type'))
  },
})

export const resolveUpload = (filename) => {
  const resolved = path.resolve(UPLOAD_DIR, path.basename(filename))
  return resolved.startsWith(path.resolve(UPLOAD_DIR)) ? resolved : null
}
