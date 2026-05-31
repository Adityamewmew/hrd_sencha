import { Router } from 'express'
import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'

const router = Router()

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex')

async function createSession(role, payload, ttlHours = 72) {
  const id = uuidv4().replace(/-/g, '')
  const expires = new Date(Date.now() + ttlHours * 3600000)
    .toISOString().slice(0, 19).replace('T', ' ')
  await pool.query(
    'INSERT INTO app_sessions (session_id, role, payload, expires_at) VALUES (?, ?, ?, ?)',
    [id, role, JSON.stringify(payload), expires]
  )
  return id
}

// POST /api/v1/auth/hrd
router.post('/hrd', async (req, res) => {
  try {
    const { username, password } = req.body || {}
    if (!username || !password) return res.status(400).json({ ok: false, error: 'Username dan password wajib' })
    const [rows] = await pool.query(
      'SELECT username FROM hrd_users WHERE username = ? AND password_hash = ?',
      [username.trim(), sha256(password)]
    )
    if (!rows.length) return res.status(401).json({ ok: false, error: 'Login gagal' })
    const sid = await createSession('hrd', { username: username.trim() })
    res.json({ ok: true, sessionId: sid, role: 'hrd' })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// POST /api/v1/auth/pelamar
router.post('/pelamar', async (req, res) => {
  try {
    const nama = (req.body?.nama || req.body?.fullName || '').trim()
    const wa = (req.body?.whatsapp || req.body?.wa || '').replace(/\D+/g, '')
    if (!nama || !wa) return res.status(400).json({ ok: false, error: 'Nama dan WhatsApp wajib' })
    const [rows] = await pool.query('SELECT * FROM applicant_login_index WHERE whatsapp = ?', [wa])
    if (!rows.length) return res.status(401).json({ ok: false, error: 'Data tidak ditemukan' })
    if (rows[0].full_name.toLowerCase() !== nama.toLowerCase())
      return res.status(401).json({ ok: false, error: 'Nama tidak cocok' })
    const sid = await createSession('pelamar', {
      applicantId: rows[0].applicant_id, whatsapp: wa, fullName: rows[0].full_name,
    })
    res.json({ ok: true, sessionId: sid, role: 'pelamar', applicantId: rows[0].applicant_id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// POST /api/v1/auth/anon
router.post('/anon', async (req, res) => {
  try {
    const sid = await createSession('anon', { type: 'anonymous' })
    res.json({ ok: true, sessionId: sid })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// DELETE /api/v1/auth/logout
router.delete('/logout', async (req, res) => {
  try {
    const sid = req.headers['x-session-id']
    if (sid) await pool.query('DELETE FROM app_sessions WHERE session_id = ?', [sid])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
