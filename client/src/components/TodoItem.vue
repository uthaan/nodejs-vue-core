<template>
  <div class="todo-item" :class="{ completed: todo.is_completed }">
    <div class="todo-content">
      <input 
        type="checkbox" 
        :checked="todo.is_completed" 
        @change="$emit('toggle', todo)"
        class="todo-checkbox"
      />
      <span class="todo-title">{{ todo.title }}</span>
    </div>
    <button class="delete-btn" @click="$emit('delete', todo.id)">Delete</button>
  </div>
</template>

<script setup>
defineProps({
  todo: {
    type: Object,
    required: true
  }
});

defineEmits(['toggle', 'delete']);
</script>

<style scoped>
.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  transition: all 0.2s;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-item:hover {
  background: var(--surface-hover);
}

.todo-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.todo-checkbox {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
  margin: 0;
}

.todo-title {
  font-size: 1rem;
  color: var(--text);
  transition: color 0.2s;
  word-break: break-word;
}

.completed .todo-title {
  text-decoration: line-through;
  color: var(--text-light);
}

.delete-btn {
  background: transparent;
  color: var(--danger);
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
  opacity: 0;
  transition: opacity 0.2s, background 0.2s;
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.1);
}

.todo-item:hover .delete-btn {
  opacity: 1;
}
</style>
