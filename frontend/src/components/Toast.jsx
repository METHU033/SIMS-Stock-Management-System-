import { useEffect, useState } from 'react'

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); onClose?.() }, 3500)
    return () => clearTimeout(t)
  }, [])

  if (!visible) return null

  const styles = {
    success: 'bg-emerald-500 text-white',
    error:   'bg-red-500 text-white',
    info:    'bg-blue-500 text-white',
  }

  const icons = {
    success: '✓',
    error:   '✕',
    info:    'ℹ',
  }

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium animate-fade-in max-w-sm ${styles[type]}`}>
      <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
        {icons[type]}
      </span>
      <span>{message}</span>
      <button onClick={() => { setVisible(false); onClose?.() }} className="ml-auto opacity-75 hover:opacity-100">✕</button>
    </div>
  )
}
