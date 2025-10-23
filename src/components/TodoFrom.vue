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
      <label class="block text-sm font-medium mb-1">Title</label>
      <input
        type="text"
        v-model="title"
        class="w-full px-3 py-2 border rounded"
        placeholder="Enter todo title"
      />
    </div>

    <div class="flex items-center gap-2">
      <input type="checkbox" id="completed" v-model="completed" class="w-4 h-4" />
      <label for="completed">Completed</label>
    </div>

    <div class="flex justify-end gap-3">
      <button
        type="button"
        @click="props.onCancel"
        class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
      >
        Cancel
      </button>
      <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        {{ props.initialData ? 'Update' : 'Create' }}
      </button>
    </div>
  </form>
</template>
