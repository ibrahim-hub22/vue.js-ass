<script setup lang="ts">
const props = defineProps<{
  onConfirm: () => void
  onCancel: () => void
}>()
</script>

<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
    <div class="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-4">
      <h2 id="delete-modal-title" class="text-lg font-bold mb-4 text-gray-900">Confirm Deletion</h2>
      <p class="mb-6 text-gray-600">Are you sure you want to delete this todo? This action cannot be undone.</p>
      <div class="flex justify-end gap-3">
        <button 
          @click="props.onCancel" 
          class="px-4 py-2 rounded-lg bg-gray-300 text-gray-700 hover:bg-gray-400 transition-colors"
        >
          Cancel
        </button>
        <button
          @click="props.onConfirm"
          class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
