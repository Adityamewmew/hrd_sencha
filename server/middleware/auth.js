import pool from '../db/connection.js'

export async function getSession(sessionId) {
  if (!sessionId) return null
  const [rows] = await pool.query(
    'SELECT * FROM app_sessions WHERE session_id = ? AND expires_at > NOW()',
    [sessionId]
  )
  if (!rows.length) return null
  const r = rows[0]
  return {
    sessionId: r.session_id,
    role: r.role,
    payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
  }
}

export async function requireAuth(req, res, next) {
  const session = await getSession(req.headers['x-session-id']).catch(() => null)
  if (!session) return res.status(401).json({ ok: false, error: 'Sesi tidak valid' })
  req.session = session
  next()
}

export async function requireHrd(req, res, next) {
  const session = await getSession(req.headers['x-session-id']).catch(() => null)
  if (!session || session.role !== 'hrd') return res.status(403).json({ ok: false, error: 'Akses ditolak' })
  req.session = session
  next()
}

export async function requirePelamar(req, res, next) {
  const session = await getSession(req.headers['x-session-id']).catch(() => null)
  if (!session || session.role !== 'pelamar') return res.status(403).json({ ok: false, error: 'Akses ditolak' })
  req.session = session
  next()
}
