import { useState, useEffect } from 'react'
import { applicantsApi, messagesApi } from '../../lib/api'
import { Link } from 'react-router-dom'

const StatCard = ({ label, value, icon, color }) => (
  <div className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${color}`}><i className={`fa-solid ${icon}`} /></div>
    <div><p className="text-2xl font-bold">{value}</p><p className="text-xs text-[#5c5c5c]">{label}</p></div>
  </div>
)

export default function HrdDashboard() {
  const [stats, setStats] = useState({ total: 0, belum: 0, diterima: 0, unread: 0 })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      applicantsApi.list({ limit: 5, light: 1 }),
      applicantsApi.list({ status: 'belum_dinilai', limit: 1 }),
      applicantsApi.list({ status: 'diterima', limit: 1 }),
      messagesApi.inbox(),
    ]).then(([all, belum, diterima, inbox]) => {
      setStats({ total: all.total || 0, belum: belum.total || 0, diterima: diterima.total || 0, unread: (inbox.inbox || []).reduce((s, r) => s + (r.unread || 0), 0) })
      setRecent(all.docs || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-[#5c5c5c] mt-1">Ringkasan rekrutmen Sencha.</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total pelamar" value={stats.total} icon="fa-users" color="bg-[#9CAF88]" />
        <StatCard label="Belum dinilai" value={stats.belum} icon="fa-clock" color="bg-amber-400" />
        <StatCard label="Diterima" value={stats.diterima} icon="fa-check-circle" color="bg-emerald-500" />
        <StatCard label="Pesan belum dibaca" value={stats.unread} icon="fa-comment-dots" color="bg-violet-500" />
      </div>
      <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-[#e8ebe0]">
          <h2 className="font-bold">Pelamar terbaru</h2>
          <Link to="/hrd/pelamar" className="text-xs font-bold text-[#7A9168] hover:underline">Lihat semua →</Link>
        </div>
        {recent.length === 0
          ? <p className="text-center text-sm text-[#5c5c5c] py-8">Belum ada pelamar.</p>
          : <div className="divide-y divide-[#e8ebe0]">
            {recent.map((r) => (
              <Link key={r.id} to={`/hrd/pelamar/${r.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[#f5f8f2] transition-colors">
                <div className="w-9 h-9 rounded-full bg-[#e8ebe0] flex items-center justify-center text-[#7A9168] font-bold text-sm shrink-0">{r.fullName?.[0]?.toUpperCase()}</div>
                <div className="min-w-0 flex-1"><p className="font-semibold text-sm truncate">{r.fullName}</p><p className="text-xs text-[#5c5c5c] truncate">{(r.positions || []).join(', ')}</p></div>
                <span className={`status-pill status-${r.status} shrink-0`}>{r.status?.replace('_', ' ')}</span>
              </Link>
            ))}
          </div>
        }
      </div>
    </div>
  )
}
