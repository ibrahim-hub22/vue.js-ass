<script setup lang="ts">
import type { ITodo } from '@/types'
const props = defineProps<{ todo: ITodo }>()
const emit = defineEmits<{
  (e: 'toggle', id: number): void
  (e: 'delete', id: number): void
}>()
</script>

<template>
  <li class="flex justify-between items-center p-2 border rounded">
    <span
      class="flex-1 cursor-pointer"
      :class="{ 'line-through text-gray-400': props.todo.completed }"
      @click="emit('toggle', props.todo.id)"
    >
      {{ props.todo.title }}
    </span>

    <button @click="emit('delete', props.todo.id)" class="ml-4 text-red-500">Delete</button>
  </li>
</template>
