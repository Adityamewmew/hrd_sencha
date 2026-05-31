import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { applicantsApi, messagesApi, invitationsApi } from '../../lib/api'
import StatusPill from '../../components/StatusPill'
import Swal from 'sweetalert2'

const STATUS_OPTS = ['belum_dinilai', 'pertimbangkan', 'diterima', 'tidak_cocok']
const STATUS_LABELS = { belum_dinilai: 'Belum dinilai', pertimbangkan: 'Dipertimbangkan', diterima: 'Diterima', tidak_cocok: 'Tidak cocok' }

export default function HrdApplicantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [messages, setMessages] = useState([])
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [chatInput, setChatInput] = useState('')
  const [sending, setSending] = useState(false)
  const [tab, setTab] = useState('info')
  const threadRef = useRef()

  useEffect(() => {
    loadAll()
    const iv = setInterval(() => { if (tab === 'chat') loadMessages() }, 6000)
    return () => clearInterval(iv)
  }, [id])

  const loadAll = async () => {
    try {
      const [ap, msg, inv] = await Promise.all([applicantsApi.get(id), messagesApi.list(id), invitationsApi.list({ applicantId: id })])
      setData(ap.data); setMessages(msg.messages || []); setInvitations(inv.invitations || [])
    } catch {}
    setLoading(false)
  }

  const loadMessages = async () => {
    try {
      const r = await messagesApi.list(id); setMessages(r.messages || [])
      setTimeout(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight }, 50)
    } catch {}
  }

  const handleStatus = async (s) => {
    try {
      await applicantsApi.update(id, { status: s }); setData((p) => ({ ...p, status: s }))
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Status diperbarui', timer: 2000, showConfirmButton: false })
    } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatInput.trim() || sending) return
    setSending(true)
    try { await messagesApi.send(id, chatInput.trim()); setChatInput(''); await loadMessages() }
    catch (err) { Swal.fire('Gagal', err.message, 'error') }
    finally { setSending(false) }
  }

  const handleUndang = async () => {
    const { value } = await Swal.fire({
      title: 'Kirim undangan wawancara',
      html: `<div style="text-align:left;display:grid;gap:0.75rem">
        <div><label style="font-size:0.75rem;font-weight:700">Tanggal</label><input id="sd" type="date" class="swal2-input" style="margin:0.25rem 0 0;width:100%"></div>
        <div><label style="font-size:0.75rem;font-weight:700">Waktu</label><input id="st" type="time" class="swal2-input" style="margin:0.25rem 0 0;width:100%"></div>
        <div><label style="font-size:0.75rem;font-weight:700">Lokasi</label><input id="sl" type="text" class="swal2-input" placeholder="Sencha House" style="margin:0.25rem 0 0;width:100%"></div>
        <div><label style="font-size:0.75rem;font-weight:700">Catatan</label><textarea id="sn" class="swal2-textarea" style="margin:0.25rem 0 0;width:100%;height:5rem"></textarea></div>
      </div>`,
      showCancelButton: true, confirmButtonText: 'Kirim', cancelButtonText: 'Batal',
      preConfirm: () => ({ interviewDate: document.getElementById('sd').value, interviewTime: document.getElementById('st').value, location: document.getElementById('sl').value, notes: document.getElementById('sn').value }),
    })
    if (!value) return
    try { await invitationsApi.create({ applicantId: id, ...value }); await loadAll(); Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Undangan terkirim', timer: 2000, showConfirmButton: false }) }
    catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const handleDelete = async () => {
    const c = await Swal.fire({ title: 'Hapus pelamar?', text: 'Tidak dapat dikembalikan.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Hapus', confirmButtonColor: '#dc2626' })
    if (!c.isConfirmed) return
    try { await applicantsApi.delete(id); navigate('/hrd/pelamar') }
    catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
  if (!data) return <div className="text-center py-12"><p className="text-[#5c5c5c]">Tidak ditemukan.</p><button onClick={() => navigate('/hrd/pelamar')} className="mt-4 btn-sencha px-6 py-2 rounded-xl text-sm font-bold">Kembali</button></div>

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/hrd/pelamar')} className="w-9 h-9 rounded-xl border border-[#e8ebe0] flex items-center justify-center text-[#5c5c5c] hover:bg-[#f5f8f2]"><i className="fa-solid fa-arrow-left" /></button>
        <div className="flex-1 min-w-0"><h1 className="font-bold text-xl truncate">{data.fullName}</h1><p className="text-xs text-[#5c5c5c]">{data.whatsapp}</p></div>
        <StatusPill status={data.status} />
      </div>

      <div className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm">
        <p className="text-xs font-bold text-[#5c5c5c] uppercase mb-2">Ubah status</p>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTS.map((s) => (
            <button key={s} onClick={() => handleStatus(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${data.status === s ? 'bg-[#9CAF88] text-white border-[#9CAF88]' : 'border-[#e8ebe0] text-[#5c5c5c] hover:border-[#9CAF88]'}`}>
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#e8ebe0]">
        {[['info', 'Info'], ['chat', 'Chat'], ['undangan', 'Undangan']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-4 py-2 text-sm font-bold border-b-2 transition-colors ${tab === k ? 'border-[#9CAF88] text-[#7A9168]' : 'border-transparent text-[#5c5c5c] hover:text-[#1a1a1a]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm flex gap-4">
            {data.photo && <img src={data.photo} alt="Foto" className="w-24 h-32 object-cover rounded-xl shrink-0" />}
            <div className="space-y-2 text-sm">
              <div><span className="text-xs font-bold text-[#5c5c5c] uppercase">Posisi</span><p>{(data.positions || []).join(', ') || '-'}</p></div>
              <div><span className="text-xs font-bold text-[#5c5c5c] uppercase">Tanggal lahir</span><p>{data.birthDate ? new Date(data.birthDate).toLocaleDateString('id-ID') : '-'}</p></div>
              <div><span className="text-xs font-bold text-[#5c5c5c] uppercase">Masih bekerja</span><p>{data.stillWorking ? 'Ya' : 'Tidak'}</p></div>
            </div>
          </div>
          {data.skills && <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm"><p className="text-xs font-bold text-[#5c5c5c] uppercase mb-2">Kelebihan / skill</p><p className="text-sm whitespace-pre-wrap">{data.skills}</p></div>}
          {(data.cvPhotos || []).filter(Boolean).length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
              <p className="text-xs font-bold text-[#5c5c5c] uppercase mb-3">Foto CV</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {data.cvPhotos.filter(Boolean).map((p, i) => <a key={i} href={p} target="_blank" rel="noreferrer"><img src={p} alt="" className="w-full aspect-[4/3] object-cover rounded-xl border border-[#e8ebe0]" /></a>)}
              </div>
            </div>
          )}
          <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
            <p className="text-xs font-bold text-[#5c5c5c] uppercase mb-2">Catatan HRD</p>
            <textarea rows={4} value={data.notes || ''} placeholder="Tambah catatan..."
              onChange={(e) => setData((p) => ({ ...p, notes: e.target.value }))}
              onBlur={async (e) => { try { await applicantsApi.update(id, { notes: e.target.value }) } catch {} }}
              className="w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm resize-y" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleUndang} className="btn-sencha px-4 py-2.5 rounded-xl text-sm font-bold"><i className="fa-solid fa-calendar-plus mr-2" />Undang wawancara</button>
            <button onClick={handleDelete} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-red-300 text-red-600 hover:bg-red-50 transition-colors"><i className="fa-solid fa-trash mr-2" />Hapus</button>
          </div>
        </div>
      )}

      {tab === 'chat' && (
        <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden flex flex-col" style={{ minHeight: '20rem' }}>
          <div ref={threadRef} className="flex-1 overflow-y-auto p-4 space-y-2" style={{ maxHeight: '22rem' }}>
            {!messages.length ? <p className="text-center text-sm text-[#5c5c5c] py-8">Belum ada pesan.</p>
              : messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'hrd' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`chat-bubble ${m.sender === 'hrd' ? 'pelamar' : 'hrd'}`}>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    <p className="text-[0.625rem] opacity-70 mt-1">{new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))
            }
          </div>
          <form onSubmit={handleSendChat} className="flex gap-2 p-4 border-t border-[#e8ebe0]">
            <input type="text" maxLength={2000} value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Tulis pesan ke pelamar..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
            <button type="submit" disabled={sending} className="btn-sencha px-4 py-2.5 rounded-xl font-bold text-sm shrink-0 disabled:opacity-60"><i className="fa-solid fa-paper-plane" /></button>
          </form>
        </div>
      )}

      {tab === 'undangan' && (
        <div className="space-y-3">
          <button onClick={handleUndang} className="btn-sencha px-4 py-2.5 rounded-xl text-sm font-bold"><i className="fa-solid fa-calendar-plus mr-2" />Buat undangan baru</button>
          {!invitations.length
            ? <div className="bg-white rounded-2xl p-6 border border-[#e8ebe0] text-center"><p className="text-[#5c5c5c] text-sm">Belum ada undangan.</p></div>
            : invitations.map((inv) => (
              <div key={inv.id} className="bg-white rounded-2xl p-4 border-2 border-violet-300 shadow-sm">
                <p className="font-bold text-sm">{inv.interview_date ? new Date(inv.interview_date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'}{inv.interview_time && ` · ${inv.interview_time.slice(0, 5)}`}</p>
                {inv.location && <p className="text-xs text-[#5c5c5c] mt-1"><i className="fa-solid fa-location-dot mr-1" />{inv.location}</p>}
                <span className={`mt-2 inline-block text-xs font-bold px-2 py-1 rounded-full ${inv.rsvp === 'hadir' ? 'bg-green-100 text-green-700' : inv.rsvp === 'tidak' ? 'bg-red-100 text-red-700' : 'bg-violet-100 text-violet-700'}`}>
                  {inv.rsvp ? (inv.rsvp === 'hadir' ? '✓ Hadir' : '✗ Tidak hadir') : 'Menunggu konfirmasi'}
                </span>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
