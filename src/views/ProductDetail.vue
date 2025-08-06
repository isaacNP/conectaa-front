<template>
  <div class="product-detail">
    <div class="container-fluid py-4">
      
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Carregando...</span>
        </div>
        <p class="mt-3 text-muted">Carregando produto...</p>
      </div>

      <div v-else-if="error" class="text-center py-5">
        <i class="bi bi-exclamation-triangle text-danger" style="font-size: 3rem;"></i>
        <h3 class="mt-3">Produto não encontrado</h3>
        <p class="text-muted">{{ error }}</p>
        <router-link to="/products" class="btn btn-primary">
          <i class="bi bi-arrow-left me-2"></i>
          Voltar para Produtos
        </router-link>
      </div>

      <div v-else-if="product">
        <div class="row mb-4">
          <div class="col-md-8">
            <nav aria-label="breadcrumb">
              <ol class="breadcrumb">
                <li class="breadcrumb-item">
                  <router-link to="/dashboard">Dashboard</router-link>
                </li>
                <li class="breadcrumb-item">
                  <router-link to="/products">Produtos</router-link>
                </li>
                <li class="breadcrumb-item active">{{ product.nome }}</li>
              </ol>
            </nav>
            <h1 class="h3 mb-0">{{ product.nome }}</h1>
            <p class="text-muted">
              ID: {{ product.id }} • 
              <span 
                class="badge"
                :class="product.status === 'ATIVO' ? 'bg-success' : 'bg-secondary'"
              >
                {{ product.status }}
              </span>
            </p>
          </div>
          <div class="col-md-4 text-md-end">
            <div class="btn-group" v-if="isAdmin">
              <button class="btn btn-outline-warning" @click="editProduct">
                <i class="bi bi-pencil me-2"></i>
                Editar
              </button>
              <button 
                v-if="product.status === 'INATIVO'"
                class="btn btn-outline-success"
                @click="activateProduct"
              >
                <i class="bi bi-check-circle me-2"></i>
                Ativar
              </button>
              <button 
                v-else
                class="btn btn-outline-secondary"
                @click="deactivateProduct"
              >
                <i class="bi bi-x-circle me-2"></i>
                Desativar
              </button>
            </div>
          </div>
        </div>

        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="bi bi-info-circle me-2"></i>
                  Informações do Produto
                </h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label text-muted">Nome</label>
                    <p class="mb-0 fw-bold">{{ product.nome }}</p>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted">Tipo</label>
                    <p class="mb-0">
                      <span class="badge bg-info">{{ product.tipo }}</span>
                    </p>
                  </div>
                  <div class="col-12" v-if="product.descricao">
                    <label class="form-label text-muted">Descrição</label>
                    <p class="mb-0">{{ product.descricao }}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="bi bi-clock-history me-2"></i>
                  Histórico
                </h5>
              </div>
              <div class="card-body">
                <div class="timeline">
                  <div class="timeline-item">
                    <div class="timeline-marker bg-success"></div>
                    <div class="timeline-content">
                      <h6 class="mb-1">Produto criado</h6>
                      <p class="text-muted mb-0">
                        {{ formatDate(product.dataCriacao) }}
                      </p>
                    </div>
                  </div>
                  <div class="timeline-item" v-if="product.dataModificacao !== product.dataCriacao">
                    <div class="timeline-marker bg-primary"></div>
                    <div class="timeline-content">
                      <h6 class="mb-1">Última modificação</h6>
                      <p class="text-muted mb-0">
                        {{ formatDate(product.dataModificacao) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="bi bi-person me-2"></i>
                  Responsável
                </h5>
              </div>
              <div class="card-body text-center">
                <div class="mb-3">
                  <i class="bi bi-person-circle text-primary" style="font-size: 3rem;"></i>
                </div>
                <h6 class="mb-1">{{ product.responsavel?.username || 'Não informado' }}</h6>
                <p class="text-muted mb-0" v-if="product.responsavel?.role">
                  <span class="badge bg-primary">{{ product.responsavel.role }}</span>
                </p>
              </div>
            </div>

            <div class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="bi bi-flag me-2"></i>
                  Status
                </h5>
              </div>
              <div class="card-body text-center">
                <div class="mb-3">
                  <i 
                    class="bi"
                    :class="product.status === 'ATIVO' ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-secondary'"
                    style="font-size: 3rem;"
                  ></i>
                </div>
                <h6 class="mb-0">{{ product.status }}</h6>
                <p class="text-muted mb-0">
                  {{ product.status === 'ATIVO' ? 'Produto ativo no sistema' : 'Produto inativo' }}
                </p>
              </div>
            </div>

            
          </div>
        </div>
      </div>
    </div>

    <ProductModal
      v-if="showEditModal"
      :show="showEditModal"
      :product="product"
      :is-edit="true"
      @close="showEditModal = false"
      @saved="onProductSaved"
    />

    <ConfirmModal
      v-if="showDeleteModal"
      :show="showDeleteModal"
      title="Confirmar Exclusão"
      :message="`Tem certeza que deseja excluir o produto '${product?.nome}'?`"
      @confirm="deleteProduct"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'
import ProductModal from '../components/ProductModal.vue'
import ConfirmModal from '../components/ConfirmModal.vue'

export default {
  name: 'ProductDetail',
  components: {
    ProductModal,
    ConfirmModal
  },
  data() {
    return {
      loading: true,
      error: null,
      product: null,
      showEditModal: false,
      showDeleteModal: false
    }
  },
  computed: {
    isAdmin() {
      return authStore.user?.role === 'ADMIN'
    }
  },
  methods: {
    async loadProduct() {
      this.loading = true
      this.error = null
      
      try {
        const response = await apiService.getProduct(this.$route.params.id)
        this.product = response.data
      } catch (error) {
        this.error = error.response?.data?.error || 'Produto não encontrado'
        console.error('Erro ao carregar produto:', error)
      } finally {
        this.loading = false
      }
    },

    editProduct() {
      this.showEditModal = true
    },

    async activateProduct() {
      try {
        await apiService.activateProduct(this.product.id)
        await this.loadProduct()
      } catch (error) {
        console.error('Erro ao ativar produto:', error)
      }
    },

    async deactivateProduct() {
      try {
        await apiService.deleteProduct(this.product.id)
        await this.loadProduct()
      } catch (error) {
        console.error('Erro ao desativar produto:', error)
      }
    },

    confirmDelete() {
      this.showDeleteModal = true
    },

    async deleteProduct() {
      try {
        await apiService.deleteProduct(this.product.id)
        this.showDeleteModal = false
        this.$router.push('/products')
      } catch (error) {
        console.error('Erro ao excluir produto:', error)
      }
    },

    async onProductSaved() {
      this.showEditModal = false
      await this.loadProduct()
    },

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
    }
  },

  async mounted() {
    await this.loadProduct()
  },

  watch: {
    '$route.params.id': {
      handler() {
        this.loadProduct()
      },
      immediate: true
    }
  }
}
</script>

<style scoped>
.product-detail {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}

.timeline {
  position: relative;
  padding-left: 2rem;
}

.timeline-item {
  position: relative;
  margin-bottom: 1.5rem;
}

.timeline-item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: -1.5rem;
  top: 1.5rem;
  width: 2px;
  height: calc(100% + 0.5rem);
  background-color: #dee2e6;
}

.timeline-marker {
  position: absolute;
  left: -1.75rem;
  top: 0.25rem;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.timeline-content {
  padding-left: 0.5rem;
}

.breadcrumb {
  background: none;
  padding: 0;
  margin-bottom: 1rem;
}

.breadcrumb-item + .breadcrumb-item::before {
  content: ">";
}

@media (max-width: 768px) {
  .btn-group {
    width: 100%;
  }
  
  .btn-group .btn {
    flex: 1;
  }
}
</style>

