import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { applicantsApi } from '../../lib/api'
import StatusPill from '../../components/StatusPill'

const STATUS_OPTS = [
  { value: '', label: 'Semua' },
  { value: 'belum_dinilai', label: 'Belum dinilai' },
  { value: 'pertimbangkan', label: 'Dipertimbangkan' },
  { value: 'diterima', label: 'Diterima' },
  { value: 'tidak_cocok', label: 'Tidak cocok' },
]
const LIMIT = 30

export default function HrdApplicants() {
  const [docs, setDocs] = useState([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const load = useCallback(async (reset = false) => {
    setLoading(true)
    const off = reset ? 0 : offset
    try {
      const p = { limit: LIMIT, offset: off, light: 1 }
      if (status) p.status = status
      if (search) p.search = search
      const r = await applicantsApi.list(p)
      setDocs(reset ? (r.docs || []) : (prev) => [...prev, ...(r.docs || [])])
      setTotal(r.total || 0)
      setHasMore(r.hasMore || false)
      if (reset) setOffset(LIMIT); else setOffset((p) => p + LIMIT)
    } catch {}
    setLoading(false)
  }, [status, search, offset])

  useEffect(() => { load(true) }, [status, search])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div><h1 className="text-xl font-bold">Pelamar</h1><p className="text-sm text-[#5c5c5c]">{total} total</p></div>
      </div>
      <div className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm flex flex-wrap gap-3">
        <input type="search" placeholder="Cari nama / WA..." value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0) }}
          className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setOffset(0) }}
          className="px-4 py-2.5 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm bg-white">
          {STATUS_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden">
        {loading && !docs.length
          ? <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
          : !docs.length
            ? <p className="text-center text-sm text-[#5c5c5c] py-12">Tidak ada pelamar.</p>
            : <>
              <div className="divide-y divide-[#e8ebe0]">
                {docs.map((r) => (
                  <Link key={r.id} to={`/hrd/pelamar/${r.id}`} className={`pelamar-card row-status-${r.status}`}>
                    <div className="flex gap-3 p-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#e8ebe0] flex items-center justify-center text-[#7A9168] font-bold shrink-0">{r.fullName?.[0]?.toUpperCase()}</div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm">{r.fullName}</p>
                        <p className="text-xs text-[#5c5c5c]">{r.whatsapp}</p>
                        <p className="text-xs text-[#9CAF88] mt-0.5">{(r.positions || []).join(', ')}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusPill status={r.status} />
                        <p className="text-[10px] text-[#5c5c5c] mt-1">{r.updatedAt ? new Date(r.updatedAt).toLocaleDateString('id-ID') : ''}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              {hasMore && (
                <div className="p-4 border-t border-[#e8ebe0]">
                  <button onClick={() => load(false)} disabled={loading}
                    className="w-full py-2.5 rounded-xl border border-violet-300 bg-violet-50 text-violet-700 font-bold text-sm hover:bg-violet-100 transition-colors disabled:opacity-60">
                    {loading ? 'Memuat...' : 'Muat lebih banyak'}
                  </button>
                </div>
              )}
            </>
        }
      </div>
    </div>
  )
}
