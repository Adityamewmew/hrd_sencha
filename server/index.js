import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import path from 'path'

import authRouter from './routes/auth.js'
import applicantsRouter from './routes/applicants.js'
import messagesRouter from './routes/messages.js'
import invitationsRouter from './routes/invitations.js'
import vacanciesRouter from './routes/vacancies.js'
import blogRouter from './routes/blog.js'
import broadcastsRouter from './routes/broadcasts.js'
import pool from './db/connection.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }))
app.use(express.json({ limit: '50mb' }))

app.use('/api/v1/auth', authRouter)
app.use('/api/v1/applicants', applicantsRouter)
app.use('/api/v1/messages', messagesRouter)
app.use('/api/v1/invitations', invitationsRouter)
app.use('/api/v1/vacancies', vacanciesRouter)
app.use('/api/v1/blog', blogRouter)
app.use('/api/v1/broadcasts', broadcastsRouter)

app.get('/api/v1/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, service: 'sencha-hrd', db: 'mysql', time: new Date().toISOString() })
  } catch (err) { res.status(500).json({ ok: false, error: err.message }) }
})

app.use((req, res) => res.status(404).json({ ok: false, error: 'Endpoint tidak ditemukan' }))
app.use((err, req, res, next) => res.status(500).json({ ok: false, error: err.message }))

// Purge expired sessions setiap 30 menit
setInterval(() => pool.query('DELETE FROM app_sessions WHERE expires_at <= NOW()').catch(() => {}), 30 * 60 * 1000)

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`)
  console.log(`   DB: ${process.env.DB_NAME || 'hrd_coba'} @ ${process.env.DB_HOST || '127.0.0.1'}`)
})
