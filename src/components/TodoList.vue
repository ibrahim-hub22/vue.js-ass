<script setup lang="ts">
import type { ITodo } from '@/types'
import TodoItem from './TodoItem.vue'

const props = defineProps<{
  todos: ITodo[]
  toggleComplete: (id: number) => void
  deleteTodo: (id: number) => void
}>()
</script>

<template>
  <ul class="space-y-2">
    <TodoItem
      v-for="todo in props.todos"
      :key="todo.id"
      :todo="todo"
      @toggle="props.toggleComplete"
      @delete="props.deleteTodo"
    />
  </ul>
</template>
