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
      <div class="p-6 text-lg">Loading...</div>
    </template>

    <template v-else-if="isError || !todo">
      <div class="p-6 text-red-500">Error loading todo</div>
    </template>

    <template v-else>
      <h1 class="text-2xl font-bold mb-4">Todo Detail</h1>
      <div class="bg-white shadow-md rounded p-4 border">
        <p><span class="font-semibold">ID:</span> {{ todo.id }}</p>
        <p><span class="font-semibold">Title:</span> {{ todo.title }}</p>
        <p>
          <span class="font-semibold">Status:</span>
          <span v-if="todo.completed"> ✅ Completed</span>
          <span v-else> ❌ Not completed</span>
        </p>
      </div>

      <button
        @click="router.back()"
        class="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        ← Back to List
      </button>
    </template>
  </div>
</template>
