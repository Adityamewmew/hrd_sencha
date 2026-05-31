import { useRef } from 'react'
import { compressImage } from '../lib/imageUtils'

export default function PhotoSlot({ value, onChange, label = 'Foto', disabled }) {
  const ref = useRef()
  const handle = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try { onChange(await compressImage(file)) } catch { alert('Gagal memproses gambar') }
  }
  return (
    <div className={`photo-slot bg-[#faf9f5] flex flex-col items-center justify-center text-[#9CAF88] ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      onClick={() => !disabled && ref.current?.click()}>
      {value
        ? <img src={value} alt={label} className="w-full h-full object-cover" />
        : <><i className="fa-solid fa-camera text-2xl mb-1" /><span className="text-[10px] font-bold">{label}</span></>}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handle} />
    </div>
  )
}
