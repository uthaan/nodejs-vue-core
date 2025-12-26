<template>
  <div class="app-layout">
    <header class="app-header">
      <div class="header-content container">
        <div class="brand">Todo App</div>
        <div class="header-actions">
          <button @click="$router.push('/')" class="menu-btn">Dashboard</button>
          <button @click="$router.push('/memory')" class="menu-btn" title="Memory Game"><i class="fa-solid fa-puzzle-piece"></i></button>
          <button @click="$router.push('/profile')" class="menu-btn">Profile</button>
          <button @click="logout" class="logout-btn">Logout</button>
        </div>

        <button @click="toggleTheme" class="theme-btn">
          {{ theme === 'light' ? '🌙 Dark' : '☀️ Light' }}
        </button>
      </div>
    </header>
    <main class="container main-content">
      <router-view v-slot="{ Component, route }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { useTheme } from './composables/useTheme';

import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth'; 

const authStore = useAuthStore();

// This computed property tracks if the user is logged in
const isAuthenticated = computed(() => authStore.isAuthenticated);

const logout = () => {
  authStore.logout();
};


const { theme, toggleTheme } = useTheme();
</script>

<style scoped>
.app-header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 1rem 0;
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--primary);
}

.theme-btn {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.theme-btn:hover {
  background: var(--bg);
}

.menu-btn { 
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  margin-right: 0.5rem;
}


/* Page transition styles */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
}

.fade-leave-to {
  opacity: 0;
}

/* Ensure smooth transition with background color */
.main-content {
  position: relative;
  background-color: var(--bg);
}

</style>
