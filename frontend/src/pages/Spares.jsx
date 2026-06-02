import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import Toast from '../components/Toast'
import api from '../api/axios'

const EMPTY_FORM = { name: '', category: '', quantity: '', unitPrice: '' }

export default function Spares() {
  const [spares, setSpares] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const fetchSpares = async () => {
    try {
      const res = await api.get('/spares')
      setSpares(res.data.data)
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load spares.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSpares() }, [])

  const showToast = (message, type = 'success') => setToast({ message, type })

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.category || !form.unitPrice) {
      return showToast('Name, category, and unit price are required.', 'error')
    }
    setSubmitting(true)
    try {
      if (editId) {
        await api.put(`/spares/${editId}`, {
          name: form.name,
          category: form.category,
          unitPrice: Number(form.unitPrice),
        })
        showToast('Spare part updated successfully.')
      } else {
        await api.post('/spares', {
          name: form.name,
          category: form.category,
          quantity: Number(form.quantity) || 0,
          unitPrice: Number(form.unitPrice),
        })
        showToast('Spare part added successfully.')
      }
      setForm(EMPTY_FORM)
      setEditId(null)
      setShowForm(false)
      fetchSpares()
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (spare) => {
    setForm({ name: spare.name, category: spare.category, quantity: spare.quantity, unitPrice: spare.unitPrice })
    setEditId(spare._id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.delete(`/spares/${deleteId}`)
      showToast('Spare part deleted.')
      setDeleteId(null)
      fetchSpares()
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error')
    }
  }

  const filtered = spares.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 animate-fade-in">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-800 text-center mb-2">Delete Spare Part?</h3>
            <p className="text-slate-500 text-sm text-center mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 btn-secondary">Cancel</button>
              <button onClick={handleDelete} className="flex-1 btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Spare Parts</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your inventory of spare parts</p>
        </div>
        <button
          onClick={() => { setShowForm(v => !v); setEditId(null); setForm(EMPTY_FORM) }}
          className="btn-primary flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {showForm ? 'Cancel' : 'Add Spare Part'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card mb-6 animate-fade-in border-l-4 border-l-blue-500">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Edit Spare Part' : 'Add New Spare Part'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Part Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="e.g. Brake Pads" className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Category *</label>
              <input name="category" value={form.category} onChange={handleChange}
                placeholder="e.g. Engine Parts" className="input-field" />
            </div>
            {!editId && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Initial Quantity</label>
                <input type="number" name="quantity" value={form.quantity} onChange={handleChange}
                  placeholder="0" min="0" className="input-field" />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Unit Price ($) *</label>
              <input type="number" name="unitPrice" value={form.unitPrice} onChange={handleChange}
                placeholder="0.00" min="0" step="0.01" className="input-field" />
            </div>
            <div className={`flex gap-3 items-end ${!editId ? 'sm:col-span-2 lg:col-span-4' : 'sm:col-span-2 lg:col-span-1'}`}>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Saving...' : editId ? 'Update Part' : 'Add Part'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM) }}
                className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or category..."
            className="input-field pl-9" />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-7 h-7 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-sm">{search ? 'No results found.' : 'No spare parts added yet.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">#</th>
                  <th className="table-th">Part Name</th>
                  <th className="table-th">Category</th>
                  <th className="table-th text-right">Quantity</th>
                  <th className="table-th text-right">Unit Price</th>
                  <th className="table-th text-right">Total Value</th>
                  <th className="table-th text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((spare, idx) => (
                  <tr key={spare._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="table-td text-slate-400 text-xs">{idx + 1}</td>
                    <td className="table-td font-medium text-slate-800">{spare.name}</td>
                    <td className="table-td">
                      <span className="badge bg-blue-50 text-blue-700">{spare.category}</span>
                    </td>
                    <td className="table-td text-right">
                      <span className={`font-semibold ${spare.quantity === 0 ? 'text-red-500' : spare.quantity < 5 ? 'text-amber-500' : 'text-slate-700'}`}>
                        {spare.quantity}
                      </span>
                      {spare.quantity === 0 && <span className="ml-2 badge bg-red-50 text-red-600 text-xs">Out of Stock</span>}
                    </td>
                    <td className="table-td text-right text-slate-600">${spare.unitPrice.toFixed(2)}</td>
                    <td className="table-td text-right font-semibold text-slate-800">${spare.totalPrice.toFixed(2)}</td>
                    <td className="table-td text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleEdit(spare)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => setDeleteId(spare._id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
          Showing {filtered.length} of {spares.length} spare parts
        </div>
      </div>
    </Layout>
  )
}
