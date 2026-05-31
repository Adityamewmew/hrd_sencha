import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { applicantsApi } from '../../lib/api'
import StatusPill from '../../components/StatusPill'
import { useNavigate } from 'react-router-dom'

export default function AkunPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session || session.role !== 'pelamar') { navigate('/'); return }
    applicantsApi.get(session.payload.applicantId).then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [session])

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
  if (!data) return <div className="bg-white rounded-2xl p-6 border border-[#e8ebe0] text-center"><p className="text-[#5c5c5c]">Data tidak ditemukan.</p></div>

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
        <div className="flex gap-4 items-start">
          {data.photo && <img src={data.photo} alt="Foto" className="w-20 h-24 object-cover rounded-xl shrink-0" />}
          <div className="min-w-0">
            <h2 className="font-bold text-lg">{data.fullName}</h2>
            <p className="text-sm text-[#5c5c5c]">{data.whatsapp}</p>
            <div className="mt-2"><StatusPill status={data.status} /></div>
            <p className="text-xs text-[#9CAF88] mt-2">Posisi: {(data.positions || []).join(', ') || '-'}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm space-y-3">
        <h3 className="font-bold">Detail lamaran</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><p className="text-xs text-[#5c5c5c] uppercase font-bold">Tanggal lahir</p><p>{data.birthDate ? new Date(data.birthDate).toLocaleDateString('id-ID') : '-'}</p></div>
          <div><p className="text-xs text-[#5c5c5c] uppercase font-bold">Masih bekerja</p><p>{data.stillWorking ? 'Ya' : 'Tidak'}</p></div>
          <div className="col-span-2"><p className="text-xs text-[#5c5c5c] uppercase font-bold">Kelebihan / skill</p><p className="whitespace-pre-wrap text-sm mt-1">{data.skills || '-'}</p></div>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => navigate('/pesan')} className="flex-1 py-3 rounded-xl border-2 border-[#9CAF88] text-[#7A9168] font-bold text-sm hover:bg-[#f5f8f2] transition-colors">
          <i className="fa-solid fa-comment mr-2" /> Chat HRD
        </button>
        <button onClick={() => navigate('/interview')} className="flex-1 py-3 rounded-xl border-2 border-[#9CAF88] text-[#7A9168] font-bold text-sm hover:bg-[#f5f8f2] transition-colors">
          <i className="fa-solid fa-calendar mr-2" /> Interview
        </button>
      </div>
    </div>
  )
}
