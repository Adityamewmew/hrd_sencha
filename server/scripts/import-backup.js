/**
 * Import backup JSON dari sistem lama (Firebase) ke MySQL hrd_coba
 * Jalankan: node server/scripts/import-backup.js <path-ke-file.json>
 *
 * Contoh: node server/scripts/import-backup.js sencha-backup-lamaran-sencha-2026-05-31-13-49-36.json
 */
import fs from 'fs'
import path from 'path'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '../.env') })

const DB = process.env.DB_NAME || 'hrd_coba'

// ─── Helper ──────────────────────────────────────────────────────────────────

function toDate(val) {
  if (!val) return null
  if (typeof val === 'string') {
    const d = new Date(val)
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10)
  }
  if (val.__firestoreTimestamp) {
    const d = new Date(val.__firestoreTimestamp)
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10)
  }
  if (val._seconds) return new Date(val._seconds * 1000).toISOString().slice(0, 10)
  return null
}

function toDatetime(val) {
  if (!val) return null
  if (typeof val === 'string') {
    const d = new Date(val)
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 19).replace('T', ' ')
  }
  if (val.__firestoreTimestamp) {
    const d = new Date(val.__firestoreTimestamp)
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 19).replace('T', ' ')
  }
  if (val._seconds) return new Date(val._seconds * 1000).toISOString().slice(0, 19).replace('T', ' ')
  return null
}

