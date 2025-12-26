<template>
  <div class="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-md border border-gray-100">
    <h1 class="text-2xl font-bold text-center text-gray-800 mb-6">Login</h1>
    
    <form @submit.prevent="handleLogin" class="flex flex-col gap-4">
      <input 
        v-model="email" 
        type="text" 
        placeholder="Email" 
        required 
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
      />
      
      <input 
        v-model="password" 
        type="password" 
        placeholder="Password" 
        required 
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
      />
      
      <button 
        type="submit" 
        :disabled="loading"
        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed"
      >
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
      
      <p v-if="error" class="text-red-500 text-sm mt-2 text-center font-medium">
        {{ error }}
      </p>
    </form>
    
    <p class="mt-6 text-center text-sm text-gray-600">
      Don't have an account? 
      <router-link to="/register" class="text-blue-600 hover:underline font-medium">
        Register
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const router = useRouter();

const handleLogin = async () => {
    loading.value = true;
    error.value = '';
    try {
        const res = await api.post('/auth/login', {
            email: email.value,
            password: password.value
        });

        useAuthStore().setToken(res.data.token);
        router.push('/');
    } catch (err) {
        error.value = err.response?.data?.error || 'Login failed';
    } finally {
        loading.value = false;
    }
};
</script>