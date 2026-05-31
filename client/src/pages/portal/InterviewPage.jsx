import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { invitationsApi } from '../../lib/api'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'

export default function InterviewPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session || session.role !== 'pelamar') { navigate('/'); return }
    load()
  }, [session])

  const load = async () => {
    try { const r = await invitationsApi.my(); setInvitations(r.invitations || []) } catch {}
    setLoading(false)
  }

  const handleRsvp = async (id, rsvp) => {
    const c = await Swal.fire({ title: rsvp === 'hadir' ? 'Konfirmasi hadir?' : 'Tidak dapat hadir?', icon: 'question', showCancelButton: true, confirmButtonText: 'Ya', cancelButtonText: 'Batal' })
    if (!c.isConfirmed) return
    try { await invitationsApi.rsvp(id, rsvp); await load(); Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Konfirmasi terkirim', timer: 2000, showConfirmButton: false }) }
    catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
        <h2 className="font-bold text-lg">Jadwal wawancara</h2>
        <p className="text-xs text-[#5c5c5c] mt-1">Konfirmasi kehadiran Anda di sini.</p>
      </div>
      {invitations.length === 0
        ? <div className="bg-white rounded-2xl p-6 border border-[#e8ebe0] text-center"><p className="text-[#5c5c5c]">Belum ada undangan wawancara.</p></div>
        : invitations.map((inv) => (
          <div key={inv.id} className="bg-white rounded-2xl p-4 border-2 border-[#9CAF88] shadow-sm space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="font-bold">{inv.interview_date ? new Date(inv.interview_date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'}{inv.interview_time && ` · ${inv.interview_time.slice(0, 5)}`}</p>
                {inv.location && <p className="text-xs text-[#5c5c5c] mt-0.5"><i className="fa-solid fa-location-dot mr-1" />{inv.location}</p>}
                {inv.notes && <p className="text-xs text-[#5c5c5c] mt-1 whitespace-pre-wrap">{inv.notes}</p>}
              </div>
              {inv.rsvp && <span className={`text-xs font-bold px-2 py-1 rounded-full ${inv.rsvp === 'hadir' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{inv.rsvp === 'hadir' ? '✓ Hadir' : '✗ Tidak hadir'}</span>}
            </div>
            {!inv.rsvp && (
              <div className="flex gap-2">
                <button onClick={() => handleRsvp(inv.id, 'hadir')} className="flex-1 py-2 rounded-xl bg-[#e8f5e3] text-[#2d6a3e] font-bold text-sm border border-[#9caf88] hover:bg-[#d1f0d8] transition-colors"><i className="fa-solid fa-check mr-1" /> Saya hadir</button>
                <button onClick={() => handleRsvp(inv.id, 'tidak')} className="flex-1 py-2 rounded-xl bg-[#fce8e8] text-[#9b1c1c] font-bold text-sm border border-[#e8a8a8] hover:bg-[#fad5d5] transition-colors"><i className="fa-solid fa-xmark mr-1" /> Tidak bisa hadir</button>
              </div>
            )}
          </div>
        ))
      }
    </div>
  )
}
