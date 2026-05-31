import { useState, useEffect } from 'react'
import { invitationsApi } from '../../lib/api'
import { Link } from 'react-router-dom'

export default function HrdInvitations() {
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState('')

  useEffect(() => { load() }, [dateFilter])

  const load = async () => {
    try { const p = {}; if (dateFilter) p.date = dateFilter; const r = await invitationsApi.list(p); setInvitations(r.invitations || []) } catch {}
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h1 className="text-xl font-bold">Undangan wawancara</h1>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm bg-white" />
      </div>
      <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden">
        {loading ? <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
          : !invitations.length ? <p className="text-center text-sm text-[#5c5c5c] py-12">Tidak ada undangan{dateFilter ? ' pada tanggal ini' : ''}.</p>
          : <div className="divide-y divide-[#e8ebe0]">
            {invitations.map((inv) => (
              <div key={inv.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link to={`/hrd/pelamar/${inv.applicant_id}`} className="font-semibold text-sm hover:underline text-[#7A9168]">{inv.full_name}</Link>
                  <p className="text-xs text-[#5c5c5c]">{inv.interview_date ? new Date(inv.interview_date).toLocaleDateString('id-ID') : '-'}{inv.interview_time && ` · ${inv.interview_time.slice(0, 5)}`}{inv.location && ` · ${inv.location}`}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${inv.rsvp === 'hadir' ? 'bg-green-100 text-green-700' : inv.rsvp === 'tidak' ? 'bg-red-100 text-red-700' : 'bg-violet-100 text-violet-700'}`}>
                  {inv.rsvp === 'hadir' ? '✓ Hadir' : inv.rsvp === 'tidak' ? '✗ Tidak' : 'Menunggu'}
                </span>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  )
}
