import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import Toast from '../components/Toast'
import api from '../api/axios'

export default function StockIn() {
  const [spares, setSpares] = useState([])
  const [records, setRecords] = useState([])
  const [form, setForm] = useState({ spareId: '', stockInQuantity: '', stockInDate: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [errors, setErrors] = useState({})

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchData = async () => {
    try {
      const [sparesRes, recordsRes] = await Promise.all([
        api.get('/spares'),
        api.get('/stock-in'),
      ])
      setSpares(sparesRes.data.data)
      setRecords(recordsRes.data.data)
    } catch (err) {
      showToast('Failed to load data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const validate = () => {
    const errs = {}
    if (!form.spareId) errs.spareId = 'Please select a spare part.'
    if (!form.stockInQuantity || form.stockInQuantity < 1) errs.stockInQuantity = 'Quantity must be at least 1.'
    if (!form.stockInDate) errs.stockInDate = 'Please select a date.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await api.post('/stock-in', {
        spareId: form.spareId,
        stockInQuantity: Number(form.stockInQuantity),
        stockInDate: form.stockInDate,
      })
      showToast('Stock-in recorded successfully!')
      setForm({ spareId: '', stockInQuantity: '', stockInDate: new Date().toISOString().split('T')[0] })
      fetchData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record stock-in.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedSpare = spares.find(s => s._id === form.spareId)

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Stock In</h1>
        <p className="text-slate-500 text-sm mt-1">Record incoming spare parts inventory</p>
      </div>

      {/* Form Card */}
      <div className="card mb-6 border-l-4 border-l-emerald-500">
        <h3 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
          <span className="w-6 h-6 bg-emerald-500 rounded text-white text-xs flex items-center justify-center font-bold">+</span>
          Add New Stock In
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Spare Part Selector */}
          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Spare Part *</label>
            <select name="spareId" value={form.spareId} onChange={handleChange}
              className={`input-field ${errors.spareId ? 'border-red-400 focus:ring-red-400' : ''}`}>
              <option value="">— Select Spare Part —</option>
              {spares.map(s => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.category}) — {s.quantity} in stock
                </option>
              ))}
            </select>
            {errors.spareId && <p className="text-red-500 text-xs mt-1">{errors.spareId}</p>}

            {/* Selected spare info */}
            {selectedSpare && (
              <div className="mt-2 px-3 py-2 bg-blue-50 rounded-lg text-xs text-blue-700 flex gap-4">
                <span>Current stock: <strong>{selectedSpare.quantity}</strong></span>
                <span>Unit price: <strong>${selectedSpare.unitPrice.toFixed(2)}</strong></span>
                <span>Category: <strong>{selectedSpare.category}</strong></span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity *</label>
            <input type="number" name="stockInQuantity" value={form.stockInQuantity}
              onChange={handleChange} placeholder="Enter quantity" min="1"
              className={`input-field ${errors.stockInQuantity ? 'border-red-400 focus:ring-red-400' : ''}`} />
            {errors.stockInQuantity && <p className="text-red-500 text-xs mt-1">{errors.stockInQuantity}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date *</label>
            <input type="date" name="stockInDate" value={form.stockInDate} onChange={handleChange}
              className={`input-field ${errors.stockInDate ? 'border-red-400 focus:ring-red-400' : ''}`} />
            {errors.stockInDate && <p className="text-red-500 text-xs mt-1">{errors.stockInDate}</p>}
          </div>

          {/* Projected value */}
          {selectedSpare && form.stockInQuantity > 0 && (
            <div className="flex items-end">
              <div className="px-4 py-2.5 bg-emerald-50 rounded-lg w-full text-sm">
                <p className="text-emerald-600 text-xs font-medium">Value Added</p>
                <p className="text-emerald-800 font-bold text-lg">
                  ${(selectedSpare.unitPrice * Number(form.stockInQuantity)).toFixed(2)}
                </p>
              </div>
            </div>
          )}

          <div className="sm:col-span-3 flex gap-3 pt-1">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Recording...
                </span>
              ) : 'Submit Stock In'}
            </button>
            <button type="button" onClick={() => setForm({ spareId: '', stockInQuantity: '', stockInDate: new Date().toISOString().split('T')[0] })}
              className="btn-secondary">Reset</button>
          </div>
        </form>
      </div>

      {/* Records Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700">Recent Stock In Records</h3>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-7 h-7 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">No stock-in records yet. Add one above!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th">#</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Part Name</th>
                  <th className="table-th">Category</th>
                  <th className="table-th text-right">Quantity</th>
                  <th className="table-th">Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec, idx) => (
                  <tr key={rec._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="table-td text-slate-400 text-xs">{idx + 1}</td>
                    <td className="table-td text-slate-500 text-xs">
                      {new Date(rec.stockInDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="table-td font-medium text-slate-800">{rec.spare?.name}</td>
                    <td className="table-td">
                      <span className="badge bg-slate-100 text-slate-600">{rec.spare?.category}</span>
                    </td>
                    <td className="table-td text-right">
                      <span className="badge bg-emerald-50 text-emerald-700 font-semibold">+{rec.stockInQuantity}</span>
                    </td>
                    <td className="table-td text-slate-500">{rec.recordedBy?.username || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
          {records.length} total records
        </div>
      </div>
    </Layout>
  )
}
