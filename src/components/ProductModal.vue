<template>
  <div class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-box me-2"></i>
            {{ isEdit ? 'Editar Produto' : 'Novo Produto' }}
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label for="nome" class="form-label">Nome *</label>
                <input
                  type="text"
                  class="form-control"
                  id="nome"
                  v-model="form.nome"
                  :class="{ 'is-invalid': errors.nome }"
                  placeholder="Digite o nome do produto"
                  required
                >
                <div v-if="errors.nome" class="invalid-feedback">
                  {{ errors.nome }}
                </div>
              </div>

              <div class="col-md-6">
                <label for="tipo" class="form-label">Tipo *</label>
                <select
                  class="form-select"
                  id="responsavelId"
                  v-model="form.tipo"
                  :class="{ 'is-invalid': errors.tipo }"
                  required
                >
                  <option value="">Selecione um Tipo de Produto</option>
                  <option v-for="tipo in tipos" :key="tipo" :value="tipo">
                    {{ tipo }}
                  </option>
                </select>
                <div v-if="errors.tipo" class="invalid-feedback">
                  {{ errors.tipo }}
                </div>
              </div>

              <div class="col-12">
                <label for="descricao" class="form-label">Descrição</label>
                <textarea
                  class="form-control"
                  id="descricao"
                  v-model="form.descricao"
                  :class="{ 'is-invalid': errors.descricao }"
                  rows="3"
                  placeholder="Digite a descrição do produto"
                ></textarea>
                <div v-if="errors.descricao" class="invalid-feedback">
                  {{ errors.descricao }}
                </div>
              </div>

              <div class="col-md-6">
                <label for="responsavelId" class="form-label">Responsável *</label>
                <select
                  class="form-select"
                  id="responsavelId"
                  v-model="form.responsavelId"
                  :class="{ 'is-invalid': errors.responsavelId }"
                  required
                >
                  <option value="">Selecione um responsável</option>
                  <option v-for="user in users" :key="user.id" :value="user.id">
                    {{ user.username }} ({{ user.role }})
                  </option>
                </select>
                <div v-if="errors.responsavelId" class="invalid-feedback">
                  {{ errors.responsavelId }}
                </div>
              </div>

              <div class="col-md-6" v-if="isEdit">
                <label for="status" class="form-label">Status</label>
                <select
                  class="form-select"
                  id="status"
                  v-model="form.status"
                >
                  <option value="ATIVO">Ativo</option>
                  <option value="INATIVO">Inativo</option>
                </select>
              </div>
            </div>

            <div v-if="error" class="alert alert-danger mt-3" role="alert">
              <i class="bi bi-exclamation-triangle me-2"></i>
              {{ error }}
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="$emit('close')">
              Cancelar
            </button>
            <button type="submit" class="btn btn-primary" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check me-2"></i>
              {{ loading ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
  <div class="modal-backdrop fade show"></div>
</template>

<script>
import { authStore } from '../stores/auth'
import apiService from '../services/api'

export default {
  name: 'ProductModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    product: {
      type: Object,
      default: null
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'saved'],
  data() {
    return {
      loading: false,
      error: null,
      users: [],
      tipos: [],
      form: {
        nome: '',
        descricao: '',
        tipo: '',
        responsavelId: '',
        status: 'ATIVO'
      },
      errors: {}
    }
  },
  methods: {
    async loadUsers() {
      try {
        const response = await apiService.getUsers()
        this.users = response.data.content || []
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
        this.users = []
      }
    },

    async loadTypes() {
      try {
        const response = await apiService.getProductTypes()
        this.tipos = response.data || []
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
        this.users = []
      }
    },

    initForm() {
      if (this.isEdit && this.product) {
        this.form = {
          nome: this.product.nome || '',
          descricao: this.product.descricao || '',
          tipo: this.product.tipo || '',
          responsavelId: this.product.responsavel?.id || '',
          status: this.product.status || 'ATIVO'
        }
      } else {
        this.form = {
          nome: '',
          descricao: '',
          tipo: '',
          responsavelId: authStore.user?.id || '',
          status: 'ATIVO'
        }
      }
    },

    async handleSubmit() {
      this.clearErrors()
      
      if (!this.validateForm()) {
        return
      }

      this.loading = true
      try {
        if (this.isEdit) {
          await apiService.updateProduct(this.product.id, this.form)
        } else {
          await apiService.createProduct(this.form)
        }
        
        this.$emit('saved')
      } catch (error) {
        this.error = error.response?.data?.error || 'Erro ao salvar produto'
        console.error('Erro ao salvar produto:', error)
      } finally {
        this.loading = false
      }
    },

    validateForm() {
      this.errors = {}
      let isValid = true

      if (!this.form.nome.trim()) {
        this.errors.nome = 'Nome é obrigatório'
        isValid = false
      } else if (this.form.nome.length < 2) {
        this.errors.nome = 'Nome deve ter pelo menos 2 caracteres'
        isValid = false
      }

      if (!this.form.tipo.trim()) {
        this.errors.tipo = 'Tipo é obrigatório'
        isValid = false
      }

      if (!this.form.responsavelId) {
        this.errors.responsavelId = 'Responsável é obrigatório'
        isValid = false
      }

      if (this.form.descricao && this.form.descricao.length > 500) {
        this.errors.descricao = 'Descrição deve ter no máximo 500 caracteres'
        isValid = false
      }

      return isValid
    },

    clearErrors() {
      this.errors = {}
      this.error = null
    }
  },

  async mounted() {
    await this.loadUsers()
    await this.loadTypes()
    this.initForm()
  },

  watch: {
    product: {
      handler() {
        this.initForm()
      },
      deep: true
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

.form-control:focus,
.form-select:focus {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}

.invalid-feedback {
  display: block;
}
</style>

