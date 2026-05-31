import { useState } from 'react'
import { applicantsApi } from '../../lib/api'
import StatusPill from '../../components/StatusPill'

export default function CariStatusPage() {
  const [nama, setNama] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!nama.trim()) return
    setLoading(true); setError('')
    try { const r = await applicantsApi.searchPublic(nama.trim()); setResults(r.docs || []); setSearched(true) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <div className="relative bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FDFBF0]/88 backdrop-blur-sm rounded-2xl z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88] mx-auto" />
              <p className="mt-2 text-sm font-semibold text-[#5c5c5c]">Mencari…</p>
            </div>
          </div>
        )}
        <h2 className="font-bold text-lg mb-1">Cek status lamaran</h2>
        <p className="text-sm text-[#5c5c5c] mb-4">Ketik nama lengkap untuk melihat status lamaran.</p>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
          <input type="search" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap..."
            className="flex-1 px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88]" />
          <button type="submit" className="btn-sencha px-6 py-3 rounded-xl font-bold text-sm shrink-0">
            <i className="fa-solid fa-magnifying-glass mr-1" /> Cari
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      {searched && (
        <div className="space-y-3">
          {results.length === 0
            ? <div className="bg-white rounded-2xl p-6 border border-[#e8ebe0] text-center"><p className="text-[#5c5c5c]">Tidak ada data ditemukan.</p></div>
            : results.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-bold">{r.fullName}</p>
                    <p className="text-xs text-[#5c5c5c] mt-0.5">Posisi: {(r.positions || []).join(', ') || '-'}</p>
                    <p className="text-xs text-[#9CAF88] mt-0.5">Daftar: {r.createdAt ? new Date(r.createdAt).toLocaleDateString('id-ID') : '-'}</p>
                  </div>
                  <StatusPill status={r.status} />
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
