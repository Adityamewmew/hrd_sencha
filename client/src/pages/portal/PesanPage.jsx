import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { messagesApi } from '../../lib/api'
import { useNavigate } from 'react-router-dom'

export default function PesanPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const threadRef = useRef()
  const applicantId = session?.payload?.applicantId

  useEffect(() => {
    if (!session || session.role !== 'pelamar') { navigate('/'); return }
    load()
    const iv = setInterval(load, 6000)
    return () => clearInterval(iv)
  }, [session])

  const load = async () => {
    if (!applicantId) return
    try {
      const r = await messagesApi.list(applicantId)
      setMessages(r.messages || [])
      setTimeout(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight }, 50)
    } catch {}
    setLoading(false)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || sending) return
    setSending(true)
    try { await messagesApi.send(applicantId, input.trim()); setInput(''); await load() }
    catch (err) { alert(err.message) }
    finally { setSending(false) }
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>

  return (
    <div className="bg-white rounded-2xl border border-[#e8ebe0] shadow-sm overflow-hidden flex flex-col" style={{ minHeight: '24rem' }}>
      <div className="p-4 border-b border-[#e8ebe0]">
        <h2 className="font-bold text-lg">Pesan dari HRD</h2>
        <p className="text-xs text-[#5c5c5c]">Balas di sini tanpa membuka WhatsApp.</p>
      </div>
      <div ref={threadRef} className="flex-1 overflow-y-auto p-4 space-y-2" style={{ maxHeight: '22rem' }}>
        {messages.length === 0
          ? <p className="text-center text-sm text-[#5c5c5c] py-8">Belum ada pesan.</p>
          : messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'pelamar' ? 'justify-end' : 'justify-start'}`}>
              <div className={`chat-bubble ${m.sender}`}>
                <p className="whitespace-pre-wrap">{m.content}</p>
                <p className="text-[0.625rem] opacity-70 mt-1">{new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
          ))
        }
      </div>
      <form onSubmit={handleSend} className="flex gap-2 p-4 border-t border-[#e8ebe0]">
        <input type="text" maxLength={2000} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tulis pesan..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
        <button type="submit" disabled={sending} className="btn-sencha px-4 py-2.5 rounded-xl font-bold text-sm shrink-0 disabled:opacity-60">
          <i className="fa-solid fa-paper-plane" />
        </button>
      </form>
    </div>
  )
}
