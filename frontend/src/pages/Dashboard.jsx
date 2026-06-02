import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts'
import Layout from '../components/Layout'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ totalSpares: 0, totalValue: 0, stockInMonth: 0, stockOutMonth: 0 })
  const [recentStockIn, setRecentStockIn] = useState([])
  const [recentStockOut, setRecentStockOut] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sparesRes, stockInRes, stockOutRes] = await Promise.all([
          api.get('/spares'),
          api.get('/stock-in'),
          api.get('/stock-out'),
        ])

        const spares = sparesRes.data.data
        const stockIns = stockInRes.data.data
        const stockOuts = stockOutRes.data.data

        // Stats
        const totalValue = spares.reduce((sum, s) => sum + (s.totalPrice || 0), 0)
        const now = new Date()
        const thisMonth = (d) => {
          const date = new Date(d)
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        }
        const stockInMonth = stockIns.filter(s => thisMonth(s.stockInDate))
          .reduce((sum, s) => sum + s.stockInQuantity, 0)
        const stockOutMonth = stockOuts.filter(s => thisMonth(s.stockOutDate))
          .reduce((sum, s) => sum + s.stockOutQuantity, 0)

        setStats({ totalSpares: spares.length, totalValue, stockInMonth, stockOutMonth })

        // Recent records
        setRecentStockIn(stockIns.slice(0, 5))
        setRecentStockOut(stockOuts.slice(0, 5))

        // Category breakdown for pie chart
        const catMap = {}
        spares.forEach(s => {
          catMap[s.category] = (catMap[s.category] || 0) + s.quantity
        })
        setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value })))

      } catch (err) {
        console.error('Dashboard error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statCards = [
    {
      label: 'Total Spare Parts',
      value: stats.totalSpares,
      suffix: 'items',
      color: 'bg-blue-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        </svg>
      ),
    },
    {
      label: 'Total Stock Value',
      value: `$${stats.totalValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      suffix: '',
      color: 'bg-emerald-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Stock In This Month',
      value: stats.stockInMonth,
      suffix: 'units',
      color: 'bg-violet-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M7 16V4m0 0L3 8m4-4l4 4" />
        </svg>
      ),
    },
    {
      label: 'Stock Out This Month',
      value: stats.stockOutMonth,
      suffix: 'units',
      color: 'bg-orange-500',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M17 8v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      ),
    },
  ]

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, <span className="font-semibold text-blue-600">{user?.username}</span> — here's your inventory overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {statCards.map((card) => (
          <div key={card.label} className="card hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center shadow-sm flex-shrink-0`}>
                {card.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide truncate">{card.label}</p>
                <p className="text-xl font-bold text-slate-800 mt-0.5 truncate">{card.value}</p>
                {card.suffix && <p className="text-xs text-slate-400">{card.suffix}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Recent Stock In */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Recent Stock In</h3>
            <Link to="/stock-in" className="text-xs text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
          </div>
          {recentStockIn.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No stock-in records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="table-th pl-0">Date</th>
                    <th className="table-th">Part Name</th>
                    <th className="table-th text-right pr-0">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {recentStockIn.map((rec) => (
                    <tr key={rec._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="table-td pl-0 text-slate-500 text-xs">
                        {new Date(rec.stockInDate).toLocaleDateString()}
                      </td>
                      <td className="table-td font-medium text-slate-700">{rec.spare?.name}</td>
                      <td className="table-td text-right pr-0">
                        <span className="badge bg-emerald-50 text-emerald-700">+{rec.stockInQuantity}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Stock Out */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Recent Stock Out</h3>
            <Link to="/stock-out" className="text-xs text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
          </div>
          {recentStockOut.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No stock-out records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="table-th pl-0">Date</th>
                    <th className="table-th">Part Name</th>
                    <th className="table-th text-right pr-0">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {recentStockOut.map((rec) => (
                    <tr key={rec._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="table-td pl-0 text-slate-500 text-xs">
                        {new Date(rec.stockOutDate).toLocaleDateString()}
                      </td>
                      <td className="table-td font-medium text-slate-700">{rec.spare?.name}</td>
                      <td className="table-td text-right pr-0">
                        <span className="badge bg-red-50 text-red-700">-{rec.stockOutQuantity}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Stock Level by Category Bar Chart */}
        <div className="card">
          <h3 className="font-semibold text-slate-700 mb-4">Stock by Category</h3>
          {categoryData.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="value" name="Units" radius={[4, 4, 0, 0]}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Stock Distribution Pie Chart */}
        <div className="card">
          <h3 className="font-semibold text-slate-700 mb-4">Stock Distribution</h3>
          {categoryData.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value" nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </Layout>
  )
}
