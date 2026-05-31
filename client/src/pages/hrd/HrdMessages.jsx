import { useState, useEffect } from 'react'
import { messagesApi } from '../../lib/api'
import { Link } from 'react-router-dom'

export default function HrdMessages() {
  const [inbox, setInbox] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
    const iv = setInterval(load, 10000)
    return () => clearInterval(iv)
  }, [])

  const load = async () => {
    try { const r = await messagesApi.inbox(); setInbox(r.inbox || []) } catch {}
    setLoading(false)
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Pesan masuk</h1>
      <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden">
        {!inbox.length
          ? <p className="text-center text-sm text-[#5c5c5c] py-12">Belum ada pesan.</p>
          : <div className="divide-y divide-[#e8ebe0]">
            {inbox.map((r) => (
              <Link key={r.applicant_id} to={`/hrd/pelamar/${r.applicant_id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[#f5f8f2] transition-colors">
                <div className="w-10 h-10 rounded-full bg-[#e8ebe0] flex items-center justify-center text-[#7A9168] font-bold shrink-0">{r.full_name?.[0]?.toUpperCase()}</div>
                <div className="min-w-0 flex-1"><p className="font-semibold text-sm">{r.full_name}</p><p className="text-xs text-[#5c5c5c] truncate">{r.last_content}</p></div>
                <div className="shrink-0 text-right">
                  {r.unread > 0 && <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold">{r.unread}</span>}
                  <p className="text-[10px] text-[#5c5c5c] mt-1">{r.last_at ? new Date(r.last_at).toLocaleDateString('id-ID') : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        }
      </div>
    </div>
  )
}
