<template>
  <div class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-eye me-2"></i>
            Detalhes do Produto
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <div v-if="product" class="row g-4">
            
            <div class="col-12">
              <div class="card">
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
                      <p class="mb-0 fw-bold">{{ product.id }}</p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Status</label>
                      <p class="mb-0">
                        <span 
                          class="badge fs-6"
                          :class="product.status === 'ATIVO' ? 'bg-success' : 'bg-secondary'"
                        >
                          {{ product.status }}
                        </span>
                      </p>
                    </div>
                    <div class="col-12">
                      <label class="form-label text-muted">Nome</label>
                      <p class="mb-0 fw-bold fs-5">{{ product.nome }}</p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Tipo</label>
                      <p class="mb-0">
                        <span class="badge bg-info fs-6">{{ product.tipo }}</span>
                      </p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Responsável</label>
                      <p class="mb-0">
                        <i class="bi bi-person me-1"></i>
                        {{ product.responsavel?.username || 'Não informado' }}
                        <span v-if="product.responsavel?.role" class="badge bg-primary ms-2">
                          {{ product.responsavel.role }}
                        </span>
                      </p>
                    </div>
                    <div class="col-12" v-if="product.descricao">
                      <label class="form-label text-muted">Descrição</label>
                      <p class="mb-0">{{ product.descricao }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-12">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">
                    <i class="bi bi-calendar me-2"></i>
                    Histórico
                  </h6>
                </div>
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label text-muted">Data de Criação</label>
                      <p class="mb-0">
                        <i class="bi bi-calendar-plus me-1"></i>
                        {{ formatDate(product.dataCriacao) }}
                      </p>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label text-muted">Última Modificação</label>
                      <p class="mb-0">
                        <i class="bi bi-calendar-check me-1"></i>
                        {{ formatDate(product.dataModificacao) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-4">
            <i class="bi bi-exclamation-triangle text-warning" style="font-size: 3rem;"></i>
            <h5 class="mt-3">Produto não encontrado</h5>
            <p class="text-muted">Não foi possível carregar os dados do produto.</p>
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
  name: 'ProductViewModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    product: {
      type: Object,
      default: null
    }
  },
  emits: ['close', 'edit', 'delete', 'activate'],
  computed: {
    isAdmin() {
      return authStore.user?.role === 'ADMIN'
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return 'Não informado'
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },

    editProduct() {
      this.$emit('edit', this.product)
      this.$emit('close')
    },

    async activateProduct() {
      try {
        await apiService.activateProduct(this.product.id)
        this.$emit('activate')
        this.$emit('close')
      } catch (error) {
        console.error('Erro ao ativar produto:', error)
      }
    },

    async deactivateProduct() {
      try {
        await apiService.deleteProduct(this.product.id)
        this.$emit('activate')
        this.$emit('close')
      } catch (error) {
        console.error('Erro ao desativar produto:', error)
      }
    },

    deleteProduct() {
      this.$emit('delete', this.product)
      this.$emit('close')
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

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .d-flex.gap-2 {
    flex-direction: column;
  }
  
  .btn-sm {
    width: 100%;
  }
}
</style>

