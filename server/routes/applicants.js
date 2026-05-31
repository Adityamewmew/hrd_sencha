import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'
import { requireAuth, requireHrd } from '../middleware/auth.js'

const router = Router()

const parseJson = (v) => {
  if (!v) return null
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch { return null }
}

const fmt = (r) => ({
  id: r.id, fullName: r.full_name, birthDate: r.birth_date,
  whatsapp: r.whatsapp, stillWorking: !!r.still_working,
  positions: parseJson(r.positions) || [], skills: r.skills,
  status: r.status, photo: r.photo, cvPdf: r.cv_pdf,
  cvPhotos: parseJson(r.cv_photos) || [], docPhotos: parseJson(r.doc_photos) || [],
  notes: r.notes, createdAt: r.created_at, updatedAt: r.updated_at,
})

const fmtLight = (r) => ({
  id: r.id, fullName: r.full_name, birthDate: r.birth_date,
  whatsapp: r.whatsapp, stillWorking: !!r.still_working,
  positions: parseJson(r.positions) || [], status: r.status,
  createdAt: r.created_at, updatedAt: r.updated_at,
})

// GET /api/v1/applicants
router.get('/', requireHrd, async (req, res) => {
  try {
    const { status, search, limit = 50, offset = 0, light } = req.query
    let sql = 'SELECT * FROM applicants WHERE 1=1'
    const params = []
    if (status) { sql += ' AND status = ?'; params.push(status) }
    if (search) { sql += ' AND (full_name LIKE ? OR whatsapp LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
    sql += ' ORDER BY updated_at DESC LIMIT ? OFFSET ?'
    params.push(parseInt(limit), parseInt(offset))
    const [rows] = await pool.query(sql, params)

    let countSql = 'SELECT COUNT(*) as total FROM applicants WHERE 1=1'
    const cp = []
    if (status) { countSql += ' AND status = ?'; cp.push(status) }
    if (search) { countSql += ' AND (full_name LIKE ? OR whatsapp LIKE ?)'; cp.push(`%${search}%`, `%${search}%`) }
    const [[{ total }]] = await pool.query(countSql, cp)

    res.json({ ok: true, docs: light ? rows.map(fmtLight) : rows.map(fmt), total, hasMore: rows.length >= parseInt(limit) })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// GET /api/v1/applicants/search-public
router.get('/search-public', async (req, res) => {
  try {
    const { nama } = req.query
    if (!nama || nama.trim().length < 2) return res.status(400).json({ ok: false, error: 'Nama minimal 2 karakter' })
    const [rows] = await pool.query(
      'SELECT id, full_name, birth_date, positions, status, created_at FROM applicants WHERE full_name LIKE ? LIMIT 10',
      [`%${nama.trim()}%`]
    )
    res.json({ ok: true, docs: rows.map((r) => ({ id: r.id, fullName: r.full_name, birthDate: r.birth_date, positions: parseJson(r.positions) || [], status: r.status, createdAt: r.created_at })) })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// GET /api/v1/applicants/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    if (req.session.role === 'pelamar' && req.session.payload.applicantId !== id)
      return res.status(403).json({ ok: false, error: 'Akses ditolak' })
    const [rows] = await pool.query('SELECT * FROM applicants WHERE id = ?', [id])
    if (!rows.length) return res.status(404).json({ ok: false, error: 'Tidak ditemukan' })
    res.json({ ok: true, data: fmt(rows[0]) })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// POST /api/v1/applicants
router.post('/', async (req, res) => {
  try {
    const { fullName, birthDate, whatsapp, stillWorking, positions, skills, photo, cvPdf, cvPhotos, docPhotos } = req.body || {}
    if (!fullName || !whatsapp || !photo) return res.status(400).json({ ok: false, error: 'Nama, WhatsApp, dan foto wajib' })
    const wa = whatsapp.replace(/\D+/g, '')
    const id = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query(
      `INSERT INTO applicants (id, full_name, birth_date, whatsapp, still_working, positions, skills, status, photo, cv_pdf, cv_photos, doc_photos)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'belum_dinilai', ?, ?, ?, ?)`,
      [id, fullName.trim(), birthDate || null, wa, stillWorking ? 1 : 0,
       JSON.stringify(positions || []), skills || '', photo || null,
       cvPdf || null, JSON.stringify(cvPhotos || []), JSON.stringify(docPhotos || [])]
    )
    await pool.query(
      `INSERT INTO applicant_login_index (whatsapp, applicant_id, full_name) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE applicant_id = VALUES(applicant_id), full_name = VALUES(full_name)`,
      [wa, id, fullName.trim()]
    )
    await pool.query('INSERT INTO activity_logs (applicant_id, action, detail, actor) VALUES (?, ?, ?, ?)',
      [id, 'Lamaran masuk', `Posisi: ${(positions || []).join(', ')}`, 'system'])
    res.status(201).json({ ok: true, id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// PUT /api/v1/applicants/:id
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const { role, payload } = req.session
    if (role === 'pelamar' && payload.applicantId !== id) return res.status(403).json({ ok: false, error: 'Akses ditolak' })

    const body = req.body || {}
    const fields = [], params = []
    const map = { fullName: 'full_name', birthDate: 'birth_date', whatsapp: 'whatsapp', stillWorking: 'still_working', positions: 'positions', skills: 'skills', status: 'status', photo: 'photo', cvPdf: 'cv_pdf', cvPhotos: 'cv_photos', docPhotos: 'doc_photos', notes: 'notes' }
    const hrdOnly = ['status', 'notes']

    for (const [k, col] of Object.entries(map)) {
      if (!(k in body)) continue
      if (role !== 'hrd' && hrdOnly.includes(col)) continue
      fields.push(`${col} = ?`)
      let v = body[k]
      if (Array.isArray(v)) v = JSON.stringify(v)
      if (col === 'still_working') v = v ? 1 : 0
      if (col === 'whatsapp') v = String(v).replace(/\D+/g, '')
      params.push(v)
    }
    if (!fields.length) return res.status(400).json({ ok: false, error: 'Tidak ada field' })
    params.push(id)
    await pool.query(`UPDATE applicants SET ${fields.join(', ')} WHERE id = ?`, params)

    if ('fullName' in body || 'whatsapp' in body) {
      const [r] = await pool.query('SELECT full_name, whatsapp FROM applicants WHERE id = ?', [id])
      if (r.length) await pool.query(
        `INSERT INTO applicant_login_index (whatsapp, applicant_id, full_name) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE applicant_id = VALUES(applicant_id), full_name = VALUES(full_name)`,
        [r[0].whatsapp, id, r[0].full_name]
      )
    }
    if (role === 'hrd' && 'status' in body)
      await pool.query('INSERT INTO activity_logs (applicant_id, action, detail, actor) VALUES (?, ?, ?, ?)',
        [id, 'Status diubah', `→ ${body.status}`, payload.username])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

// DELETE /api/v1/applicants/:id
router.delete('/:id', requireHrd, async (req, res) => {
  try {
    const { id } = req.params
    const [r] = await pool.query('SELECT whatsapp FROM applicants WHERE id = ?', [id])
    if (r.length) await pool.query('DELETE FROM applicant_login_index WHERE whatsapp = ?', [r[0].whatsapp])
    await pool.query('DELETE FROM applicants WHERE id = ?', [id])
    await pool.query('DELETE FROM messages WHERE applicant_id = ?', [id])
    await pool.query('DELETE FROM invitations WHERE applicant_id = ?', [id])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
