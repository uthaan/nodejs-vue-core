<template>
  <div class="max-w-2xl mx-auto p-4 sm:p-6 dark:text-white">
    <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
      <h1 class="text-2xl font-bold">My Tasks</h1>
    </header>

    <div class="mb-6">
      <form @submit.prevent="addTodo">
        <input 
          v-model="newTodo" 
          type="text" 
          placeholder="Add a new task..." 
          class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm transition-all"
        />
      </form>
    </div>

    <div class="flex gap-2 mb-6 overflow-x-auto pb-1">
      <button 
        v-for="f in ['all', 'active', 'completed']" 
        :key="f"
        @click="filter = f"
        class="px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap"
        :class="filter === f 
          ? 'bg-blue-600 text-white shadow-sm' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
      >
        {{ f.charAt(0).toUpperCase() + f.slice(1) }}
      </button>
    </div>

    <div class="space-y-3">
      <div v-if="loading" class="text-center py-10 text-gray-500">
        <div class="animate-pulse">Loading tasks...</div>
      </div>
      
      <div v-else-if="filteredTodos.length === 0" class="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 text-gray-500">
        No {{ filter !== 'all' ? filter : '' }} tasks found.
      </div>

      <TodoItem 
        v-for="todo in filteredTodos" 
        :key="todo.id" 
        :todo="todo" 
        @toggle="toggleTodo"
        @delete="deleteTodo"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';
import TodoItem from '../components/TodoItem.vue';

const router = useRouter();
const todos = ref([]);
const newTodo = ref('');
const filter = ref('all');
const loading = ref(true);

const fetchTodos = async () => {
  loading.value = true;
  try {
    const res = await api.get('/todos');
    todos.value = res.data;
  } catch (error) {
    console.error('Failed to fetch todos:', error);
  } finally {
    loading.value = false;
  }
};

const addTodo = async () => {
  if (!newTodo.value.trim()) return;
  try {
    const res = await api.post('/todos', { title: newTodo.value });
    todos.value.unshift(res.data);
    newTodo.value = '';
  } catch (error) {
    console.error('Failed to add todo:', error);
  }
};

const toggleTodo = async (todo) => {
  try {
    const updated = !todo.is_completed;
    // Optimistic update
    todo.is_completed = updated;
    await api.patch(`/todos/${todo.id}`, { is_completed: updated });
  } catch (error) {
    // Revert on error
    todo.is_completed = !todo.is_completed;
    console.error('Failed to update todo:', error);
  }
};

const deleteTodo = async (id) => {
  if (!confirm('Are you sure?')) return;
  try {
    await api.delete(`/todos/${id}`);
    todos.value = todos.value.filter(t => t.id !== id);
  } catch (error) {
    console.error('Failed to delete todo:', error);
  }
};

const logout = () => {
  localStorage.removeItem('token');
  router.push('/login');
};

const filteredTodos = computed(() => {
  if (filter.value === 'active') return todos.value.filter(t => !t.is_completed);
  if (filter.value === 'completed') return todos.value.filter(t => t.is_completed);
  return todos.value;
});

onMounted(fetchTodos);
</script>

<style scoped>
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  margin-bottom: 0;
  text-align: left;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.profile-btn, .logout-btn, .memory-btn {
  background: transparent;
  color: var(--text-light);
  border: 1px solid var(--border);
}

.profile-btn:hover, .logout-btn:hover, .memory-btn:hover {
  background: var(--border);
  color: var(--text);
}

.todo-input {
  padding: 1rem;
  font-size: 1.1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid transparent;
  transition: all 0.2s;
}

.todo-input:focus {
  border-color: var(--primary);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  justify-content: center;
}

.filter-btn {
  background: transparent;
  color: var(--text-light);
  font-size: 0.9rem;
  padding: 0.25rem 0.75rem;
}

.filter-btn.active {
  background: var(--primary);
  color: white;
}

.todo-list {
  background: white;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--border);
}

.empty-state, .loading {
  padding: 2rem;
  text-align: center;
  color: var(--text-light);
}
</style>
