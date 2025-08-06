<template>
  <div class="profile">
    <div class="container-fluid py-4">
      
      <div class="row mb-4">
        <div class="col">
          <h1 class="h3 mb-0">
            <i class="bi bi-person me-2"></i>
            Meu Perfil
          </h1>
          <p class="text-muted">Visualize e gerencie suas informações pessoais</p>
        </div>
      </div>

      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Carregando...</span>
        </div>
        <p class="mt-3 text-muted">Carregando perfil...</p>
      </div>

      <div v-else class="row g-4">
        <div class="col-lg-4">
          <div class="card">
            <div class="card-body text-center">
              <div class="mb-4">
                <i class="bi bi-person-circle text-primary" style="font-size: 5rem;"></i>
              </div>
              <h4 class="mb-1">{{ profile.username }}</h4>
              <p class="text-muted mb-3">{{ profile.email }}</p>
              <span 
                class="badge fs-6"
                :class="profile.role === 'ADMIN' ? 'bg-danger' : 'bg-primary'"
              >
                {{ profile.role }}
              </span>
              <div class="mt-4">
                <p class="text-muted mb-1">Status da Conta</p>
                <span 
                  class="badge"
                  :class="profile.enabled ? 'bg-success' : 'bg-secondary'"
                >
                  {{ profile.enabled ? 'Ativa' : 'Inativa' }}
                </span>
              </div>
            </div>
          </div>

          <div class="card mt-4" v-if="isAdmin">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="bi bi-graph-up me-2"></i>
                Estatísticas Rápidas
              </h5>
            </div>
            <div class="card-body">
              <div class="row text-center">
                <div class="col-6">
                  <h4 class="text-primary mb-0">{{ stats.myProducts || 0 }}</h4>
                  <small class="text-muted">Meus Produtos</small>
                </div>
                <div class="col-6">
                  <h4 class="text-success mb-0">{{ stats.totalUsers || 0 }}</h4>
                  <small class="text-muted">Total Usuários</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="bi bi-info-circle me-2"></i>
                Informações da Conta
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label text-muted">Nome de Usuário</label>
                  <p class="mb-0 fw-bold">{{ profile.username }}</p>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-muted">Email</label>
                  <p class="mb-0">{{ profile.email }}</p>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-muted">Função</label>
                  <p class="mb-0">
                    <span 
                      class="badge"
                      :class="profile.role === 'ADMIN' ? 'bg-danger' : 'bg-primary'"
                    >
                      {{ profile.role }}
                    </span>
                    <small class="text-muted ms-2">
                      {{ profile.role === 'ADMIN' ? 'Administrador do sistema' : 'Usuário de leitura' }}
                    </small>
                  </p>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-muted">Status</label>
                  <p class="mb-0">
                    <span 
                      class="badge"
                      :class="profile.enabled ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ profile.enabled ? 'Conta Ativa' : 'Conta Inativa' }}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="bi bi-shield-check me-2"></i>
                Permissões
              </h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <h6 class="text-success">
                    <i class="bi bi-check-circle me-2"></i>
                    Permitido
                  </h6>
                  <ul class="list-unstyled">
                    <li><i class="bi bi-dot"></i> Visualizar produtos</li>
                    <li><i class="bi bi-dot"></i> Acessar dashboard</li>
                    <li><i class="bi bi-dot"></i> Ver perfil</li>
                    <li v-if="isAdmin"><i class="bi bi-dot"></i> Gerenciar produtos</li>
                    <li v-if="isAdmin"><i class="bi bi-dot"></i> Gerenciar usuários</li>
                    <li v-if="isAdmin"><i class="bi bi-dot"></i> Acessar relatórios</li>
                  </ul>
                </div>
                <div class="col-md-6" v-if="!isAdmin">
                  <h6 class="text-danger">
                    <i class="bi bi-x-circle me-2"></i>
                    Restrito
                  </h6>
                  <ul class="list-unstyled">
                    <li><i class="bi bi-dot"></i> Criar produtos</li>
                    <li><i class="bi bi-dot"></i> Editar produtos</li>
                    <li><i class="bi bi-dot"></i> Excluir produtos</li>
                    <li><i class="bi bi-dot"></i> Gerenciar usuários</li>
                    <li><i class="bi bi-dot"></i> Acessar configurações</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div class="card" v-if="isAdmin && myProducts.length > 0">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="bi bi-clock-history me-2"></i>
                Meus Produtos Recentes
              </h5>
              <router-link to="/products" class="btn btn-sm btn-outline-primary">
                Ver Todos
              </router-link>
            </div>
            <div class="card-body">
              <div class="list-group list-group-flush">
                <div 
                  v-for="product in myProducts.slice(0, 5)" 
                  :key="product.id"
                  class="list-group-item d-flex justify-content-between align-items-center px-0"
                >
                  <div>
                    <h6 class="mb-1">{{ product.nome }}</h6>
                    <small class="text-muted">{{ product.tipo }}</small>
                  </div>
                  <div>
                    <span 
                      class="badge"
                      :class="product.status === 'ATIVO' ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ product.status }}
                    </span>
                  </div>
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
  name: 'Profile',
  data() {
    return {
      loading: true,
      profile: {},
      stats: {},
      myProducts: []
    }
  },
  computed: {
    isAdmin() {
      return authStore.user?.role === 'ADMIN'
    }
  },
  methods: {
    async loadProfile() {
      this.loading = true
      try {
        
        const profileResponse = await apiService.getProfile()
        this.profile = profileResponse.data

        if (this.isAdmin) {
          await this.loadAdminData()
        }

      } catch (error) {
        console.error('Erro ao carregar perfil:', error)
        this.profile = authStore.user || {}
      } finally {
        this.loading = false
      }
    },

    async loadAdminData() {
      try {
        const userStatsResponse = await apiService.getUserStats()
        this.stats.totalUsers = userStatsResponse.data.totalUsers

        const myProductsResponse = await apiService.getProductsByResponsavel(
          authStore.user.id, 
          { page: 0, size: 10, sortBy: 'dataModificacao', sortDir: 'desc' }
        )
        this.myProducts = myProductsResponse.data.content || []
        this.stats.myProducts = this.myProducts.length

      } catch (error) {
        console.error('Erro ao carregar dados administrativos:', error)
      }
    }
  },

  async mounted() {
    await this.loadProfile()
  }
}
</script>

<style scoped>
.profile {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}

.card {
  border: none;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.list-group-item {
  border: none;
  border-bottom: 1px solid #dee2e6;
}

.list-group-item:last-child {
  border-bottom: none;
}

.badge {
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .container-fluid {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>

