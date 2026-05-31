import { useState, useEffect } from 'react'
import { vacanciesApi, blogApi } from '../../lib/api'

const STATUS_BORDER = { open: 'border-green-600', filled: 'border-red-600', closed: 'border-gray-400' }
const STATUS_BADGE = { open: 'bg-green-50 text-green-700 border border-green-300', filled: 'bg-red-50 text-red-700 border border-red-300', closed: 'bg-gray-100 text-gray-600 border border-gray-300' }
const STATUS_LABEL = { open: 'Dibuka', filled: 'Terisi', closed: 'Ditutup' }

export default function LowonganPage() {
  const [vacancies, setVacancies] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      vacanciesApi.list().catch(() => ({ vacancies: [] })),
      blogApi.list().catch(() => ({ posts: [] })),
    ]).then(([v, b]) => { setVacancies(v.vacancies || []); setPosts(b.posts || []); setLoading(false) })
  }, [])

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>

  return (
    <div className="space-y-4">
      {posts.length > 0 && (
        <section className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A9168]"><i className="fa-solid fa-newspaper mr-1" /> Informasi</p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {posts.slice(0, 5).map((p) => (
              <div key={p.id} className="flex-shrink-0 w-64 bg-white rounded-2xl border border-[#e8ebe0] p-4 shadow-sm">
                <p className="font-bold text-sm leading-snug line-clamp-2">{p.title}</p>
                {p.body && <p className="text-xs text-[#5c5c5c] mt-1 line-clamp-2">{p.body}</p>}
                <p className="text-[10px] text-[#9CAF88] mt-2">{p.published_at ? new Date(p.published_at).toLocaleDateString('id-ID') : ''}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm">
        <h2 className="font-bold text-lg mb-1">Lowongan kerja</h2>
        <p className="text-sm text-[#5c5c5c]">
          <span className="text-emerald-700 font-semibold">Hijau</span> = dibuka, <span className="text-red-600 font-semibold">merah</span> = terisi.
        </p>
      </div>

      {vacancies.length === 0
        ? <p className="text-center text-sm text-[#5c5c5c] py-8 rounded-2xl bg-white border border-[#e8ebe0]">Belum ada lowongan.</p>
        : vacancies.map((v) => (
          <div key={v.id} className={`bg-white rounded-2xl border-2 ${STATUS_BORDER[v.status] || 'border-gray-300'} overflow-hidden shadow-sm`}>
            <div className="p-4">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-base">{v.title}</h3>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${STATUS_BADGE[v.status]}`}>{STATUS_LABEL[v.status]}</span>
              </div>
              {v.description && <p className="text-sm text-[#5c5c5c] mt-2 whitespace-pre-wrap">{v.description}</p>}
              <p className="text-[10px] text-[#9CAF88] mt-2">Kuota: {v.quota}</p>
            </div>
          </div>
        ))
      }
    </div>
  )
}
