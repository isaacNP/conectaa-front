<template>
  <div class="register-container">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card shadow-lg">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <i class="bi bi-person-plus text-primary" style="font-size: 3rem;"></i>
                <h2 class="mt-3 mb-1">Criar Conta</h2>
                <p class="text-muted">Preencha os dados para se cadastrar</p>
              </div>

              <form @submit.prevent="handleRegister">
                <div class="mb-3">
                  <label for="username" class="form-label">
                    <i class="bi bi-person me-2"></i>Usuário
                  </label>
                  <input
                    type="text"
                    class="form-control"
                    id="username"
                    v-model="form.username"
                    :class="{ 'is-invalid': errors.username }"
                    placeholder="Digite um nome de usuário"
                    required
                  >
                  <div v-if="errors.username" class="invalid-feedback">
                    {{ errors.username }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="email" class="form-label">
                    <i class="bi bi-envelope me-2"></i>Email
                  </label>
                  <input
                    type="email"
                    class="form-control"
                    id="email"
                    v-model="form.email"
                    :class="{ 'is-invalid': errors.email }"
                    placeholder="Digite seu email"
                    required
                  >
                  <div v-if="errors.email" class="invalid-feedback">
                    {{ errors.email }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="password" class="form-label">
                    <i class="bi bi-lock me-2"></i>Senha
                  </label>
                  <input
                    type="password"
                    class="form-control"
                    id="password"
                    v-model="form.password"
                    :class="{ 'is-invalid': errors.password }"
                    placeholder="Digite uma senha"
                    required
                  >
                  <div v-if="errors.password" class="invalid-feedback">
                    {{ errors.password }}
                  </div>
                </div>

                <div class="mb-4">
                  <label for="confirmPassword" class="form-label">
                    <i class="bi bi-lock-fill me-2"></i>Confirmar Senha
                  </label>
                  <input
                    type="password"
                    class="form-control"
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    :class="{ 'is-invalid': errors.confirmPassword }"
                    placeholder="Confirme sua senha"
                    required
                  >
                  <div v-if="errors.confirmPassword" class="invalid-feedback">
                    {{ errors.confirmPassword }}
                  </div>
                </div>

                <div v-if="$auth.error" class="alert alert-danger" role="alert">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  {{ $auth.error }}
                </div>

                <div v-if="successMessage" class="alert alert-success" role="alert">
                  <i class="bi bi-check-circle me-2"></i>
                  {{ successMessage }}
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 mb-3"
                  :disabled="$auth.loading"
                >
                  <span v-if="$auth.loading" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-person-plus me-2"></i>
                  {{ $auth.loading ? 'Cadastrando...' : 'Cadastrar' }}
                </button>

                <div class="text-center">
                  <p class="mb-0">
                    Já tem uma conta?
                    <router-link to="/login" class="text-decoration-none">
                      Faça login aqui
                    </router-link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { authStore } from '../stores/auth'

export default {
  name: 'Register',
  data() {
    return {
      $auth: authStore,
      form: {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      errors: {},
      successMessage: ''
    }
  },
  methods: {
    async handleRegister() {
      this.clearErrors()
      this.successMessage = ''
      
      if (!this.validateForm()) {
        return
      }

      try {
        const { username, email, password } = this.form
        await this.$auth.register({ username, email, password })
        
        this.successMessage = 'Conta criada com sucesso! Você pode fazer login agora.'
        this.resetForm()
        
        setTimeout(() => {
          this.$router.push('/login')
        }, 2000)
        
      } catch (error) {
        console.error('Erro no registro:', error)
      }
    },

    validateForm() {
      this.errors = {}
      let isValid = true

      if (!this.form.username.trim()) {
        this.errors.username = 'Usuário é obrigatório'
        isValid = false
      } else if (this.form.username.length < 3) {
        this.errors.username = 'Usuário deve ter pelo menos 3 caracteres'
        isValid = false
      }

      if (!this.form.email.trim()) {
        this.errors.email = 'Email é obrigatório'
        isValid = false
      } else if (!this.isValidEmail(this.form.email)) {
        this.errors.email = 'Email deve ser válido'
        isValid = false
      }

      if (!this.form.password.trim()) {
        this.errors.password = 'Senha é obrigatória'
        isValid = false
      } else if (this.form.password.length < 6) {
        this.errors.password = 'Senha deve ter pelo menos 6 caracteres'
        isValid = false
      }

      if (!this.form.confirmPassword.trim()) {
        this.errors.confirmPassword = 'Confirmação de senha é obrigatória'
        isValid = false
      } else if (this.form.password !== this.form.confirmPassword) {
        this.errors.confirmPassword = 'Senhas não coincidem'
        isValid = false
      }

      return isValid
    },

    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    },

    clearErrors() {
      this.errors = {}
      this.$auth.clearError()
    },

    resetForm() {
      this.form = {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      }
    }
  },

  mounted() {
    this.$auth.clearError()
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  padding: 2rem 0;
}

.card {
  border: none;
  border-radius: 15px;
}

.form-control {
  padding: 0.75rem 1rem;
  border-radius: 10px;
}

.btn {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .register-container {
    padding: 1rem;
  }
  
  .card-body {
    padding: 2rem !important;
  }
}
</style>

