<template>
  <div class="users">
    <div class="container-fluid py-4">
      
      <div class="row mb-4">
        <div class="col-md-6">
          <h1 class="h3 mb-0">
            <i class="bi bi-people me-2"></i>
            Gerenciar Usuários
          </h1>
          <p class="text-muted">Administre os usuários do sistema</p>
        </div>
        <div class="col-md-6 text-md-end">
          <button 
            class="btn btn-primary"
            @click="showCreateModal = true"
          >
            <i class="bi bi-person-plus me-2"></i>
            Novo Usuário
          </button>
        </div>
      </div>

      <div class="row mb-4">
        <div class="col-md-3 mb-3">
          <div class="card bg-primary text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4 class="mb-0">{{ stats.totalUsers || 0 }}</h4>
                  <p class="mb-0">Total de Usuários</p>
                </div>
                <div class="align-self-center">
                  <i class="bi bi-people" style="font-size: 2rem;"></i>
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
                  <h4 class="mb-0">{{ stats.activeUsers || 0 }}</h4>
                  <p class="mb-0">Usuários Ativos</p>
                </div>
                <div class="align-self-center">
                  <i class="bi bi-person-check" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card bg-danger text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4 class="mb-0">{{ stats.adminUsers || 0 }}</h4>
                  <p class="mb-0">Administradores</p>
                </div>
                <div class="align-self-center">
                  <i class="bi bi-shield-check" style="font-size: 2rem;"></i>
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
                  <h4 class="mb-0">{{ stats.readUsers || 0 }}</h4>
                  <p class="mb-0">Usuários Leitura</p>
                </div>
                <div class="align-self-center">
                  <i class="bi bi-eye" style="font-size: 2rem;"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Buscar usuário</label>
              <input
                type="text"
                class="form-control"
                v-model="filters.nome"
                placeholder="Digite username"
                @input="debouncedSearch"
              >
            </div>
            <div class="col-md-3">
              <label class="form-label">Função</label>
              <select class="form-select" v-model="filters.role" @change="loadUsers">
                <option value="">Todas as funções</option>
                <option value="ADMIN">Administrador</option>
                <option value="READ">Usuário de Leitura</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label">Status</label>
              <select class="form-select" v-model="filters.enabled" @change="loadUsers">
                <option value="">Todos os status</option>
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
              </select>
            </div>
            <div class="col-md-2">
              <label class="form-label">Por página</label>
              <select class="form-select" v-model="pagination.size" @change="loadUsers">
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

          <div v-else-if="users.length === 0" class="text-center py-5">
            <i class="bi bi-person-x text-muted" style="font-size: 3rem;"></i>
            <h5 class="mt-3 text-muted">Nenhum usuário encontrado</h5>
            <p class="text-muted">Tente ajustar os filtros ou criar um novo usuário</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th @click="sort('id')" class="cursor-pointer">
                    ID
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('username')" class="cursor-pointer">
                    Usuário
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('email')" class="cursor-pointer">
                    Email
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('role')" class="cursor-pointer">
                    Função
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th @click="sort('enabled')" class="cursor-pointer center-text">
                    Status
                    <i class="bi bi-arrow-up-down ms-1"></i>
                  </th>
                  <th width="120" class="center-text">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id">
                  <td>{{ user.id }}</td>
                  <td>
                    <div class="d-flex align-items-center">
                      <i class="bi bi-person-circle text-primary me-2" style="font-size: 1.5rem;"></i>
                      <strong>{{ user.username }}</strong>
                    </div>
                  </td>
                  <td>{{ user.email }}</td>
                  <td>
                    <span 
                      class="badge"
                      :class="user.role === 'ADMIN' ? 'bg-danger' : 'bg-primary'"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="center-text">
                    <span 
                      class="badge"
                      :class="user.enabled ? 'bg-success' : 'bg-secondary'"
                    >
                      {{ user.enabled ? 'Ativo' : 'Inativo' }}
                    </span>
                  </td>
                  <td>
                    <div class="btn-group btn-group-sm center-text">
                      <button 
                        class="btn btn-outline-primary"
                        @click="viewUser(user)"
                        title="Visualizar"
                      >
                        <i class="bi bi-eye"></i>
                      </button>
                      <button 
                        class="btn btn-outline-warning"
                        @click="editUser(user)"
                        title="Editar"
                        :disabled="user.id === currentUserId"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button 
                        class="btn btn-outline-danger"
                        @click="confirmDelete(user)"
                        title="Excluir"
                        :disabled="user.id === currentUserId"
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

    <UserModal
      v-if="showCreateModal || showEditModal"
      :show="showCreateModal || showEditModal"
      :user="selectedUser"
      :is-edit="showEditModal"
      @close="closeModal"
      @saved="onUserSaved"
    />

    <UserViewModal
      v-if="showViewModal"
      :show="showViewModal"
      :user="selectedUser"
      @close="showViewModal = false"
    />

    <ConfirmModal
      v-if="showDeleteModal"
      :show="showDeleteModal"
      title="Confirmar Exclusão"
      :message="`Tem certeza que deseja excluir o usuário '${selectedUser?.username}'?`"
      @confirm="deleteUser"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'
