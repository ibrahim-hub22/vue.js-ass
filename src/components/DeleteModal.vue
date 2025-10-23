<script setup lang="ts">
import { defineProps } from 'vue'
const props = defineProps<{
  onConfirm: () => void
  onCancel: () => void
}>()
</script>

<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white p-6 rounded shadow-lg max-w-sm w-full">
      <h2 class="text-lg font-bold mb-4">Confirm Deletion</h2>
      <p class="mb-6">Are you sure you want to delete this todo?</p>
      <div class="flex justify-end gap-3">
        <button @click="props.onCancel" class="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400">
          Cancel
        </button>
        <button
          @click="props.onConfirm"
          class="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
