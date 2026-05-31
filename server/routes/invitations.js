import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'
import { requireAuth, requireHrd, requirePelamar } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/invitations
router.get('/', requireHrd, async (req, res) => {
  try {
    const { applicantId, date } = req.query
    let sql = 'SELECT i.*, a.full_name, a.whatsapp FROM invitations i JOIN applicants a ON a.id=i.applicant_id WHERE 1=1'
    const p = []
    if (applicantId) { sql += ' AND i.applicant_id=?'; p.push(applicantId) }
    if (date) { sql += ' AND i.interview_date=?'; p.push(date) }
    sql += ' ORDER BY i.interview_date ASC, i.interview_time ASC'
    const [rows] = await pool.query(sql, p)
    res.json({ ok: true, invitations: rows })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// GET /api/v1/invitations/my
router.get('/my', requirePelamar, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM invitations WHERE applicant_id=? ORDER BY interview_date ASC', [req.session.payload.applicantId])
    res.json({ ok: true, invitations: rows })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// POST /api/v1/invitations
router.post('/', requireHrd, async (req, res) => {
  try {
    const { applicantId, interviewDate, interviewTime, location, notes } = req.body || {}
    if (!applicantId) return res.status(400).json({ ok: false, error: 'applicantId wajib' })
    const id = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query(
      'INSERT INTO invitations (id, applicant_id, interview_date, interview_time, location, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [id, applicantId, interviewDate || null, interviewTime || null, location || null, notes || null]
    )
    // Kirim pesan otomatis
    const dateStr = interviewDate ? new Date(interviewDate).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'
    const content = `📋 Undangan Wawancara\n\n📅 ${dateStr}\n⏰ ${interviewTime || '-'}\n📍 ${location || 'Sencha House'}\n\n${notes || ''}\n\nSilakan konfirmasi kehadiran Anda.`
    const msgId = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query('INSERT INTO messages (id, applicant_id, sender, content) VALUES (?, ?, ?, ?)', [msgId, applicantId, 'hrd', content])
    res.status(201).json({ ok: true, id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// PUT /api/v1/invitations/:id/rsvp
router.put('/:id/rsvp', requirePelamar, async (req, res) => {
  try {
    const { id } = req.params
    const { rsvp } = req.body || {}
    const applicantId = req.session.payload.applicantId
    if (!['hadir', 'tidak'].includes(rsvp)) return res.status(400).json({ ok: false, error: 'rsvp harus hadir/tidak' })
    const [rows] = await pool.query('SELECT id FROM invitations WHERE id=? AND applicant_id=?', [id, applicantId])
    if (!rows.length) return res.status(404).json({ ok: false, error: 'Tidak ditemukan' })
    await pool.query('UPDATE invitations SET rsvp=? WHERE id=?', [rsvp, id])
    const content = rsvp === 'hadir' ? '✅ Saya konfirmasi akan hadir.' : '❌ Mohon maaf, saya tidak dapat hadir.'
    const msgId = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query('INSERT INTO messages (id, applicant_id, sender, content) VALUES (?, ?, ?, ?)', [msgId, applicantId, 'pelamar', content])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// PUT /api/v1/invitations/:id
router.put('/:id', requireHrd, async (req, res) => {
  try {
    const { id } = req.params
    const { status, interviewDate, interviewTime, location, notes } = req.body || {}
    await pool.query(
      `UPDATE invitations SET status=COALESCE(?,status), interview_date=COALESCE(?,interview_date),
       interview_time=COALESCE(?,interview_time), location=COALESCE(?,location), notes=COALESCE(?,notes) WHERE id=?`,
      [status || null, interviewDate || null, interviewTime || null, location || null, notes || null, id]
    )
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
