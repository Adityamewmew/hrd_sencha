import { createContext, useContext, useState, useEffect } from 'react'
import { authApi, setSessionId } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sid = sessionStorage.getItem('sencha_sid')
    const role = sessionStorage.getItem('sencha_role')
    const payload = sessionStorage.getItem('sencha_payload')
    if (sid && role) setSession({ sessionId: sid, role, payload: payload ? JSON.parse(payload) : {} })
    setLoading(false)
  }, [])

  const save = (sid, role, payload) => {
    setSessionId(sid)
    sessionStorage.setItem('sencha_role', role)
    sessionStorage.setItem('sencha_payload', JSON.stringify(payload))
    setSession({ sessionId: sid, role, payload })
  }

  const loginHrd = async (username, password) => {
    const r = await authApi.loginHrd(username, password)
    save(r.sessionId, 'hrd', { username })
    return r
  }

  const loginPelamar = async (nama, whatsapp) => {
    const r = await authApi.loginPelamar(nama, whatsapp)
    save(r.sessionId, 'pelamar', { applicantId: r.applicantId, fullName: nama, whatsapp })
    return r
  }

  const loginAnon = async () => {
    const r = await authApi.loginAnon()
    save(r.sessionId, 'anon', {})
    return r
  }

  const logout = async () => {
    await authApi.logout().catch(() => {})
    setSessionId(null)
    sessionStorage.removeItem('sencha_role')
    sessionStorage.removeItem('sencha_payload')
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ session, loading, loginHrd, loginPelamar, loginAnon, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
