<template>
  <div class="auth-container">
    <h1>Login</h1>
    <form @submit.prevent="handleLogin">
      <input v-model="username" type="text" placeholder="Username" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
    <p class="link">
      Don't have an account? <router-link to="/register">Register</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';

const username = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const router = useRouter();

const handleLogin = async () => {
    loading.value = true;
    error.value = '';
    try {
        const res = await api.post('/auth/login', {
            username: username.value,
            password: password.value
        });
        localStorage.setItem('token', res.data.token);
        router.push('/');
    } catch (err) {
        error.value = err.response?.data?.error || 'Login failed';
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.error {
    color: var(--danger);
    margin-top: 1rem;
    text-align: center;
}
.link {
    margin-top: 1rem;
    text-align: center;
    font-size: 0.9rem;
}
.link a {
    color: var(--primary);
    text-decoration: none;
}
</style>
