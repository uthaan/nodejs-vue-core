<template>
  <div class="dashboard-container">
    <header class="profile-header">
      <h1>User Profile</h1>
      <button @click="$router.push('/')" class="back-btn">Back to Dashboard</button>
    </header>

    <div class="profile-form-container">
      <div v-if="message" class="message" :class="{ error: isError }">
        {{ message }}
      </div>

      <form @submit.prevent="updateProfile" class="profile-form">
        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" v-model="form.username" type="text" disabled class="disabled-input" />
        </div>

        <div class="form-group">
          <label for="name">Full Name</label>
          <input id="name" v-model="form.name" type="text" placeholder="Enter your name" />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" placeholder="Enter your email" />
        </div>

        <div class="form-group">
          <label for="dob">Date of Birth</label>
          <input id="dob" v-model="form.dob" type="date" />
        </div>

        <button type="submit" :disabled="loading" class="save-btn">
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
  username: '',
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

<style scoped>
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.profile-header h1 {
  margin: 0;
  text-align: left;
}

.back-btn {
  background: transparent;
  color: var(--text-light);
  border: 1px solid var(--border);
}

.back-btn:hover {
  background: var(--bg);
  color: var(--text);
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--text);
}

.disabled-input {
  background: var(--bg);
  cursor: not-allowed;
  opacity: 0.7;
}

.save-btn {
  width: 100%;
  padding: 0.75rem;
  font-size: 1rem;
}

.message {
  padding: 1rem;
  border-radius: var(--radius);
  margin-bottom: 1.5rem;
  background: rgba(16, 185, 129, 0.1);
  color: var(--success);
  border: 1px solid var(--success);
}

.message.error {
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger);
  border-color: var(--danger);
}
</style>
