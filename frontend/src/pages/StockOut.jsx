import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import Toast from '../components/Toast'
import api from '../api/axios'

export default function StockOut() {
  const [spares, setSpares] = useState([])
  const [records, setRecords] = useState([])
  const [form, setForm] = useState({ spareId: '', stockOutQuantity: '', stockOutDate: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [errors, setErrors] = useState({})

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchData = async () => {
    try {
      const [sparesRes, recordsRes] = await Promise.all([
        api.get('/spares'),
        api.get('/stock-out'),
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

  const selectedSpare = spares.find(s => s._id === form.spareId)
  const totalPrice = selectedSpare && form.stockOutQuantity
    ? selectedSpare.unitPrice * Number(form.stockOutQuantity)
    : 0

  const validate = () => {
    const errs = {}
    if (!form.spareId) errs.spareId = 'Please select a spare part.'
    if (!form.stockOutQuantity || form.stockOutQuantity < 1) errs.stockOutQuantity = 'Quantity must be at least 1.'
    if (selectedSpare && Number(form.stockOutQuantity) > selectedSpare.quantity) {
      errs.stockOutQuantity = `Insufficient stock. Only ${selectedSpare.quantity} available.`
    }
    if (!form.stockOutDate) errs.stockOutDate = 'Please select a date.'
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
      await api.post('/stock-out', {
        spareId: form.spareId,
        stockOutQuantity: Number(form.stockOutQuantity),
        stockOutDate: form.stockOutDate,
      })
      showToast('Stock-out recorded successfully!')
      setForm({ spareId: '', stockOutQuantity: '', stockOutDate: new Date().toISOString().split('T')[0] })
      fetchData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record stock-out.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Stock Out</h1>
        <p className="text-slate-500 text-sm mt-1">Record outgoing spare parts from inventory</p>
      </div>

      {/* Form Card */}
      <div className="card mb-6 border-l-4 border-l-orange-500">
        <h3 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
          <span className="w-6 h-6 bg-orange-500 rounded text-white text-xs flex items-center justify-center font-bold">–</span>
          Record New Stock Out
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Spare Part */}
          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Spare Part *</label>
            <select name="spareId" value={form.spareId} onChange={handleChange}
              className={`input-field ${errors.spareId ? 'border-red-400 focus:ring-red-400' : ''}`}>
              <option value="">— Select Spare Part —</option>
              {spares.map(s => (
                <option key={s._id} value={s._id} disabled={s.quantity === 0}>
                  {s.name} ({s.category}) — {s.quantity} available
                  {s.quantity === 0 ? ' [Out of Stock]' : ''}
                </option>
              ))}
            </select>
            {errors.spareId && <p className="text-red-500 text-xs mt-1">{errors.spareId}</p>}

            {/* Spare info */}
            {selectedSpare && (
              <div className={`mt-2 px-3 py-2 rounded-lg text-xs flex gap-4 ${
                selectedSpare.quantity === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
              }`}>
                <span>Available: <strong>{selectedSpare.quantity} units</strong></span>
                <span>Unit price: <strong>${selectedSpare.unitPrice.toFixed(2)}</strong></span>
                {selectedSpare.quantity === 0 && (
                  <span className="font-semibold">⚠ Out of stock!</span>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity *</label>
            <input type="number" name="stockOutQuantity" value={form.stockOutQuantity}
              onChange={handleChange} placeholder="Enter quantity" min="1"
              max={selectedSpare?.quantity || undefined}
              className={`input-field ${errors.stockOutQuantity ? 'border-red-400 focus:ring-red-400' : ''}`} />
            {errors.stockOutQuantity ? (
              <p className="text-red-500 text-xs mt-1">{errors.stockOutQuantity}</p>
            ) : selectedSpare && (
              <p className="text-slate-400 text-xs mt-1">Max: {selectedSpare.quantity} units</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date *</label>
            <input type="date" name="stockOutDate" value={form.stockOutDate} onChange={handleChange}
              className={`input-field ${errors.stockOutDate ? 'border-red-400 focus:ring-red-400' : ''}`} />
            {errors.stockOutDate && <p className="text-red-500 text-xs mt-1">{errors.stockOutDate}</p>}
          </div>

          {/* Dynamic total price */}
          <div className="flex items-end">
            <div className={`px-4 py-2.5 rounded-lg w-full text-sm ${totalPrice > 0 ? 'bg-orange-50' : 'bg-slate-50'}`}>
              <p className="text-slate-500 text-xs font-medium">Total Price</p>
              <p className={`font-bold text-xl ${totalPrice > 0 ? 'text-orange-600' : 'text-slate-300'}`}>
                ${totalPrice.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="sm:col-span-3 flex gap-3 pt-1">
            <button type="submit" disabled={submitting || (selectedSpare?.quantity === 0)}
              className="btn-primary bg-orange-500 hover:bg-orange-600 active:bg-orange-700 disabled:opacity-50">
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Recording...
                </span>
              ) : 'Submit Stock Out'}
            </button>
            <button type="button" onClick={() => setForm({ spareId: '', stockOutQuantity: '', stockOutDate: new Date().toISOString().split('T')[0] })}
              className="btn-secondary">Reset</button>
          </div>
        </form>
      </div>

      {/* Records Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700">Recent Stock Out Records</h3>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-7 h-7 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">No stock-out records yet.</p>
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
                  <th className="table-th text-right">Qty</th>
                  <th className="table-th text-right">Unit Price</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th">By</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec, idx) => (
                  <tr key={rec._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="table-td text-slate-400 text-xs">{idx + 1}</td>
                    <td className="table-td text-slate-500 text-xs">
                      {new Date(rec.stockOutDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="table-td font-medium text-slate-800">{rec.spare?.name}</td>
                    <td className="table-td">
                      <span className="badge bg-slate-100 text-slate-600">{rec.spare?.category}</span>
                    </td>
                    <td className="table-td text-right">
                      <span className="badge bg-red-50 text-red-700 font-semibold">-{rec.stockOutQuantity}</span>
                    </td>
                    <td className="table-td text-right text-slate-600">${rec.stockOutUnitPrice.toFixed(2)}</td>
                    <td className="table-td text-right font-semibold text-slate-800">${rec.stockOutTotalPrice.toFixed(2)}</td>
                    <td className="table-td text-slate-500">{rec.recordedBy?.username || '—'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td colSpan={6} className="table-td text-slate-500 font-medium">Total Revenue</td>
                  <td className="table-td text-right font-bold text-slate-800">
                    ${records.reduce((sum, r) => sum + r.stockOutTotalPrice, 0).toFixed(2)}
                  </td>
                  <td />
                </tr>
              </tfoot>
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
