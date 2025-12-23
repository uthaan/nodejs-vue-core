<template>
  <div class="app-layout">
    <header class="app-header">
      <div class="header-content container">
        <div class="brand">Todo App</div>
        <button @click="toggleTheme" class="theme-btn">
          {{ theme === 'light' ? '🌙 Dark' : '☀️ Light' }}
        </button>
      </div>
    </header>
    <main class="container main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { useTheme } from './composables/useTheme';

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
</style>
