<template>
  <div class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-person me-2"></i>
            Detalhes do Usuário
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <div v-if="user" class="row g-4">
            
            <div class="col-md-4">
              <div class="card">
                <div class="card-body text-center">
                  <div class="mb-3">
                    <i class="bi bi-person-circle text-primary" style="font-size: 4rem;"></i>
                  </div>
                  <h5 class="mb-1">{{ user.username }}</h5>
                  <p class="text-muted mb-3">{{ user.email }}</p>
                  <span 
                    class="badge fs-6"
                    :class="user.role === 'ADMIN' ? 'bg-danger' : 'bg-primary'"
                  >
                    {{ user.role }}
                  </span>
                  <div class="mt-3">
                    <span 
                      class="badge"
                      :class="user.enabled ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ user.enabled ? 'Conta Ativa' : 'Conta Inativa' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-md-8">
              <div class="card mb-3">
                <div class="card-header">
                  <h6 class="mb-0">
                    <i class="bi bi-info-circle me-2"></i>
                    Informações Básicas
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label text-muted">ID</label>
                      <p class="mb-0 fw-bold">{{ user.id }}</p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Status</label>
                      <p class="mb-0">
                        <span 
                          class="badge"
                          :class="user.enabled ? 'bg-success' : 'bg-secondary'"
                        >
                          {{ user.enabled ? 'Ativo' : 'Inativo' }}
                        </span>
                      </p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Nome de Usuário</label>
                      <p class="mb-0">{{ user.username }}</p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Email</label>
                      <p class="mb-0">{{ user.email }}</p>
                    </div>
                    <div class="col-12">
                      <label class="form-label text-muted">Função</label>
                      <p class="mb-0">
                        <span 
                          class="badge"
                          :class="user.role === 'ADMIN' ? 'bg-danger' : 'bg-primary'"
                        >
                          {{ user.role }}
                        </span>
                        <small class="text-muted ms-2">
                          {{ getRoleDescription(user.role) }}
                        </small>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="card mb-3">
                <div class="card-header">
                  <h6 class="mb-0">
                    <i class="bi bi-shield-check me-2"></i>
                    Permissões
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-6">
                      <h6 class="text-success">
                        <i class="bi bi-check-circle me-2"></i>
                        Permitido
                      </h6>
                      <ul class="list-unstyled">
                        <li><i class="bi bi-dot"></i> Fazer login</li>
                        <li><i class="bi bi-dot"></i> Visualizar produtos</li>
                        <li><i class="bi bi-dot"></i> Acessar dashboard</li>
                        <li><i class="bi bi-dot"></i> Ver perfil</li>
                        <li v-if="user.role === 'ADMIN'"><i class="bi bi-dot"></i> Gerenciar produtos</li>
                        <li v-if="user.role === 'ADMIN'"><i class="bi bi-dot"></i> Gerenciar usuários</li>
                      </ul>
                    </div>
                    <div class="col-md-6" v-if="user.role !== 'ADMIN'">
                      <h6 class="text-danger">
                        <i class="bi bi-x-circle me-2"></i>
                        Restrito
                      </h6>
                      <ul class="list-unstyled">
                        <li><i class="bi bi-dot"></i> Criar produtos</li>
                        <li><i class="bi bi-dot"></i> Editar produtos</li>
                        <li><i class="bi bi-dot"></i> Excluir produtos</li>
                        <li><i class="bi bi-dot"></i> Gerenciar usuários</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div class="card" v-if="userStats">
                <div class="card-header">
                  <h6 class="mb-0">
                    <i class="bi bi-graph-up me-2"></i>
                    Estatísticas
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row text-center">
                    <div class="col-4">
                      <h4 class="text-primary mb-0">{{ userStats.totalProducts || 0 }}</h4>
                      <small class="text-muted">Produtos Criados</small>
                    </div>
                    <div class="col-4">
                      <h4 class="text-success mb-0">{{ userStats.activeProducts || 0 }}</h4>
                      <small class="text-muted">Produtos Ativos</small>
                    </div>
                    <div class="col-4">
                      <h4 class="text-info mb-0">{{ userStats.lastLoginDays || 'N/A' }}</h4>
                      <small class="text-muted">Dias desde último login</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-4">
            <i class="bi bi-exclamation-triangle text-warning" style="font-size: 3rem;"></i>
            <h5 class="mt-3">Usuário não encontrado</h5>
            <p class="text-muted">Não foi possível carregar os dados do usuário.</p>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">
            Fechar
          </button>
        </div>
      </div>
    </div>
  </div>
  <div class="modal-backdrop fade show"></div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'

export default {
  name: 'UserViewModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    user: {
      type: Object,
      default: null
    }
  },
  emits: ['close', 'edit'],
  data() {
    return {
      userStats: null
    }
  },
  computed: {
    currentUserId() {
      return authStore.user?.id
    }
  },
  methods: {
    getRoleDescription(role) {
      const descriptions = {
        'ADMIN': 'Administrador com acesso total ao sistema',
        'READ': 'Usuário com permissões apenas de leitura'
      }
      return descriptions[role] || ''
    },

    editUser() {
      this.$emit('edit', this.user)
      this.$emit('close')
    },

    async loadUserStats() {
      if (!this.user) return
      
      try {
        const productsResponse = await apiService.getProductsByResponsavel(this.user.id)
        const products = productsResponse.data.content || []
        
        this.userStats = {
          totalProducts: products.length,
          activeProducts: products.filter(p => p.status === 'ATIVO').length,
          lastLoginDays: 'N/A'
        }
      } catch (error) {
        console.error('Erro ao carregar estatísticas do usuário:', error)
        this.userStats = {
          totalProducts: 0,
          activeProducts: 0,
          lastLoginDays: 'N/A'
        }
      }
    }
  },

  async mounted() {
    if (this.user) {
      await this.loadUserStats()
    }
  },

  watch: {
    user: {
      async handler(newUser) {
        if (newUser) {
          await this.loadUserStats()
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped>
.modal {
  z-index: 1055;
}

.modal-backdrop {
  z-index: 1050;
}

.card {
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-header {
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
}

.form-label {
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.badge {
  font-size: 0.875rem;
}

.list-unstyled li {
  padding: 0.125rem 0;
}

@media (max-width: 768px) {
  .modal-dialog {
    margin: 0.5rem;
  }
}
</style>

