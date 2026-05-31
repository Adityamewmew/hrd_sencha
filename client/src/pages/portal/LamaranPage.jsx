import { useState, useEffect } from 'react'
import { applicantsApi, vacanciesApi } from '../../lib/api'
import { compressImage, fileToBase64, estimateSizeKB, formatSize } from '../../lib/imageUtils'
import PhotoSlot from '../../components/PhotoSlot'
import Swal from 'sweetalert2'

export default function LamaranPage() {
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [nama, setNama] = useState(''); const [tgl, setTgl] = useState(''); const [wa, setWa] = useState('')
  const [bekerja, setBekerja] = useState(''); const [posisi, setPosisi] = useState([]); const [kelebihan, setKelebihan] = useState('')
  const [photo, setPhoto] = useState(''); const [cvPdf, setCvPdf] = useState(null); const [cvPhotos, setCvPhotos] = useState(['', '', '', ''])

  useEffect(() => { vacanciesApi.list({ status: 'open' }).then((r) => setVacancies(r.vacancies || [])).catch(() => {}) }, [])

  const calcUmur = () => { if (!tgl) return null; return Math.floor((Date.now() - new Date(tgl)) / (365.25 * 24 * 3600 * 1000)) }
  const togglePosisi = (t) => setPosisi((p) => p.includes(t) ? p.filter((x) => x !== t) : p.length >= 2 ? p : [...p, t])

  const handleCvPdf = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    if (file.size > 900 * 1024) { Swal.fire('File terlalu besar', 'PDF maksimal ~800 KB.', 'warning'); return }
    setCvPdf(await fileToBase64(file))
  }

  const handleCvPhoto = async (idx, e) => {
    const file = e.target.files?.[0]; if (!file) return
    const b64 = await compressImage(file)
    setCvPhotos((p) => { const n = [...p]; n[idx] = b64; return n })
  }

  const totalKb = () => {
    let kb = 0
    if (photo) kb += estimateSizeKB(photo)
    if (cvPdf) kb += estimateSizeKB(cvPdf)
    cvPhotos.forEach((p) => { if (p) kb += estimateSizeKB(p) })
    return kb
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!photo) { Swal.fire('Foto wajib', 'Unggah minimal 1 foto diri.', 'warning'); return }
    if (!posisi.length) { Swal.fire('Posisi wajib', 'Pilih minimal 1 posisi.', 'warning'); return }
    setLoading(true)
    try {
      await applicantsApi.create({ fullName: nama.trim(), birthDate: tgl || null, whatsapp: wa.trim(), stillWorking: bekerja === 'ya', positions: posisi, skills: kelebihan.trim(), photo, cvPdf: cvPdf || null, cvPhotos: cvPhotos.filter(Boolean), docPhotos: [] })
      setSubmitted(true)
    } catch (err) { Swal.fire('Gagal', err.message, 'error') }
    finally { setLoading(false) }
  }

  if (submitted) return (
    <div className="bg-white rounded-2xl p-8 border border-[#e8ebe0] shadow-sm text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-[#e8f5e3] flex items-center justify-center mx-auto"><i className="fa-solid fa-check text-2xl text-[#2d6a3e]" /></div>
      <h2 className="font-bold text-xl">Lamaran terkirim!</h2>
      <p className="text-sm text-[#5c5c5c]">Pantau status di menu <strong>Cek Status</strong>.</p>
      <button onClick={() => setSubmitted(false)} className="btn-sencha px-6 py-3 rounded-xl font-bold text-sm">Kirim lamaran lain</button>
    </div>
  )

  const kb = totalKb()
  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 md:p-8 border border-[#e8ebe0] shadow-sm space-y-6">
      <div>
        <h2 className="font-bold text-lg">Formulir lamaran</h2>
        <p className="text-sm text-[#5c5c5c] mt-1">Data tersimpan aman. Tim HRD akan menilai lamaran Anda.</p>
        {kb > 0 && <p className="text-xs text-[#7A9168] font-semibold mt-1">Perkiraan ukuran: {formatSize(kb)}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-[#5c5c5c] uppercase">Nama lengkap *</label>
          <input type="text" required maxLength={120} value={nama} onChange={(e) => setNama(e.target.value)}
            className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88]" />
        </div>
        <div>
          <label className="text-xs font-bold text-[#5c5c5c] uppercase">Tanggal lahir *</label>
          <input type="date" required value={tgl} onChange={(e) => setTgl(e.target.value)}
            className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88]" />
          {tgl && <p className="mt-1 text-sm text-[#7A9168] font-semibold">Umur: {calcUmur()} tahun</p>}
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-bold text-[#5c5c5c] uppercase">Nomor WhatsApp *</label>
          <input type="tel" required maxLength={20} placeholder="08xxxxxxxxxx" value={wa} onChange={(e) => setWa(e.target.value)}
            className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88]" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-bold text-[#5c5c5c] uppercase">Masih bekerja? *</label>
          <div className="mt-2 flex flex-wrap gap-4">
            {['ya', 'tidak'].map((v) => (
              <label key={v} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" name="bekerja" value={v} required checked={bekerja === v} onChange={() => setBekerja(v)} className="text-[#7A9168]" />
                <span className="capitalize">{v}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-bold text-[#5c5c5c] uppercase">Posisi yang diinginkan * (maks. 2)</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {vacancies.map((v) => (
              <button key={v.id} type="button" onClick={() => togglePosisi(v.title)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${posisi.includes(v.title) ? 'bg-[#9CAF88] text-white border-[#9CAF88]' : 'border-[#e8ebe0] text-[#5c5c5c] hover:border-[#9CAF88]'}`}>
                {v.title}
              </button>
            ))}
            {!vacancies.length && <p className="text-xs text-[#5c5c5c]">Belum ada lowongan tersedia.</p>}
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-[#5c5c5c] uppercase block mb-2">Foto diri *</label>
        <div className="max-w-[180px]"><PhotoSlot value={photo} onChange={setPhoto} label="Foto diri *" /></div>
      </div>

      <div>
        <label className="text-xs font-bold text-[#5c5c5c] uppercase block mb-2">Dokumen (opsional)</label>
        <div className={`cv-slot mb-3 ${cvPdf ? 'has-file' : ''}`} onClick={() => document.getElementById('cv-pdf-inp').click()}>
          <p className="text-xs font-bold text-[#7A9168]">CV / lamaran (PDF)</p>
          <p className="text-sm mt-1 text-[#5c5c5c]">{cvPdf ? '✓ PDF terpilih' : 'Klik untuk unggah PDF'}</p>
          <input id="cv-pdf-inp" type="file" accept=".pdf" className="hidden" onChange={handleCvPdf} />
        </div>
        <p className="text-[10px] text-[#9CAF88] font-bold mb-2 text-center">— atau foto / screenshot CV —</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cvPhotos.map((p, i) => (
            <div key={i} className="doc-photo-slot" onClick={() => document.getElementById(`cvp-${i}`).click()}>
              {p ? <img src={p} alt="" className="w-full h-full object-cover rounded-[0.85rem]" />
                : <><i className="fa-solid fa-file-image text-xl mb-1" /><span className="text-[10px] font-bold">CV {i + 1}</span></>}
              <input id={`cvp-${i}`} type="file" accept="image/*" className="hidden" onChange={(e) => handleCvPhoto(i, e)} />
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-[#5c5c5c] uppercase">Kelebihan / skill *</label>
        <textarea required rows={5} maxLength={8000} value={kelebihan} onChange={(e) => setKelebihan(e.target.value)}
          placeholder="Ceritakan pengalaman, keahlian, atau hal yang membuat Anda cocok..."
          className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] resize-y" />
      </div>

      <button type="submit" disabled={loading} className="w-full py-4 rounded-xl btn-sencha font-bold text-base disabled:opacity-60">
        {loading ? <><i className="fa-solid fa-spinner fa-spin mr-2" />Mengirim...</> : <><i className="fa-solid fa-paper-plane mr-2" />Kirim lamaran</>}
      </button>
    </form>
  )
}
