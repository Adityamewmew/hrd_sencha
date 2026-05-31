import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoginModal from '../../components/LoginModal'
import BootLoader from '../../components/BootLoader'

export default function PortalLayout() {
  const { session, loading, loginAnon, logout } = useAuth()
  const [loginOpen, setLoginOpen] = useState(false)
  const [booting, setBooting] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (loading) return
    const boot = async () => {
      if (!session) { try { await loginAnon() } catch {} }
      setBooting(false)
    }
    boot()
  }, [loading])

  if (booting || loading) return <BootLoader />

  const isLoggedIn = session?.role === 'pelamar'

  return (
    <div className="min-h-screen bg-[#FDFBF0]">
      <header className="sticky top-0 z-[7000] bg-[#FDFBF0]/92 backdrop-blur-md border-b border-[#e8ebe0]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center gap-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9CAF88]">
            SENCHA<span className="opacity-90"> · Rekrutmen</span>
          </p>
          <div className="flex items-center gap-2 ml-auto">
            {isLoggedIn ? (
              <>
                <span className="text-sm font-semibold text-[#5c5c5c] truncate max-w-[9rem] hidden sm:inline">
                  {session.payload?.fullName}
                </span>
                <button onClick={async () => { await logout(); navigate('/') }}
                  className="text-xs font-bold text-red-700 hover:underline shrink-0 px-1">Logout</button>
              </>
            ) : (
              <button onClick={() => setLoginOpen(true)} className="text-xs font-bold btn-sencha px-4 py-2 rounded-xl shrink-0">
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 pb-16">
        <nav className="premium-nav-shell mb-6">
          <div className="premium-nav-inner">
            <NavLink to="/" end className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>
              <i className="fa-solid fa-clipboard-list mr-1 opacity-80" /> Lowongan
            </NavLink>
            {isLoggedIn && <>
              <NavLink to="/akun" className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>
                <i className="fa-solid fa-user mr-1 opacity-80" /> Akun
              </NavLink>
              <NavLink to="/pesan" className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>Pesan</NavLink>
              <NavLink to="/interview" className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>
                <i className="fa-solid fa-list-ol mr-1 opacity-80" /> Interview
              </NavLink>
            </>}
            <NavLink to="/cari" className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>Cek Status</NavLink>
            <NavLink to="/lamaran" className={({ isActive }) => `nav-tab-premium${isActive ? ' active' : ''}`}>Lamaran</NavLink>
          </div>
        </nav>
        <Outlet />
      </main>

      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  )
}
