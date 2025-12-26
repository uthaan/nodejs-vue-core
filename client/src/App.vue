<template>
  <div class="dark:bg-gray-800 ">
    <header>
      <TopMenu />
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
import { ref } from 'vue';
import { useTheme } from './composables/useTheme';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth'; 
import TopMenu from './components/TopMenu.vue';

const authStore = useAuthStore();
const router = useRouter();

const { theme, toggleTheme } = useTheme();

const handleLogout = () => {
  useAuthStore().logout();
  router.push('/login'); // Redirect to login after logout
};
</script>
