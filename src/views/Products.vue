<template>
  <div class="products">
    <div class="container-fluid py-4">
      
      <div class="row mb-4">
        <div class="col-md-6">
          <h1 class="h3 mb-0">
            <i class="bi bi-box me-2"></i>
            Produtos
          </h1>
          <p class="text-muted">Gerencie os produtos do sistema</p>
        </div>
        <div class="col-md-6 text-md-end">
          <button 
            v-if="isAdmin"
            class="btn btn-primary"
            @click="showCreateModal = true"
          >
            <i class="bi bi-plus-circle me-2"></i>
            Novo Produto
          </button>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label">Buscar por nome</label>
              <input
                type="text"
                class="form-control"
                v-model="filters.nome"
                placeholder="Digite o nome do produto"
                @input="debouncedSearch"
              >
            </div>
            <div class="col-md-3">
              <label class="form-label">Tipo</label>
              <select class="form-select" v-model="filters.tipo" @change="loadProducts">
                <option value="">Todos os tipos</option>
                <option v-for="tipo in availableTypes" :key="tipo" :value="tipo">
                  {{ tipo }}
                </option>
              </select>
            </div>
            <div v-if="isAdmin" class="col-md-3">
              <label class="form-label">Status</label>
              <select class="form-select" v-model="filters.status" @change="loadProducts">
                <option value="">Todos os status</option>
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label">Itens por página</label>
              <select class="form-select" v-model="pagination.size" @change="loadProducts">
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div v-if="loading" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Carregando...</span>
            </div>
          </div>

          <div v-else-if="products.length === 0" class="text-center py-5">
            <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
            <h5 class="mt-3 text-muted">Nenhum produto encontrado</h5>
            <p class="text-muted">Tente ajustar os filtros ou criar um novo produto</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th @click="sort('id')" class="cursor-pointer">
                    ID
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('nome')" class="cursor-pointer">
                    Nome
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th>Descrição</th>
                  <th @click="sort('tipo')" class="cursor-pointer">
                    Tipo
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th>Responsável</th>
                  <th v-if="isAdmin" @click="sort('status')" class="cursor-pointer">
                    Status
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('dataModificacao')" class="cursor-pointer">
                    Última Modificação
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th width="120">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in products" :key="product.id">
                  <td>{{ product.id }}</td>
                  <td>
                    <strong>{{ product.nome }}</strong>
                  </td>
                  <td>
                    <span class="text-truncate-2" :title="product.descricao">
                      {{ product.descricao || '-' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge bg-info">{{ product.tipo }}</span>
                  </td>
                  <td>{{ product.responsavel?.username || '-' }}</td>
                  <td v-if="isAdmin">
                    <span 
                      class="badge"
                      :class="product.status === 'ATIVO' ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ product.status }}
                    </span>
                  </td>
                  <td>{{ formatDate(product.dataModificacao) }}</td>
                  <td>
                    <div class="btn-group btn-group-sm">
                      <button 
                        class="btn btn-outline-primary"
                        @click="viewProduct(product)"
                        title="Visualizar"
                      >
                        <i class="bi bi-eye"></i>
                      </button>
                      <button 
                        v-if="isAdmin"
                        class="btn btn-outline-warning"
                        @click="editProduct(product)"
                        title="Editar"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button 
                        v-if="isAdmin"
                        class="btn btn-outline-danger"
                        @click="confirmDelete(product)"
                        title="Excluir"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <nav v-if="totalPages > 1" class="mt-4">
            <ul class="pagination justify-content-center">
              <li class="page-item" :class="{ disabled: pagination.page === 0 }">
                <button class="page-link" @click="changePage(pagination.page - 1)">
                  Anterior
                </button>
              </li>
              <li 
                v-for="page in visiblePages" 
                :key="page"
                class="page-item"
                :class="{ active: page === pagination.page }"
              >
                <button class="page-link" @click="changePage(page)">
                  {{ page + 1 }}
                </button>
              </li>
              <li class="page-item" :class="{ disabled: pagination.page >= totalPages - 1 }">
                <button class="page-link" @click="changePage(pagination.page + 1)">
                  Próximo
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>

    <ProductModal
      v-if="showCreateModal || showEditModal"
      :show="showCreateModal || showEditModal"
      :product="selectedProduct"
      :is-edit="showEditModal"
      @close="closeModal"
      @saved="onProductSaved"
    />

    <ProductViewModal
      v-if="showViewModal"
      :show="showViewModal"
      :product="selectedProduct"
      @close="showViewModal = false"
    />

    <ConfirmModal
      v-if="showDeleteModal"
      :show="showDeleteModal"
      title="Confirmar Exclusão"
      :message="`Tem certeza que deseja excluir o produto '${selectedProduct?.nome}'?`"
      @confirm="deleteProduct"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'
import ProductModal from '../components/ProductModal.vue'
import ProductViewModal from '../components/ProductViewModal.vue'
import ConfirmModal from '../components/ConfirmModal.vue'

export default {
  name: 'Products',
  components: {
    ProductModal,
    ProductViewModal,
    ConfirmModal
  },
  data() {
    return {
      loading: false,
      products: [],
      availableTypes: [],
      filters: {
        nome: '',
        tipo: '',
        status: ''
      },
      pagination: {
        page: 0,
        size: 10,
        sortBy: 'id',
        sortDir: 'asc'
      },
      totalElements: 0,
      totalPages: 0,
      selectedProduct: null,
      showCreateModal: false,
      showEditModal: false,
      showViewModal: false,
      showDeleteModal: false,
      searchTimeout: null
    }
  },
  computed: {
    isAdmin() {
      return authStore.user?.role === 'ADMIN'
    },
    visiblePages() {
      const pages = []
      const start = Math.max(0, this.pagination.page - 2)
      const end = Math.min(this.totalPages - 1, this.pagination.page + 2)
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    }
  },
  methods: {
    async loadProducts() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          size: this.pagination.size,
          sortBy: this.pagination.sortBy,
          sortDir: this.pagination.sortDir
        }

        if (this.filters.nome) params.nome = this.filters.nome
        if (this.filters.tipo) params.tipo = this.filters.tipo
        if (this.filters.status) params.status = this.filters.status

        if(authStore.user?.role === 'READ') {
          params.status = 'ATIVO'
        }

        const response = await apiService.getProducts(params)
        const data = response.data

        this.products = data.content || []
        this.totalElements = data.totalElements || 0
        this.totalPages = data.totalPages || 0

      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
      } finally {
        this.loading = false
      }
    },

    async loadAvailableTypes() {
      try {
        const response = await apiService.getProductTypes()
        this.availableTypes = response.data || []
      } catch (error) {
        console.error('Erro ao carregar tipos:', error)
      }
    },

    debouncedSearch() {
      clearTimeout(this.searchTimeout)
      this.searchTimeout = setTimeout(() => {
        this.pagination.page = 0
        this.loadProducts()
      }, 500)
    },

    sort(field) {
      if (this.pagination.sortBy === field) {
        this.pagination.sortDir = this.pagination.sortDir === 'asc' ? 'desc' : 'asc'
      } else {
        this.pagination.sortBy = field
        this.pagination.sortDir = 'asc'
      }
      this.loadProducts()
    },

    changePage(page) {
      if (page >= 0 && page < this.totalPages) {
        this.pagination.page = page
        this.loadProducts()
      }
    },

    viewProduct(product) {
      this.selectedProduct = product
      this.showViewModal = true
    },

    editProduct(product) {
      this.selectedProduct = { ...product }
      this.showEditModal = true
    },

    confirmDelete(product) {
      this.selectedProduct = product
      this.showDeleteModal = true
    },

    async deleteProduct() {
      try {
        await apiService.deleteProduct(this.selectedProduct.id)
        this.showDeleteModal = false
        this.selectedProduct = null
        await this.loadProducts()
      } catch (error) {
        console.error('Erro ao excluir produto:', error)
      }
    },

    closeModal() {
      this.showCreateModal = false
      this.showEditModal = false
      this.selectedProduct = null
    },

    async onProductSaved() {
      this.closeModal()
      await this.loadProducts()
      await this.loadAvailableTypes()
    },

    formatDate(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    }
  },

  async mounted() {
    await Promise.all([
      this.loadProducts(),
      this.loadAvailableTypes()
    ])
  }
}
</script>

<style scoped>
.products {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}

.cursor-pointer {
  cursor: pointer;
}

.cursor-pointer:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 200px;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}

@media (max-width: 768px) {
  .table-responsive {
    font-size: 0.875rem;
  }
  
  .btn-group-sm .btn {
    padding: 0.125rem 0.25rem;
  }
}
</style>

