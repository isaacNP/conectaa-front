import { reactive } from 'vue'
import apiService from '../services/api'

export const authStore = reactive({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,

  async login(credentials) {
    this.loading = true
    this.error = null
    
    try {
      const response = await apiService.post('/auth/login', credentials)
      const { token, user } = response.data
      
      this.token = token
      this.user = user
      this.isAuthenticated = true
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      apiService.setAuthToken(token)
      
      return response.data
    } catch (error) {
      this.error = error.response?.data?.error || 'Erro ao fazer login'
      throw error
    } finally {
      this.loading = false
    }
  },

  async register(userData) {
    this.loading = true
    this.error = null
    
    try {
      const response = await apiService.post('/auth/register', userData)
      return response.data
    } catch (error) {
      this.error = error.response?.data?.error || 'Erro ao fazer registro'
      throw error
    } finally {
      this.loading = false
    }
  },

  async logout() {
    this.user = null
    this.token = null
    this.isAuthenticated = false
    this.error = null
    
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    apiService.removeAuthToken()
  },

  checkAuth() {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        this.token = token
        this.user = user
        this.isAuthenticated = true
        
        apiService.setAuthToken(token)
      } catch (error) {
        console.error('Erro ao recuperar dados de autenticação:', error)
        this.logout()
      }
    }
  },

  isAdmin() {
    return this.user?.role === 'ADMIN'
  },

  isRead() {
    return this.user?.role === 'READ'
  },

  clearError() {
    this.error = null
  }
})

