import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('sims_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('sims_token')
    if (token) {
      api.get('/auth/me')
        .then(res => {
          setUser(res.data.user)
          localStorage.setItem('sims_user', JSON.stringify(res.data.user))
        })
        .catch(() => {
          localStorage.removeItem('sims_token')
          localStorage.removeItem('sims_user')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password })
    const { token, user } = res.data
    localStorage.setItem('sims_token', token)
    localStorage.setItem('sims_user', JSON.stringify(user))
    setUser(user)
    return user
  }

  const register = async (username, password, role) => {
    const res = await api.post('/auth/register', { username, password, role })
    const { token, user } = res.data
    localStorage.setItem('sims_token', token)
    localStorage.setItem('sims_user', JSON.stringify(user))
    setUser(user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('sims_token')
    localStorage.removeItem('sims_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
