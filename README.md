# Sencha HRD — React + Express + MySQL

Sistem rekrutmen HRD Sencha House. Dibangun dengan React (frontend) dan Express.js (backend), database MySQL.

## Struktur Project

```
hrdsencha/
├── client/          ← React + Vite + Tailwind CSS
└── server/          ← Express.js + MySQL
```

## Persiapan

### 1. Clone & Install

```bash
git clone https://github.com/Adityamewmew/hrd_sencha.git
cd hrd_sencha

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Konfigurasi Database

```bash
# Salin .env.example ke .env
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=3001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=hrd_coba
DB_USER=root
DB_PASS=password_mysql_kamu
```

### 3. Migrasi Database

```bash
cd server
npm run migrate
```

### 4. Import Data Backup (opsional)

```bash
cd server
node scripts/import-backup.js ../path/ke/backup.json
```

## Menjalankan

**Terminal 1 — Server (port 3001):**
```bash
cd server
npm run dev
```

**Terminal 2 — Client (port 5173):**
```bash
cd client
npm run dev
```

Buka: **http://localhost:5173**

## Login

| Role | Username | Password |
|------|----------|----------|
| HRD | `admin` | `admin123*` |
| Pelamar | nama lengkap | nomor WhatsApp |

HRD Dashboard: **http://localhost:5173/hrd**

## API Endpoints

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/api/v1/health` | Status server |
| POST | `/api/v1/auth/hrd` | Login HRD |
| POST | `/api/v1/auth/pelamar` | Login pelamar |
| POST | `/api/v1/auth/anon` | Sesi anonim |
| GET/POST | `/api/v1/applicants` | Data pelamar |
| GET/POST | `/api/v1/messages/:id` | Chat |
| GET/POST | `/api/v1/invitations` | Undangan wawancara |
| GET/POST | `/api/v1/vacancies` | Lowongan |
| GET/POST | `/api/v1/blog` | Artikel informasi |
| GET/POST | `/api/v1/broadcasts` | Broadcast/galeri |
