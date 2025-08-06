import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api'

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    // Interceptor add token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Interceptor para tratar respostas
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }
    )
  }

  get(url, config = {}) {
    return this.api.get(url, config)
  }

  post(url, data, config = {}) {
    return this.api.post(url, data, config)
  }

  put(url, data, config = {}) {
    return this.api.put(url, data, config)
  }

  patch(url, data, config = {}) {
    return this.api.patch(url, data, config)
  }

  delete(url, config = {}) {
    return this.api.delete(url, config)
  }

  setAuthToken(token) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
  }

  removeAuthToken() {
    delete this.api.defaults.headers.common['Authorization']
  }

  // Autenticação
  login(credentials) {
    return this.post('/auth/login', credentials)
  }

  register(userData) {
    return this.post('/auth/register', userData)
  }

  // Produtos
  getProducts(params = {}) {
    return this.get('/products', { params })
  }

  getProduct(id) {
    return this.get(`/products/${id}`)
  }

  createProduct(productData) {
    return this.post('/products', productData)
  }

  updateProduct(id, productData) {
    return this.put(`/products/${id}`, productData)
  }

  deleteProduct(id) {
    return this.delete(`/products/${id}`)
  }

  activateProduct(id) {
    return this.patch(`/products/${id}/activate`)
  }

  getActiveProducts(params = {}) {
    return this.get('/products/active', { params })
  }

  getProductsByResponsavel(responsavelId, params = {}) {
    return this.get(`/products/responsavel/${responsavelId}`, { params })
  }

  getProductTypes() {
    return this.get('/products/tipos')
  }

  getProductStats() {
    return this.get('/products/stats')
  }

  // Usuários (Admin)
  getUsers(params = {}) {
    return this.get('/admin/users', { params })
  }

  getUser(id) {
    return this.get(`/admin/users/${id}`)
  }

  createUser(userData) {
    return this.post('/admin/users', userData)
  }

  updateUser(id, userData) {
    return this.put(`/admin/users/${id}`, userData)
  }

  deleteUser(id) {
    return this.delete(`/admin/users/${id}`)
  }

  getUsersByRole(role) {
    return this.get(`/admin/users/role/${role}`)
  }

  getUserStats() {
    return this.get('/admin/stats')
  }

  // Perfil do usuário
  getProfile() {
    return this.get('/read/profile')
  }

  getActiveUsers() {
    return this.get('/read/users/active')
  }

  getUsersCount() {
    return this.get('/read/users/count')
  }

  getAppInfo() {
    return this.get('/read/info')
  }

  checkHealth() {
    return this.get('/read/health')
  }

  getDashboardStats() {
    return this.get('/read/dashboard')
  }
}

export default new ApiService()

