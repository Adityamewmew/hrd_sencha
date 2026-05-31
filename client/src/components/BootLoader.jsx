export default function BootLoader({ text = 'Menghubungkan...' }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#FDFBF0]/95 backdrop-blur-sm z-[9999]">
      <div className="text-center px-6">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#e8ebe0] border-t-[#9CAF88] mx-auto" />
        <p className="mt-4 font-semibold text-[#5c5c5c]">{text}</p>
      </div>
    </div>
  )
}
