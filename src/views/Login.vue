<template>
  <div class="login-container">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-4">
          <div class="card shadow-lg">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <i class="bi bi-box-seam text-primary" style="font-size: 3rem;"></i>
                <h2 class="mt-3 mb-1">Sistema de Produtos</h2>
                <p class="text-muted">Faça login para continuar</p>
              </div>

              <form @submit.prevent="handleLogin">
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
                    placeholder="Digite seu usuário"
                    required
                  >
                  <div v-if="errors.username" class="invalid-feedback">
                    {{ errors.username }}
                  </div>
                </div>

                <div class="mb-4">
                  <label for="password" class="form-label">
                    <i class="bi bi-lock me-2"></i>Senha
                  </label>
                  <input
                    type="password"
                    class="form-control"
                    id="password"
                    v-model="form.password"
                    :class="{ 'is-invalid': errors.password }"
                    placeholder="Digite sua senha"
                    required
                  >
                  <div v-if="errors.password" class="invalid-feedback">
                    {{ errors.password }}
                  </div>
                </div>

                <div v-if="$auth.error" class="alert alert-danger" role="alert">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  {{ $auth.error }}
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 mb-3"
                  :disabled="$auth.loading"
                >
                  <span v-if="$auth.loading" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-box-arrow-in-right me-2"></i>
                  {{ $auth.loading ? 'Entrando...' : 'Entrar' }}
                </button>

                <div class="text-center">
                  <p class="mb-0">
                    Não tem uma conta?
                    <router-link to="/register" class="text-decoration-none">
                      Cadastre-se aqui
                    </router-link>
                  </p>
                </div>
              </form>

              <hr class="my-4">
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
  name: 'Login',
  data() {
    return {
      $auth: authStore,
      form: {
        username: '',
        password: ''
      },
      errors: {}
    }
  },
  methods: {
    async handleLogin() {
      this.clearErrors()
      
      if (!this.validateForm()) {
        return
      }

      try {
        await this.$auth.login(this.form)
        this.$router.push('/dashboard')
      } catch (error) {
        console.error('Erro no login:', error)
      }
    },

    validateForm() {
      this.errors = {}
      let isValid = true

      if (!this.form.username.trim()) {
        this.errors.username = 'Usuário é obrigatório'
        isValid = false
      }

      if (!this.form.password.trim()) {
        this.errors.password = 'Senha é obrigatória'
        isValid = false
      }

      return isValid
    },

    clearErrors() {
      this.errors = {}
      this.$auth.clearError()
    }
  },

  mounted() {
    this.$auth.clearError()
  }
}
</script>

<style scoped>
.login-container {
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

.btn-outline-primary:hover,
.btn-outline-secondary:hover {
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .login-container {
    padding: 1rem;
  }
  
  .card-body {
    padding: 2rem !important;
  }
}
</style>

