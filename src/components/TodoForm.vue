<script setup lang="ts">
import { ref, watch } from 'vue'
import type { ITodo } from '@/types'

// Props
const props = defineProps<{
  initialData?: ITodo
  onSubmit: (todo: Omit<ITodo, 'id'>) => void
  onCancel: () => void
}>()

// Local state
const title = ref(props.initialData?.title || '')
const completed = ref(props.initialData?.completed || false)

// Watch for changes in initialData (editing mode)
watch(
  () => props.initialData,
  (newData) => {
    if (newData) {
      title.value = newData.title
      completed.value = newData.completed
    }
  },
  { immediate: true },
)

// Handle form submission
const handleSubmit = (e: Event) => {
  e.preventDefault()
  if (!title.value.trim()) return

  props.onSubmit({
    userId: 1, // can be dynamic if needed
    title: title.value,
    completed: completed.value,
  })
}
</script>

<template>
  <form @submit="handleSubmit" class="space-y-4">
    <div>
      <label for="todo-title" class="block text-sm font-medium text-gray-700 mb-1">Title</label>
      <input
        id="todo-title"
        type="text"
        v-model="title"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        placeholder="Enter todo title"
        required
      />
    </div>

    <div class="flex items-center gap-2">
      <input 
        type="checkbox" 
        id="todo-completed" 
        v-model="completed" 
        class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
      />
      <label for="todo-completed" class="text-sm font-medium text-gray-700">Completed</label>
    </div>

    <div class="flex justify-end gap-3 pt-4">
      <button
        type="button"
        @click="props.onCancel"
        class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
      >
        Cancel
      </button>
      <button 
        type="submit" 
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        {{ props.initialData ? 'Update' : 'Create' }}
      </button>
    </div>
  </form>
</template>
