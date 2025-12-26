<template>
  <div class="max-w-2xl mx-auto p-6">
    <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
      <h1 class="text-2xl font-bold text-gray-800">User Profile</h1>
    </header>

    <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
      <div 
        v-if="message" 
        class="p-4 mb-6 rounded-lg text-center text-sm font-medium transition-all"
        :class="isError ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'"
      >
        {{ message }}
      </div>

      <form @submit.prevent="updateProfile" class="space-y-5">
        <div class="flex flex-col gap-1.5">
          <label for="email" class="text-sm font-semibold text-gray-700">Email</label>
          <input 
            id="email" 
            v-model="form.email" 
            type="email" 
            disabled 
            class="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed outline-none" 
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="name" class="text-sm font-semibold text-gray-700">Full Name</label>
          <input 
            id="name" 
            v-model="form.name" 
            type="text" 
            placeholder="Enter your name" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="dob" class="text-sm font-semibold text-gray-700">Date of Birth</label>
          <input 
            id="dob" 
            v-model="form.dob" 
            type="date" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <button 
          type="submit" 
          :disabled="loading" 
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed mt-2"
        >
          {{ loading ? 'Saving...' : 'Save Changes' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const form = ref({
  name: '',
  email: '',
  dob: ''
});

const loading = ref(false);
const message = ref('');
const isError = ref(false);

const fetchProfile = async () => {
  try {
    const res = await api.get('/user/profile');
    form.value = { ...res.data };
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    message.value = 'Failed to load profile data.';
    isError.value = true;
  }
};

const updateProfile = async () => {
  loading.value = true;
  message.value = '';
  isError.value = false;
  
  try {
    const res = await api.put('/user/profile', form.value);
    message.value = 'Profile updated successfully!';
    form.value = { ...form.value, ...res.data.user };
  } catch (error) {
    console.error('Failed to update profile:', error);
    message.value = error.response?.data?.error || 'Failed to update profile.';
    isError.value = true;
  } finally {
    loading.value = false;
  }
};

onMounted(fetchProfile);
</script>