import UserModal from '../components/UserModal.vue'
import UserViewModal from '../components/UserViewModal.vue'
import ConfirmModal from '../components/ConfirmModal.vue'

export default {
  name: 'Users',
  components: {
    UserModal,
    UserViewModal,
    ConfirmModal
  },
  data() {
    return {
      loading: false,
      users: [],
      stats: {},
      filters: {
        nome: '',
        role: '',
        enabled: ''
      },
      pagination: {
        page: 0,
        size: 10,
        sortBy: 'id',
        sortDir: 'asc'
      },
      totalElements: 0,
      totalPages: 0,
      selectedUser: null,
      showCreateModal: false,
      showEditModal: false,
      showViewModal: false,
      showDeleteModal: false,
      searchTimeout: null
    }
  },
  computed: {
    currentUserId() {
      return authStore.user?.id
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
    async loadUsers() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          size: this.pagination.size,
          sortBy: this.pagination.sortBy,
          sortDir: this.pagination.sortDir
        }

        if(this.filters.nome) params.nome = this.filters.nome
        if(this.filters.role) params.role = this.filters.role
        if(this.filters.enabled) params.status = this.filters.enabled

        const response = await apiService.getUsers(params)
        const data = response.data
        this.users = data.content || []
        this.totalElements = data.totalElements || 0
        this.totalPages = data.totalPages || 0

      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
      } finally {
        this.loading = false
      }
    },

    async loadStats() {
      try {
        const response = await apiService.getUserStats()
        this.stats = response.data
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
      }
    },

    debouncedSearch() {
      clearTimeout(this.searchTimeout)
      this.searchTimeout = setTimeout(() => {
        this.pagination.page = 0
        this.loadUsers()
      }, 500)
    },

    sort(field) {
      if (this.pagination.sortBy === field) {
        this.pagination.sortDir = this.pagination.sortDir === 'asc' ? 'desc' : 'asc'
      } else {
        this.pagination.sortBy = field
        this.pagination.sortDir = 'asc'
      }
      this.loadUsers()
    },

    changePage(page) {
      if (page >= 0 && page < this.totalPages) {
        this.pagination.page = page
        this.loadUsers()
      }
    },

    viewUser(user) {
      this.selectedUser = user
      this.showViewModal = true
    },

    editUser(user) {
      this.selectedUser = { ...user }
      this.showEditModal = true
    },

    confirmDelete(user) {
      this.selectedUser = user
      this.showDeleteModal = true
    },

    async deleteUser() {
      try {
        await apiService.deleteUser(this.selectedUser.id)
        this.showDeleteModal = false
        this.selectedUser = null
        await this.loadUsers()
        await this.loadStats()
      } catch (error) {
        console.error('Erro ao excluir usuário:', error)
      }
    },

    closeModal() {
      this.showCreateModal = false
      this.showEditModal = false
      this.selectedUser = null
    },

    async onUserSaved() {
      this.closeModal()
      await this.loadUsers()
      await this.loadStats()
    }
  },

  async mounted() {
    await Promise.all([
      this.loadUsers(),
      this.loadStats()
    ])
  }
}
</script>

<style scoped>
.users {
  background-color: #f8f9fa;
  min-height: calc(100vh - 70px);
}

.center-text {
  text-align: center;
}

.cursor-pointer {
  cursor: pointer;
}

.cursor-pointer:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

