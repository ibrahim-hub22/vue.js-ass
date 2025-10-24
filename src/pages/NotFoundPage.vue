<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

// Navigate back to todos
const goBack = () => {
  router.push('/todos')
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 text-center">
    <h1 class="text-6xl font-bold mb-4 text-red-600">404</h1>
    <p class="text-xl mb-6 text-gray-600">Oops! The page you're looking for doesn't exist.</p>
    <button
      @click="goBack"
      class="text-white bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
    >
      Go Back to Todos
    </button>
  </div>
</template>
