<template>
  <div class="dashboard">
    <div class="container-fluid py-4">
      
      <div class="row mb-4">
        <div class="col">
          <h1 class="h3 mb-0">
            <i class="bi bi-speedometer2 me-2"></i>
            Dashboard
          </h1>
          <p class="text-muted">
            Bem-vindo, {{ userName }}! 
            <span class="badge bg-primary ms-2">{{ userRole }}</span>
          </p>
        </div>
      </div>

      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Carregando...</span>
        </div>
        <p class="mt-3 text-muted">Carregando dados...</p>
      </div>

      <div v-else>
        
        <div class="row mb-4">
          <div class="col-md-3 mb-3">
            <div class="card bg-primary text-white">
              <div class="card-body">
                <div class="d-flex justify-content-between">
                  <div>
                    <h4 class="mb-0">{{ stats.totalProducts || 0 }}</h4>
                    <p class="mb-0">Total de Produtos</p>
                  </div>
                  <div class="align-self-center">
                    <i class="bi bi-box" style="font-size: 2rem;"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3 mb-3">
            <div class="card bg-success text-white">
              <div class="card-body">
                <div class="d-flex justify-content-between">
                  <div>
                    <h4 class="mb-0">{{ stats.activeProducts || 0 }}</h4>
                    <p class="mb-0">Produtos Ativos</p>
                  </div>
                  <div class="align-self-center">
                    <i class="bi bi-check-circle" style="font-size: 2rem;"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3 mb-3">
            <div class="card bg-warning text-white">
              <div class="card-body">
                <div class="d-flex justify-content-between">
                  <div>
                    <h4 class="mb-0">{{ stats.inactiveProducts || 0 }}</h4>
                    <p class="mb-0">Produtos Inativos</p>
                  </div>
                  <div class="align-self-center">
                    <i class="bi bi-x-circle" style="font-size: 2rem;"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-3 mb-3">
            <div class="card bg-info text-white">
              <div class="card-body">
                <div class="d-flex justify-content-between">
                  <div>
                    <h4 class="mb-0">{{  stats.qtdLastUpdateToday  || 0}}</h4>
                    <p class="mb-0">Modificados Hoje</p>
                  </div>
                  <div class="align-self-center">
                    <i class="bi bi-clock-history" style="font-size: 2rem;"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-6 mb-4">
            <div class="card">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="bi bi-pie-chart me-2"></i>
                  Tipos de Produtos
                </h5>
              </div>
              <div class="card-body">
                <div v-if="productTypes && productTypes.length > 0">
                  <div v-for="(type, index) in productTypes" :key="type" class="mb-2">
                    <div class="d-flex justify-content-between align-items-center">
                      <span>{{ type }}</span>
                      <span class="badge bg-primary">{{ getTypeCount(type) }}</span>
                    </div>
                    <div class="progress" style="height: 8px;">
                      <div 
                        class="progress-bar" 
                        :style="{ width: getTypePercentage(type) + '%' }"
                      ></div>
                    </div>
                  </div>
                </div>
                <div v-else class="text-center text-muted py-3">
                  <i class="bi bi-inbox" style="font-size: 2rem;"></i>
                  <p class="mt-2 mb-0">Nenhum tipo de produto encontrado</p>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-6 mb-4">
            <div class="card">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0">
                  <i class="bi bi-clock me-2"></i>
                  Produtos Recentes
                </h5>
                <router-link to="/products" class="btn btn-sm btn-outline-primary">
                  Ver Todos
                </router-link>
              </div>
              <div class="card-body">
                <div v-if="recentProducts.length > 0">
                  <div 
                    v-for="product in recentProducts.slice(0, 5)" 
                    :key="product.id"
                    class="d-flex justify-content-between align-items-center mb-3"
                  >
                    <div>
                      <h6 class="mb-1">{{ product.nome }}</h6>
                      <small class="text-muted">{{ product.tipo }}</small>
                    </div>
                    <div class="text-end">
                      <span 
                        class="badge"
                        :class="product.status === 'ATIVO' ? 'bg-success' : 'bg-secondary'"
                      >
                        {{ product.status }}
                      </span>
                    </div>
                  </div>
                </div>
                <div v-else class="text-center text-muted py-3">
                  <i class="bi bi-inbox" style="font-size: 2rem;"></i>
                  <p class="mt-2 mb-0">Nenhum produto encontrado</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'

export default {
  name: 'Dashboard',
  data() {
    return {
      loading: true,
      stats: {},
      recentProducts: [],
      productTypes: [],
      typeStats: {}
    }
  },
  computed: {
    userName() {
      return authStore.user?.username || 'Usuário'
    },
    userRole() {
      return authStore.user?.role || 'READ'
    },
    isAdmin() {
      return authStore.user?.role === 'ADMIN'
    }
  },
  methods: {
    async loadDashboardData() {
      this.loading = true
      try {
        // Carregar estatísticas de produtos
        const dashResponse = await apiService.getDashboardStats()
        let dash = dashResponse.data
        
        this.stats = dash.productStats

        this.productTypes = dash.productTypes;

        // Carregar produtos recentes
        this.recentProducts = dash.recentProducts || []

        // Calcular estatísticas por tipo
        this.calculateTypeStats()

      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error)
      } finally {
        this.loading = false
      }
    },

    calculateTypeStats() {
      this.typeStats = {}
      this.recentProducts.forEach(product => {
        if (product.tipo) {
          this.typeStats[product.tipo] = (this.typeStats[product.tipo] || 0) + 1
        }
      })
    },

    getTypeCount(type) {
      return this.typeStats[type] || 0
    },

    getTypePercentage(type) {
      const total = Object.values(this.typeStats).reduce((sum, count) => sum + count, 0)
      if (total === 0) return 0
      return Math.round((this.getTypeCount(type) / total) * 100)
    }
  },

  async mounted() {
    await this.loadDashboardData()
  }
}
</script>

<style scoped>
.dashboard {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}

.card {
  transition: transform 0.2s ease-in-out;
}

.card:hover {
  transform: translateY(-2px);
}

.progress {
  border-radius: 10px;
}

.progress-bar {
  border-radius: 10px;
}

.btn {
  transition: all 0.2s ease-in-out;
}

.btn:hover {
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .container-fluid {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>

