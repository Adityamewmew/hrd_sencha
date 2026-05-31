import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'
import { requireAuth, requireHrd } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/messages — inbox HRD
router.get('/', requireHrd, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.applicant_id, a.full_name,
        COUNT(CASE WHEN m.sender='pelamar' AND m.is_read=0 THEN 1 END) as unread,
        MAX(m.created_at) as last_at,
        (SELECT content FROM messages m2 WHERE m2.applicant_id=m.applicant_id ORDER BY m2.created_at DESC LIMIT 1) as last_content
      FROM messages m JOIN applicants a ON a.id=m.applicant_id
      GROUP BY m.applicant_id, a.full_name ORDER BY last_at DESC
    `)
    res.json({ ok: true, inbox: rows })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// GET /api/v1/messages/:applicantId
router.get('/:applicantId', requireAuth, async (req, res) => {
  try {
    const { applicantId } = req.params
    if (req.session.role === 'pelamar' && req.session.payload.applicantId !== applicantId)
      return res.status(403).json({ ok: false, error: 'Akses ditolak' })
    const [rows] = await pool.query('SELECT * FROM messages WHERE applicant_id = ? ORDER BY created_at ASC', [applicantId])
    const readerRole = req.session.role === 'hrd' ? 'pelamar' : 'hrd'
    await pool.query('UPDATE messages SET is_read=1 WHERE applicant_id=? AND sender=? AND is_read=0', [applicantId, readerRole])
    res.json({ ok: true, messages: rows })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// POST /api/v1/messages/:applicantId
router.post('/:applicantId', requireAuth, async (req, res) => {
  try {
    const { applicantId } = req.params
    const { content } = req.body || {}
    if (!content?.trim()) return res.status(400).json({ ok: false, error: 'Pesan kosong' })
    if (req.session.role === 'pelamar' && req.session.payload.applicantId !== applicantId)
      return res.status(403).json({ ok: false, error: 'Akses ditolak' })
    const sender = req.session.role === 'hrd' ? 'hrd' : 'pelamar'
    const id = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query('INSERT INTO messages (id, applicant_id, sender, content) VALUES (?, ?, ?, ?)', [id, applicantId, sender, content.trim()])
    res.status(201).json({ ok: true, id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
