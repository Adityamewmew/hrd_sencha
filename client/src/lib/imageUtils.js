export function compressImage(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img
        if (width > maxWidth) { height = Math.round(height * maxWidth / width); width = maxWidth }
        canvas.width = width; canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = (e) => resolve(e.target.result)
  r.onerror = reject
  r.readAsDataURL(file)
})

export const estimateSizeKB = (b64) => b64 ? Math.round(b64.length * 3 / 4 / 1024) : 0
export const formatSize = (kb) => kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1)} MB`
