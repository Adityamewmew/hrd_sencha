import { useState, useEffect } from 'react'
import { vacanciesApi } from '../../lib/api'
import Swal from 'sweetalert2'

const SL = { open: 'Dibuka', filled: 'Terisi', closed: 'Ditutup' }
const EMPTY = { title: '', description: '', requirements: '', status: 'open', quota: 1 }

export default function HrdVacancies() {
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => { try { const r = await vacanciesApi.list(); setVacancies(r.vacancies || []) } catch {} setLoading(false) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editId) await vacanciesApi.update(editId, form); else await vacanciesApi.create(form)
      setShowForm(false); setEditId(null); setForm(EMPTY); await load()
    } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const handleDelete = async (id) => {
    const c = await Swal.fire({ title: 'Hapus lowongan?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Hapus', confirmButtonColor: '#dc2626' })
    if (!c.isConfirmed) return
    try { await vacanciesApi.delete(id); await load() } catch (err) { Swal.fire('Gagal', err.message, 'error') }
  }

  const startEdit = (v) => { setForm({ title: v.title, description: v.description || '', requirements: v.requirements || '', status: v.status, quota: v.quota }); setEditId(v.id); setShowForm(true) }

  const F = ({ label, children }) => <div><label className="text-xs font-bold text-[#5c5c5c] uppercase">{label}</label>{children}</div>
  const inp = "mt-1 w-full px-4 py-3 rounded-xl border border-[#e8ebe0] outline-none focus:ring-2 focus:ring-[#9CAF88] text-sm"

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Lowongan</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY) }} className="btn-sencha px-4 py-2 rounded-xl text-sm font-bold"><i className="fa-solid fa-plus mr-2" />Tambah</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 border border-[#e8ebe0] shadow-sm space-y-4">
          <h2 className="font-bold">{editId ? 'Edit lowongan' : 'Tambah lowongan'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><F label="Judul *"><input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inp} /></F></div>
            <F label="Status"><select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} className={inp + ' bg-white'}>{Object.entries(SL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></F>
            <F label="Kuota"><input type="number" min={1} value={form.quota} onChange={(e) => setForm((p) => ({ ...p, quota: parseInt(e.target.value) }))} className={inp} /></F>
            <div className="md:col-span-2"><F label="Deskripsi"><textarea rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className={inp + ' resize-y'} /></F></div>
            <div className="md:col-span-2"><F label="Persyaratan"><textarea rows={3} value={form.requirements} onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))} className={inp + ' resize-y'} /></F></div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-sencha px-6 py-2.5 rounded-xl text-sm font-bold">Simpan</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold border border-[#e8ebe0] text-[#5c5c5c] hover:bg-[#f5f8f2]">Batal</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {loading ? <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-4 border-[#e8ebe0] border-t-[#9CAF88]" /></div>
          : !vacancies.length ? <p className="text-center text-sm text-[#5c5c5c] py-8 bg-white rounded-2xl border border-[#e8ebe0]">Belum ada lowongan.</p>
          : vacancies.map((v) => (
            <div key={v.id} className="bg-white rounded-2xl p-4 border border-[#e8ebe0] shadow-sm">
              <div className="flex justify-between items-start gap-2">
                <div><p className="font-bold">{v.title}</p><p className="text-xs text-[#5c5c5c] mt-0.5">Kuota: {v.quota} · {SL[v.status]}</p>{v.description && <p className="text-sm text-[#5c5c5c] mt-2">{v.description}</p>}</div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(v)} className="w-8 h-8 rounded-lg border border-[#e8ebe0] flex items-center justify-center text-[#5c5c5c] hover:bg-[#f5f8f2]"><i className="fa-solid fa-pen text-xs" /></button>
                  <button onClick={() => handleDelete(v.id)} className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-500 hover:bg-red-50"><i className="fa-solid fa-trash text-xs" /></button>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
