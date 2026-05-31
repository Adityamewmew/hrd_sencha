import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'
import { requireHrd } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const { status } = req.query
    let sql = 'SELECT * FROM vacancies WHERE 1=1'
    const p = []
    if (status) { sql += ' AND status=?'; p.push(status) }
    sql += ' ORDER BY created_at DESC'
    const [rows] = await pool.query(sql, p)
    res.json({ ok: true, vacancies: rows })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.post('/', requireHrd, async (req, res) => {
  try {
    const { title, description, requirements, status, quota } = req.body || {}
    if (!title) return res.status(400).json({ ok: false, error: 'Judul wajib' })
    const id = uuidv4().replace(/-/g, '').slice(0, 20)
    await pool.query('INSERT INTO vacancies (id, title, description, requirements, status, quota) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title, description || null, requirements || null, status || 'open', quota || 1])
    res.status(201).json({ ok: true, id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.put('/:id', requireHrd, async (req, res) => {
  try {
    const { title, description, requirements, status, quota } = req.body || {}
    await pool.query(
      `UPDATE vacancies SET title=COALESCE(?,title), description=COALESCE(?,description),
       requirements=COALESCE(?,requirements), status=COALESCE(?,status), quota=COALESCE(?,quota) WHERE id=?`,
      [title || null, description || null, requirements || null, status || null, quota || null, req.params.id]
    )
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.delete('/:id', requireHrd, async (req, res) => {
  try {
    await pool.query('DELETE FROM vacancies WHERE id=?', [req.params.id])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