function cleanWa(wa) {
  if (!wa) return ''
  return String(wa).replace(/\D+/g, '')
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const filePath = process.argv[2]
  if (!filePath) {
    console.error('Usage: node server/scripts/import-backup.js <path-to-backup.json>')
    process.exit(1)
  }

  const absPath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath)
  if (!fs.existsSync(absPath)) {
    console.error('File tidak ditemukan:', absPath)
    process.exit(1)
  }

  console.log('Membaca file backup...')
  const raw = fs.readFileSync(absPath, 'utf8')
  let backup
  try {
    backup = JSON.parse(raw)
  } catch (e) {
    console.error('File bukan JSON valid:', e.message)
    process.exit(1)
  }

  // Cari array applicants — bisa di root, di dalam key, atau di collections
  let applicants = []
  let chatThreads = []
  let vacancies = []
  let blogPosts = []

  if (Array.isArray(backup)) {
    applicants = backup
  } else if (backup.collections) {
    // Format backup baru: { collections: { applicants: [...], chat_threads: [...], ... } }
    const col = backup.collections
    applicants = col.applicants || []
    chatThreads = col.chat_threads || []
    vacancies = col.job_vacancies || []
    blogPosts = col.blog_posts || []
    console.log(`Format backup baru ditemukan:`)
    console.log(`  - Pelamar     : ${applicants.length}`)
    console.log(`  - Chat threads: ${chatThreads.length}`)
    console.log(`  - Lowongan    : ${vacancies.length}`)
    console.log(`  - Blog posts  : ${blogPosts.length}`)
  } else if (backup.applicants && Array.isArray(backup.applicants)) {
    applicants = backup.applicants
  } else if (backup.data && backup.data.applicants) {
    applicants = backup.data.applicants
  } else {
    for (const key of Object.keys(backup)) {
      if (Array.isArray(backup[key]) && backup[key].length > 0 && backup[key][0].data) {
        applicants = backup[key]
        console.log(`Menggunakan key: "${key}" (${applicants.length} item)`)
        break
      }
    }
  }

  if (!applicants.length) {
    console.error('Tidak ada data pelamar ditemukan di file backup.')
    console.log('Struktur file:', Object.keys(backup))
    process.exit(1)
  }

  console.log(`Ditemukan ${applicants.length} pelamar.`)

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: DB,
  })

  console.log(`Terhubung ke database '${DB}'...`)

  let imported = 0
  let skipped = 0
  let errors = 0

  for (const item of applicants) {
    try {
      // Backup bisa berupa { id, data, messages } atau langsung object data
      const id = item.id || uuidv4().replace(/-/g, '').slice(0, 20)
      const d = item.data || item

      const fullName = (d.fullName || d.namaLengkap || d.nama || '').trim()
      if (!fullName) { skipped++; continue }

      const wa = cleanWa(d.whatsapp || d.wa || d.noHp || '')
      const birthDate = toDate(d.tanggalLahir || d.birthDate || d.tglLahir)
      const stillWorking = d.masihBekerja === 'ya' || d.stillWorking === true ? 1 : 0

      // Posisi — bisa string atau array
      let positions = []
      if (Array.isArray(d.posisi)) positions = d.posisi
      else if (Array.isArray(d.positions)) positions = d.positions
      else if (typeof d.posisi === 'string' && d.posisi) positions = [d.posisi]
      else if (typeof d.positions === 'string' && d.positions) positions = [d.positions]

      // Skills / kelebihan
      const skills = d.kelebihan || d.skills || d.catatan || ''

      // Status
      const statusMap = {
        belum_dinilai: 'belum_dinilai',
        pertimbangkan: 'pertimbangkan',
        diterima: 'diterima',
        tidak_cocok: 'tidak_cocok',
        lolos: 'diterima',
        ditolak: 'tidak_cocok',
        review: 'pertimbangkan',
      }
      const rawStatus = (d.status || 'belum_dinilai').toLowerCase()
      const status = statusMap[rawStatus] || 'belum_dinilai'

      // Foto & dokumen
      const photo = d.foto || d.photo || (Array.isArray(d.photos) ? d.photos[0] : null) || null
      const cvPdf = d.cvPdf || d.cv_pdf || null
      const cvPhotos = Array.isArray(d.cvPhotos) ? d.cvPhotos : (Array.isArray(d.cv_photos) ? d.cv_photos : [])
      const docPhotos = Array.isArray(d.docPhotos) ? d.docPhotos : (Array.isArray(d.doc_photos) ? d.doc_photos : [])

      const createdAt = toDatetime(d.createdAt || d.created_at) || new Date().toISOString().slice(0, 19).replace('T', ' ')
      const updatedAt = toDatetime(d.updatedAt || d.updated_at) || createdAt

      // Insert applicant (ON DUPLICATE KEY UPDATE untuk idempotent)
      await conn.query(
        `INSERT INTO applicants
          (id, full_name, birth_date, whatsapp, still_working, positions, skills,
           status, photo, cv_pdf, cv_photos, doc_photos, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           full_name = VALUES(full_name),
           status = VALUES(status),
           updated_at = VALUES(updated_at)`,
        [
          id, fullName, birthDate, wa, stillWorking,
          JSON.stringify(positions), skills,
          status, photo, cvPdf,
          JSON.stringify(cvPhotos), JSON.stringify(docPhotos),
          createdAt, updatedAt,
        ]
      )

      // Update login index jika ada WA
      if (wa) {
        await conn.query(
          `INSERT INTO applicant_login_index (whatsapp, applicant_id, full_name)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE applicant_id = VALUES(applicant_id), full_name = VALUES(full_name)`,
          [wa, id, fullName]
        )
      }

      // Import pesan jika ada
      if (Array.isArray(item.messages)) {
        for (const msg of item.messages) {
          const msgData = msg.data || msg
          const msgId = msg.id || uuidv4().replace(/-/g, '').slice(0, 20)
          const content = msgData.text || msgData.content || msgData.isi || ''
          if (!content) continue
          const sender = msgData.from === 'hrd' ? 'hrd' : 'pelamar'
          const msgCreated = toDatetime(msgData.createdAt || msgData.created_at) || createdAt

          await conn.query(
            `INSERT IGNORE INTO messages (id, applicant_id, sender, content, created_at)
             VALUES (?, ?, ?, ?, ?)`,
            [msgId, id, sender, content, msgCreated]
          )
        }
      }

      imported++
      if (imported % 10 === 0) process.stdout.write(`\r  Diimport: ${imported}/${applicants.length}`)
    } catch (err) {
      errors++
      console.error(`\nError pada item ${item.id || '?'}:`, err.message)
    }
  }

  // ─── Import chat threads (dari collections.chat_threads) ─────────────────
  if (chatThreads.length > 0) {
    console.log(`\nMengimport ${chatThreads.length} chat threads...`)
    let chatImported = 0
    for (const thread of chatThreads) {
      try {
        const threadId = thread.id || ''
        const messages = thread.messages || []
        // threadId biasanya adalah applicantId
        const applicantId = threadId

        for (const msg of messages) {
          const msgData = msg.data || msg
          const msgId = msg.id || uuidv4().replace(/-/g, '').slice(0, 20)
          const content = msgData.text || msgData.content || msgData.isi || ''
          if (!content) continue
          const sender = (msgData.from === 'hrd' || msgData.sender === 'hrd') ? 'hrd' : 'pelamar'
          const msgCreated = toDatetime(msgData.createdAt || msgData.created_at) || new Date().toISOString().slice(0, 19).replace('T', ' ')

          await conn.query(
            `INSERT IGNORE INTO messages (id, applicant_id, sender, content, created_at)
             VALUES (?, ?, ?, ?, ?)`,
            [msgId, applicantId, sender, content, msgCreated]
          ).catch(() => {}) // ignore FK errors jika applicant tidak ada
          chatImported++
        }
      } catch {}
    }
    console.log(`  Chat diimport: ${chatImported} pesan`)
  }

  // ─── Import lowongan ─────────────────────────────────────────────────────
  if (vacancies.length > 0) {
    console.log(`\nMengimport ${vacancies.length} lowongan...`)
    for (const v of vacancies) {
      try {
        const vd = v.data || v
        const vid = v.id || uuidv4().replace(/-/g, '').slice(0, 20)
        const title = vd.nama || vd.title || vd.posisi || ''
        if (!title) continue
        const statusV = vd.isOpen === false ? 'closed' : 'open'
        const quota = vd.kuota || vd.quota || 1
        const desc = vd.deskripsi || vd.description || ''
        const req = vd.persyaratan || vd.requirements || ''
        const createdV = toDatetime(vd.createdAt) || new Date().toISOString().slice(0, 19).replace('T', ' ')

        await conn.query(
          `INSERT INTO vacancies (id, title, description, requirements, status, quota, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status)`,
          [vid, title, desc, req, statusV, quota, createdV]
        )
      } catch {}
    }
    console.log(`  Lowongan diimport.`)
  }

  // ─── Import blog posts ───────────────────────────────────────────────────
  if (blogPosts.length > 0) {
    console.log(`\nMengimport ${blogPosts.length} blog posts...`)
    for (const p of blogPosts) {
      try {
        const pd = p.data || p
        const pid = p.id || uuidv4().replace(/-/g, '').slice(0, 20)
        const title = pd.judul || pd.title || ''
        if (!title) continue
        const body = pd.isi || pd.body || pd.konten || ''
        const photos = Array.isArray(pd.photos) ? pd.photos : (Array.isArray(pd.gambar) ? pd.gambar : [])
        const isPublished = pd.isPublished !== false ? 1 : 0
        const publishedAt = toDatetime(pd.publishedAt || pd.createdAt) || new Date().toISOString().slice(0, 19).replace('T', ' ')

        await conn.query(
          `INSERT INTO blog_posts (id, title, body, photos, is_published, published_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title)`,
          [pid, title, body, JSON.stringify(photos), isPublished, publishedAt]
        )
      } catch {}
    }
    console.log(`  Blog posts diimport.`)
  }

  await conn.end()

  console.log(`\n✅ Import selesai!`)
  console.log(`   Pelamar berhasil : ${imported}`)
  console.log(`   Pelamar dilewati : ${skipped} (tanpa nama)`)
  console.log(`   Error            : ${errors}`)
}

main().catch((err) => {
  console.error('Fatal:', err.message)
  process.exit(1)
})
