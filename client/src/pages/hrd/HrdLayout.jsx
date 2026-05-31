import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { to: '/hrd', label: 'Dashboard', icon: 'fa-gauge', end: true },
  { to: '/hrd/pelamar', label: 'Pelamar', icon: 'fa-users' },
  { to: '/hrd/pesan', label: 'Pesan', icon: 'fa-comment-dots' },
  { to: '/hrd/undangan', label: 'Undangan', icon: 'fa-calendar-check' },
  { to: '/hrd/lowongan', label: 'Lowongan', icon: 'fa-briefcase' },
  { to: '/hrd/blog', label: 'Informasi', icon: 'fa-newspaper' },
  { to: '/hrd/broadcast', label: 'Broadcast', icon: 'fa-bullhorn' },
]

export default function HrdLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => { await logout(); navigate('/') }

  return (
    <div className="min-h-screen bg-[#FDFBF0] flex flex-col">
      <header className="sticky top-0 z-50 flex items-center gap-3 px-4 py-3 text-white"
        style={{ background: 'linear-gradient(125deg, #7A9168 0%, #9CAF88 45%, #8BA876 100%)' }}>
        <button className="lg:hidden w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center" onClick={() => setOpen(true)}>
          <i className="fa-solid fa-bars" />
        </button>
        <span className="font-bold text-sm tracking-wide">SENCHA HRD</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs opacity-90 hidden sm:inline">{session?.payload?.username}</span>
          <button onClick={handleLogout} className="text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors">Logout</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
        <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col bg-white/90 backdrop-blur-xl border-r border-white/60 shadow-xl transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="p-4 font-bold text-sm text-white" style={{ background: 'linear-gradient(125deg, #7A9168 0%, #9CAF88 100%)' }}>Panel HRD</div>
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${isActive ? 'bg-[#9CAF88] text-white shadow-sm' : 'text-[#5c5c5c] hover:bg-[#f5f8f2] hover:text-[#1a1a1a]'}`}>
                <i className={`fa-solid ${item.icon} w-4 text-center`} />{item.label}
              </NavLink>
            ))}
          </nav>
          <div className="p-3 border-t border-[#e8ebe0]">
            <NavLink to="/" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#5c5c5c] hover:bg-[#f5f8f2] transition-colors">
              <i className="fa-solid fa-arrow-left" /> Portal Pelamar
            </NavLink>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
