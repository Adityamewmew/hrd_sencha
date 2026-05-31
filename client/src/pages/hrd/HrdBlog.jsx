import { useState, useEffect } from 'react'
import { blogApi } from '../../lib/api'
import { compressImage } from '../../lib/imageUtils'
import Swal from 'sweetalert2'

const EMPTY = { title: '', body: '', photos: [], isPublished: false }

export default function HrdBlog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  useEffect(() => { load() }, [])

  const load = async () => { try { const r = await blogApi.list(true); setPosts(r.posts || []) } catch {} setLoading(false) }

  const handlePhoto = async (e) => {
    const files = Array.from(e.target.files || [])
    const compressed = await Promise.all(files.map((f) => compressImage(f, 1200, 0.8)))
    setForm((p) => ({ ...p, photos: [...p.photos, ...compressed].slice(0, 5) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) await blogApi.update(editId, form); else await blogApi.create(form)
      setShowForm(false); setEditId(null); setForm(EMPTY); await load()
    } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const handleDelete = async (id) => {
    const c = await Swal.fire({ title: 'Hapus artikel?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Hapus', confirmButtonColor: '#dc2626' })
    if (!c.isConfirmed) return
    try { await blogApi.delete(id); await load() } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const startEdit = (p) => { setForm({ title: p.title, body: p.body || '', photos: p.photos || [], isPublished: !!p.is_published }); setEditId(p.id); setShowForm(true) }
  const inp = "mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm"

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Informasi / Blog</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY) }} className="btn-sencha px-4 py-2 rounded-xl text-sm font-bold"><i className="fa-solid fa-plus mr-2" />Tambah</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm space-y-4">
          <h2 className="font-bold">{editId ? 'Edit artikel' : 'Artikel baru'}</h2>
          <div><label className="text-xs font-bold text-[#5c5c5c] uppercase">Judul *</label><input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inp} /></div>
          <div><label className="text-xs font-bold text-[#5c5c5c] uppercase">Isi</label><textarea rows={5} value={form.body} onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))} className={inp + ' resize-y'} /></div>
          <div>
            <label className="text-xs font-bold text-[#5c5c5c] uppercase block mb-2">Foto (maks. 5)</label>
            <div className="flex flex-wrap gap-2">
              {form.photos.map((p, i) => (
                <div key={i} className="relative w-20 h-20">
                  <img src={p} alt="" className="w-full h-full object-cover rounded-xl" />
                  <button type="button" onClick={() => setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, j) => j !== i) }))} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">×</button>
                </div>
              ))}
              {form.photos.length < 5 && (
                <label className="w-20 h-20 border-2 border-dashed border-[#9CAF88]/55 rounded-xl flex items-center justify-center cursor-pointer text-[#9CAF88] hover:border-[#7A9168]">
                  <i className="fa-solid fa-plus" /><input type="file" accept="image/*" multiple className="hidden" onChange={handlePhoto} />
                </label>
              )}
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))} className="rounded text-[#9CAF88]" />
            <span className="text-sm font-semibold">Tayangkan sekarang</span>
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-sencha px-6 py-2.5 rounded-xl text-sm font-bold">Simpan</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold border border-[#e8ebe0] text-[#5c5c5c] hover:bg-[#f5f8f2]">Batal</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {loading ? <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
          : !posts.length ? <p className="text-center text-sm text-[#5c5c5c] py-8 bg-white rounded-2xl border border-[#e8ebe0]">Belum ada artikel.</p>
          : posts.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-bold truncate">{p.title}</p>
                  <p className="text-xs text-[#5c5c5c] mt-0.5">{p.is_published ? <span className="text-green-600 font-semibold">✓ Ditayangkan</span> : <span className="text-amber-600">Draft</span>}{p.published_at && ` · ${new Date(p.published_at).toLocaleDateString('id-ID')}`}</p>
                  {p.body && <p className="text-sm text-[#5c5c5c] mt-1 line-clamp-2">{p.body}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(p)} className="w-8 h-8 rounded-lg border border-[#e8ebe0] flex items-center justify-center text-[#5c5c5c] hover:bg-[#f5f8f2]"><i className="fa-solid fa-pen text-xs" /></button>
                  <button onClick={() => handleDelete(p.id)} className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-500 hover:bg-red-50"><i className="fa-solid fa-trash text-xs" /></button>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
