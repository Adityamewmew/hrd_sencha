import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function LoginModal({ isOpen, onClose }) {
  const { loginHrd, loginPelamar } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('pelamar')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [nama, setNama] = useState('')
  const [wa, setWa] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  if (!isOpen) return null

  const switchTab = (t) => { setTab(t); setError('') }

  const handlePelamar = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await loginPelamar(nama.trim(), wa.trim()); onClose() }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const handleHrd = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await loginHrd(username.trim(), password); onClose(); navigate('/hrd') }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-[8500] flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-lg">Login</h2>
          <button onClick={onClose} className="text-[#5c5c5c] hover:text-[#1a1a1a]"><i className="fa-solid fa-xmark text-xl" /></button>
        </div>
        <div className="flex gap-2 mb-5">
          {['pelamar', 'hrd'].map((t) => (
            <button key={t} onClick={() => switchTab(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-colors ${tab === t ? 'bg-[#9CAF88] text-white border-[#9CAF88]' : 'border-[#e8ebe0] text-[#5c5c5c]'}`}>
              {t === 'pelamar' ? 'Pelamar' : 'HRD'}
            </button>
          ))}
        </div>
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        {tab === 'pelamar' ? (
          <form onSubmit={handlePelamar} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#5c5c5c] uppercase">Nama lengkap</label>
              <input type="text" required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Sesuai data lamaran"
                className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-[#5c5c5c] uppercase">WhatsApp</label>
              <input type="tel" required value={wa} onChange={(e) => setWa(e.target.value)} placeholder="08xxxxxxxxxx"
                className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 btn-sencha rounded-xl font-bold text-sm disabled:opacity-60">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleHrd} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#5c5c5c] uppercase">Username</label>
              <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-[#5c5c5c] uppercase">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 btn-sencha rounded-xl font-bold text-sm disabled:opacity-60">
              {loading ? 'Memproses...' : 'Masuk sebagai HRD'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
