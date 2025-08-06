<template>
  <div class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-person me-2"></i>
            {{ isEdit ? 'Editar Usuário' : 'Novo Usuário' }}
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label for="username" class="form-label">Nome de Usuário *</label>
                <input
                  type="text"
                  class="form-control"
                  id="username"
                  v-model="form.username"
                  :class="{ 'is-invalid': errors.username }"
                  placeholder="Digite o nome de usuário"
                  required
                  :disabled="isEdit"
                >
                <div v-if="errors.username" class="invalid-feedback">
                  {{ errors.username }}
                </div>
                <div v-if="isEdit" class="form-text">
                  O nome de usuário não pode ser alterado
                </div>
              </div>

              <div class="col-12">
                <label for="email" class="form-label">Email *</label>
                <input
                  type="email"
                  class="form-control"
                  id="email"
                  v-model="form.email"
                  :class="{ 'is-invalid': errors.email }"
                  placeholder="Digite o email"
                  required
                >
                <div v-if="errors.email" class="invalid-feedback">
                  {{ errors.email }}
                </div>
              </div>

              <div class="col-12" v-if="!isEdit">
                <label for="password" class="form-label">Senha *</label>
                <input
                  type="password"
                  class="form-control"
                  id="password"
                  v-model="form.password"
                  :class="{ 'is-invalid': errors.password }"
                  placeholder="Digite a senha"
                  required
                >
                <div v-if="errors.password" class="invalid-feedback">
                  {{ errors.password }}
                </div>
              </div>

              <div class="col-md-6">
                <label for="role" class="form-label">Função *</label>
                <select
                  class="form-select"
                  id="role"
                  v-model="form.role"
                  :class="{ 'is-invalid': errors.role }"
                  required
                >
                  <option value="">Selecione uma função</option>
                  <option value="ADMIN">Administrador</option>
                  <option value="READ">Usuário de Leitura</option>
                </select>
                <div v-if="errors.role" class="invalid-feedback">
                  {{ errors.role }}
                </div>
              </div>

              <div class="col-md-6">
                <label for="enabled" class="form-label">Status</label>
                <select
                  class="form-select"
                  id="enabled"
                  v-model="form.enabled"
                >
                  <option :value="true">Ativo</option>
                  <option :value="false">Inativo</option>
                </select>
              </div>

              <div class="col-12" v-if="form.role">
                <div class="alert alert-info">
                  <i class="bi bi-info-circle me-2"></i>
                  <strong>{{ form.role === 'ADMIN' ? 'Administrador' : 'Usuário de Leitura' }}:</strong>
                  {{ getRoleDescription(form.role) }}
                </div>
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
import apiService from '../services/api'

export default {
  name: 'UserModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    user: {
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
      form: {
        username: '',
        email: '',
        password: '',
        role: '',
        enabled: true
      },
      errors: {}
    }
  },
  methods: {
    initForm() {
      if (this.isEdit && this.user) {
        this.form = {
          username: this.user.username || '',
          email: this.user.email || '',
          password: '', 
          role: this.user.role || '',
          enabled: this.user.enabled !== undefined ? this.user.enabled : true
        }
      } else {
        this.form = {
          username: '',
          email: '',
          password: '',
          role: '',
          enabled: true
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
        const userData = { ...this.form }
        
        if (this.isEdit && !userData.password) {
          delete userData.password
        }

        if (this.isEdit) {
          await apiService.updateUser(this.user.id, userData)
        } else {
          await apiService.createUser(userData)
        }
        
        this.$emit('saved')
      } catch (error) {
        this.error = error.response?.data?.error || 'Erro ao salvar usuário'
        console.error('Erro ao salvar usuário:', error)
      } finally {
        this.loading = false
      }
    },

    validateForm() {
      this.errors = {}
      let isValid = true

      if (!this.form.username.trim()) {
        this.errors.username = 'Nome de usuário é obrigatório'
        isValid = false
      } else if (this.form.username.length < 3) {
        this.errors.username = 'Nome de usuário deve ter pelo menos 3 caracteres'
        isValid = false
      }

      if (!this.form.email.trim()) {
        this.errors.email = 'Email é obrigatório'
        isValid = false
      } else if (!this.isValidEmail(this.form.email)) {
        this.errors.email = 'Email deve ser válido'
        isValid = false
      }

      if (!this.isEdit) {
        if (!this.form.password.trim()) {
          this.errors.password = 'Senha é obrigatória'
          isValid = false
        } else if (this.form.password.length < 6) {
          this.errors.password = 'Senha deve ter pelo menos 6 caracteres'
          isValid = false
        }
      }

      if (!this.form.role) {
        this.errors.role = 'Função é obrigatória'
        isValid = false
      }

      return isValid
    },

    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    },

    getRoleDescription(role) {
      const descriptions = {
        'ADMIN': 'Acesso total ao sistema, pode gerenciar usuários e produtos',
        'READ': 'Acesso apenas para visualização de dados'
      }
      return descriptions[role] || ''
    },

    clearErrors() {
      this.errors = {}
      this.error = null
    }
  },

  mounted() {
    this.initForm()
  },

  watch: {
    user: {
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

.form-control:disabled {
  background-color: #e9ecef;
  opacity: 1;
}
</style>

