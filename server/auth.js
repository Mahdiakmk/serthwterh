import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'parseh-dev-only-session-key'
const COOKIE = 'parseh_session'
const MAX_AGE_MS = 12 * 60 * 60 * 1000

export function signSession(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name || '' },
    SECRET,
    { expiresIn: '12h' },
  )
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_MS,
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { path: '/' })
}

export function requireAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE]
  if (!token) return res.status(401).json({ error: 'unauthenticated' })
  try {
    req.admin = jwt.verify(token, SECRET)
    return next()
  } catch {
    return res.status(401).json({ error: 'unauthenticated' })
  }
}
