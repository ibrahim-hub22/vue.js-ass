<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import axios from 'axios'
import type { ITodo } from '@/types'

const route = useRoute()
const router = useRouter()

// route.params.id can be string | string[] | undefined
const id = computed(() => {
  const raw = route.params.id
  if (!raw) return null
  return Array.isArray(raw) ? raw[0] : raw
})

// Query: fetch a single todo by id
const {
  data: todo,
  isLoading,
  isError,
} = useQuery<ITodo>({
  queryKey: computed(() => ['todo', id.value]),
  queryFn: async () => {
    // id.value should be a string, guard just in case
    if (!id.value) throw new Error('No id provided')
    const res = await axios.get<ITodo>(`https://jsonplaceholder.typicode.com/todos/${id.value}`)
    return res.data
  },
  enabled: computed(() => !!id.value),
})
</script>

<template>
  <div class="p-6 max-w-xl mx-auto">
    <template v-if="isLoading">
      <div class="p-6 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-lg">Loading...</p>
      </div>
    </template>

    <template v-else-if="isError || !todo">
      <div class="p-6 text-center text-red-600 bg-red-50 rounded-lg">
        <p>Error loading todo. Please try again.</p>
      </div>
    </template>

    <template v-else>
      <h1 class="text-2xl font-bold mb-6 text-gray-900">Todo Detail</h1>
      <div class="bg-white shadow-lg rounded-lg p-6 border border-gray-200">
        <div class="space-y-4">
          <div>
            <span class="font-semibold text-gray-700">ID:</span>
            <span class="ml-2 text-gray-900">{{ todo.id }}</span>
          </div>
          <div>
            <span class="font-semibold text-gray-700">Title:</span>
            <p class="mt-1 text-gray-900">{{ todo.title }}</p>
          </div>
          <div>
            <span class="font-semibold text-gray-700">Status:</span>
            <span 
              v-if="todo.completed" 
              class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
            >
              ✅ Completed
            </span>
            <span 
              v-else 
              class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
            >
              ❌ Not completed
            </span>
          </div>
        </div>
      </div>

      <button
        @click="router.back()"
        class="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        ← Back to List
      </button>
    </template>
  </div>
</template>
