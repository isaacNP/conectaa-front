<template>
  <div id="app">
    <NavBar v-if="$auth.isAuthenticated" />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script>
import NavBar from './components/NavBar.vue'
import { authStore } from './stores/auth'

export default {
  name: 'App',
  components: {
    NavBar
  },
  data() {
    return {
      $auth: authStore
    }
  },
  mounted() {
    authStore.checkAuth()
  }
}
</script>

<style>
.main-content {
  padding-top: 70px;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.main-content.no-auth {
  padding-top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>

