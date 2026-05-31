const LABELS = { belum_dinilai: 'Belum dinilai', pertimbangkan: 'Dipertimbangkan', diterima: 'Diterima', tidak_cocok: 'Tidak cocok' }

export default function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`}>{LABELS[status] || status}</span>
}
