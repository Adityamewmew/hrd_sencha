import { useState, useEffect } from 'react'
import { broadcastsApi } from '../../lib/api'
import { compressImage } from '../../lib/imageUtils'
import Swal from 'sweetalert2'

const EMPTY = { title: '', body: '', photos: [], isPublished: false }

export default function HrdBroadcasts() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  useEffect(() => { load() }, [])

  const load = async () => { try { const r = await broadcastsApi.listAll(); setItems(r.broadcasts || []) } catch {} setLoading(false) }

  const handlePhoto = async (e) => {
    const files = Array.from(e.target.files || [])
    const compressed = await Promise.all(files.map((f) => compressImage(f, 1200, 0.8)))
    setForm((p) => ({ ...p, photos: [...p.photos, ...compressed].slice(0, 8) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) await broadcastsApi.update(editId, form); else await broadcastsApi.create(form)
      setShowForm(false); setEditId(null); setForm(EMPTY); await load()
    } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const handleDelete = async (id) => {
    const c = await Swal.fire({ title: 'Hapus broadcast?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Hapus', confirmButtonColor: '#dc2626' })
    if (!c.isConfirmed) return
    try { await broadcastsApi.delete(id); await load() } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const startEdit = (item) => { setForm({ title: item.title || '', body: item.body || '', photos: item.photos || [], isPublished: !!item.is_published }); setEditId(item.id); setShowForm(true) }
  const inp = "mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm"

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Broadcast / Galeri</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY) }} className="btn-sencha px-4 py-2 rounded-xl text-sm font-bold"><i className="fa-solid fa-plus mr-2" />Tambah</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm space-y-4">
          <h2 className="font-bold">{editId ? 'Edit broadcast' : 'Broadcast baru'}</h2>
          <div><label className="text-xs font-bold text-[#5c5c5c] uppercase">Judul</label><input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inp} /></div>
          <div><label className="text-xs font-bold text-[#5c5c5c] uppercase">Teks</label><textarea rows={4} value={form.body} onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))} className={inp + ' resize-y'} /></div>
          <div>
            <label className="text-xs font-bold text-[#5c5c5c] uppercase block mb-2">Foto (maks. 8)</label>
            <div className="flex flex-wrap gap-2">
              {form.photos.map((p, i) => (
                <div key={i} className="relative w-20 h-20">
                  <img src={p} alt="" className="w-full h-full object-cover rounded-xl" />
                  <button type="button" onClick={() => setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, j) => j !== i) }))} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">×</button>
                </div>
              ))}
              {form.photos.length < 8 && (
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
          : !items.length ? <p className="text-center text-sm text-[#5c5c5c] py-8 bg-white rounded-2xl border border-[#e8ebe0]">Belum ada broadcast.</p>
          : items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-bold truncate">{item.title || '(tanpa judul)'}</p>
                  <p className="text-xs text-[#5c5c5c] mt-0.5">{item.is_published ? <span className="text-green-600 font-semibold">✓ Ditayangkan</span> : <span className="text-amber-600">Draft</span>} · {(item.photos || []).length} foto</p>
                  {item.body && <p className="text-sm text-[#5c5c5c] mt-1 line-clamp-2">{item.body}</p>}
                  {(item.photos || []).length > 0 && <div className="flex gap-1 mt-2">{item.photos.slice(0, 4).map((p, i) => <img key={i} src={p} alt="" className="w-12 h-12 object-cover rounded-lg" />)}</div>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(item)} className="w-8 h-8 rounded-lg border border-[#e8ebe0] flex items-center justify-center text-[#5c5c5c] hover:bg-[#f5f8f2]"><i className="fa-solid fa-pen text-xs" /></button>
                  <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-500 hover:bg-red-50"><i className="fa-solid fa-trash text-xs" /></button>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
