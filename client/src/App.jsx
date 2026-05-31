import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import PortalLayout from './pages/portal/PortalLayout'
import LowonganPage from './pages/portal/LowonganPage'
import LamaranPage from './pages/portal/LamaranPage'
import CariStatusPage from './pages/portal/CariStatusPage'
import AkunPage from './pages/portal/AkunPage'
import PesanPage from './pages/portal/PesanPage'
import InterviewPage from './pages/portal/InterviewPage'

import HrdLayout from './pages/hrd/HrdLayout'
import HrdDashboard from './pages/hrd/HrdDashboard'
import HrdApplicants from './pages/hrd/HrdApplicants'
import HrdApplicantDetail from './pages/hrd/HrdApplicantDetail'
import HrdMessages from './pages/hrd/HrdMessages'
import HrdVacancies from './pages/hrd/HrdVacancies'
import HrdBlog from './pages/hrd/HrdBlog'
import HrdBroadcasts from './pages/hrd/HrdBroadcasts'
import HrdInvitations from './pages/hrd/HrdInvitations'

function HrdGuard({ children }) {
  const { session, loading } = useAuth()
  if (loading) return null
  if (!session || session.role !== 'hrd') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<PortalLayout />}>
          <Route index element={<LowonganPage />} />
          <Route path="lamaran" element={<LamaranPage />} />
          <Route path="cari" element={<CariStatusPage />} />
          <Route path="akun" element={<AkunPage />} />
          <Route path="pesan" element={<PesanPage />} />
          <Route path="interview" element={<InterviewPage />} />
        </Route>
        <Route path="/hrd" element={<HrdGuard><HrdLayout /></HrdGuard>}>
          <Route index element={<HrdDashboard />} />
          <Route path="pelamar" element={<HrdApplicants />} />
          <Route path="pelamar/:id" element={<HrdApplicantDetail />} />
          <Route path="pesan" element={<HrdMessages />} />
          <Route path="lowongan" element={<HrdVacancies />} />
          <Route path="blog" element={<HrdBlog />} />
          <Route path="broadcast" element={<HrdBroadcasts />} />
          <Route path="undangan" element={<HrdInvitations />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
