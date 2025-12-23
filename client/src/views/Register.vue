<template>
  <div class="auth-container">
    <h1>Register</h1>
    <form @submit.prevent="handleRegister">
      <input v-model="username" type="text" placeholder="Username" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit" :disabled="loading">
        {{ loading ? 'Registering...' : 'Register' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
    <p class="link">
      Already have an account? <router-link to="/login">Login</router-link>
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

const handleRegister = async () => {
    loading.value = true;
    error.value = '';
    try {
        const res = await api.post('/auth/register', {
            username: username.value,
            password: password.value
        });
        // Auto login on register
        localStorage.setItem('token', res.data.token);
        router.push('/');
    } catch (err) {
        error.value = err.response?.data?.error || 'Registration failed';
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
