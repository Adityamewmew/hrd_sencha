/**
 * Migrasi skema database MySQL — Sencha HRD
 * Jalankan: npm run migrate
 */
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '../.env') })

const DB = process.env.DB_NAME || 'hrd_coba'

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  })

  console.log('Terhubung ke MySQL...')
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await conn.query(`USE \`${DB}\``)
  console.log(`Database '${DB}' siap.`)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS hrd_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  // admin / admin123*  (SHA-256)
  await conn.query(`
    INSERT IGNORE INTO hrd_users (username, password_hash)
    VALUES ('admin', '0208788aa2035cd5be6697efbd285df1afa881c8fd25e4bd5bbb247c29c58454')
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS app_sessions (
      session_id VARCHAR(100) PRIMARY KEY,
      role ENUM('hrd','pelamar','anon') NOT NULL,
      payload JSON NOT NULL DEFAULT ('{}'),
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_expires (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS applicants (
      id VARCHAR(50) PRIMARY KEY,
      full_name VARCHAR(200) NOT NULL,
      birth_date DATE,
      whatsapp VARCHAR(30),
      still_working TINYINT(1) DEFAULT 0,
      positions JSON,
      skills TEXT,
      status ENUM('belum_dinilai','pertimbangkan','diterima','tidak_cocok') DEFAULT 'belum_dinilai',
      photo LONGTEXT,
      cv_pdf LONGTEXT,
      cv_photos JSON,
      doc_photos JSON,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_status (status),
      INDEX idx_whatsapp (whatsapp),
      INDEX idx_updated (updated_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS applicant_login_index (
      whatsapp VARCHAR(30) PRIMARY KEY,
      applicant_id VARCHAR(50) NOT NULL,
      full_name VARCHAR(200) NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id VARCHAR(50) PRIMARY KEY,
      applicant_id VARCHAR(50) NOT NULL,
      sender ENUM('hrd','pelamar') NOT NULL,
      content TEXT NOT NULL,
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_applicant (applicant_id),
      INDEX idx_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS invitations (
      id VARCHAR(50) PRIMARY KEY,
      applicant_id VARCHAR(50) NOT NULL,
      interview_date DATE,
      interview_time TIME,
      location VARCHAR(500),
      notes TEXT,
      status ENUM('pending','confirmed','cancelled','done') DEFAULT 'pending',
      rsvp ENUM('hadir','tidak') DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_applicant (applicant_id),
      INDEX idx_date (interview_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS vacancies (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      requirements TEXT,
      status ENUM('open','filled','closed') DEFAULT 'open',
      quota INT DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(300) NOT NULL,
      body TEXT,
      photos JSON,
      is_published TINYINT(1) DEFAULT 0,
      published_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS broadcasts (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(300),
      body TEXT,
      photos JSON,
      is_published TINYINT(1) DEFAULT 0,
      published_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      applicant_id VARCHAR(50),
      action VARCHAR(200) NOT NULL,
      detail TEXT,
      actor VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_applicant (applicant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  await conn.end()
  console.log('✅ Migrasi selesai!')
  console.log('   Login HRD: admin / admin123*')
}

migrate().catch((err) => {
  console.error('❌ Gagal:', err.message)
  process.exit(1)
})
