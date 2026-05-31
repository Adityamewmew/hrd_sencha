import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import pool from '../db/connection.js'
import { requireHrd } from '../middleware/auth.js'

const router = Router()
const parseJson = (v) => { if (!v) return []; if (Array.isArray(v)) return v; try { return JSON.parse(v) } catch { return [] } }
const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ')

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM broadcasts WHERE is_published=1 ORDER BY published_at DESC LIMIT 20')
    res.json({ ok: true, broadcasts: rows.map((r) => ({ ...r, photos: parseJson(r.photos) })) })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.get('/all', requireHrd, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM broadcasts ORDER BY created_at DESC')
    res.json({ ok: true, broadcasts: rows.map((r) => ({ ...r, photos: parseJson(r.photos) })) })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.post('/', requireHrd, async (req, res) => {
  try {
    const { title, body, photos, isPublished } = req.body || {}
    const id = uuidv4().replace(/-/g, '').slice(0, 20)
    const pub = isPublished ? 1 : 0
    await pool.query('INSERT INTO broadcasts (id, title, body, photos, is_published, published_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title || null, body || null, JSON.stringify(photos || []), pub, pub ? now() : null])
    res.status(201).json({ ok: true, id })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.put('/:id', requireHrd, async (req, res) => {
  try {
    const { title, body, photos, isPublished } = req.body || {}
    const pub = isPublished !== undefined ? (isPublished ? 1 : 0) : undefined
    await pool.query(
      `UPDATE broadcasts SET title=COALESCE(?,title), body=COALESCE(?,body),
       photos=COALESCE(?,photos), is_published=COALESCE(?,is_published),
       published_at=CASE WHEN ?=1 THEN ? ELSE published_at END WHERE id=?`,
      [title || null, body || null, photos !== undefined ? JSON.stringify(photos) : null,
       pub !== undefined ? pub : null, pub !== undefined ? pub : 0, now(), req.params.id]
    )
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

router.delete('/:id', requireHrd, async (req, res) => {
  try {
    await pool.query('DELETE FROM broadcasts WHERE id=?', [req.params.id])
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

export default router
