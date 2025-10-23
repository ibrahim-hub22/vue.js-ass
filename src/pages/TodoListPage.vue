<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import axios from 'axios'
import { RouterLink } from 'vue-router'

import type { ITodo } from '@/types'
import TodoForm from '@/components/TodoFrom.vue'
import DeleteModal from '@/components/DeleteModal.vue'
import { getCachedTodos, setCachedTodos } from '@/utils/localCache' // you named it localCache

import { Plus, X, SquarePen, Trash2, Check } from 'lucide-vue-next'

/* ----- reactive state ----- */
const page = ref<number>(1)
const search = ref<string>('')
const status = ref<'all' | 'completed' | 'incomplete'>('all')

const isCreating = ref<boolean>(false)
const editingTodo = ref<ITodo | null>(null) // nullable
const todoToDeleteId = ref<number | null>(null) // store id only to avoid object null checks

const itemsPerPage = 10
const queryClient = useQueryClient()

/* ----- fetch todos (vue-query) ----- */
const {
  data: todosDataRef,
  isLoading,
  isError,
} = useQuery<ITodo[]>({
  queryKey: ['todos'],
  queryFn: async (): Promise<ITodo[]> => {
    const cached = await getCachedTodos<ITodo[]>()
    if (cached) return cached

    const res = await axios.get<ITodo[]>('https://jsonplaceholder.typicode.com/todos')
    const data = res.data.slice(0, 50)
    await setCachedTodos(data)
    return data
  },
})

/* computed wrapper (safe, always array in template) */
const todos = computed<ITodo[]>(() => todosDataRef.value ?? [])

/* ----- mutations ----- */
const createTodoMutation = useMutation<ITodo, Error, Omit<ITodo, 'id'>>({
  mutationFn: async (newTodo) => {
    const todoWithMeta: ITodo = {
      ...newTodo,
      id: Date.now(),
      isLocal: true,
      userId: newTodo.userId ?? 1,
    }
    const cached = (await getCachedTodos<ITodo[]>()) || []
    await setCachedTodos([...cached, todoWithMeta])
    return todoWithMeta
  },
  onSuccess: async (newTodo) => {
    const prev = (await getCachedTodos<ITodo[]>()) || []
    const updated = [newTodo, ...prev]
    await setCachedTodos(updated)
    queryClient.invalidateQueries({ queryKey: ['todos'] })
    isCreating.value = false
  },
})

const updateTodoMutation = useMutation<ITodo, Error, ITodo>({
  mutationFn: async (updatedTodo) => {
    const res = await axios.put<ITodo>(
      `https://jsonplaceholder.typicode.com/todos/${updatedTodo.id}`,
      updatedTodo,
    )
    return res.data
  },
  onSuccess: async (updatedTodo) => {
    const cached = (await getCachedTodos<ITodo[]>()) || []
    const newTodos = (cached || []).map((t) => (t.id === updatedTodo.id ? updatedTodo : t))
    await setCachedTodos(newTodos)
    queryClient.invalidateQueries({ queryKey: ['todos'] })
    editingTodo.value = null
  },
})

const deleteTodoMutation = useMutation<number, Error, number>({
  mutationFn: async (id) => {
    await axios.delete(`https://jsonplaceholder.typicode.com/todos/${id}`)
    return id
  },
  onSuccess: async (deletedId) => {
    const cached = (await getCachedTodos<ITodo[]>()) || []
    const remaining = (cached || []).filter((t) => t.id !== deletedId)
    await setCachedTodos(remaining)
    queryClient.invalidateQueries({ queryKey: ['todos'] })
    todoToDeleteId.value = null
  },
})

/* ----- derived values ----- */
const filteredTodos = computed(() => {
  return todos.value.filter((todo) => {
    const matchesSearch = todo.title.toLowerCase().includes(search.value.toLowerCase())
    const matchesStatus =
      status.value === 'all'
        ? true
        : status.value === 'completed'
          ? todo.completed
          : !todo.completed
    return matchesSearch && matchesStatus
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredTodos.value.length / itemsPerPage)))
const startIndex = computed(() => (page.value - 1) * itemsPerPage)
const currentTodos = computed(() =>
  filteredTodos.value.slice(startIndex.value, startIndex.value + itemsPerPage),
)

/* ----- methods used by template (NO inline heavy expressions in template) ----- */

function openCreateModal() {
  isCreating.value = true
}

function cancelCreate() {
  isCreating.value = false
}

function handleCreate(data: Omit<ITodo, 'id'>) {
  createTodoMutation.mutate(data)
}

function startEdit(todo: ITodo) {
  editingTodo.value = todo
}

function cancelEdit() {
  editingTodo.value = null
}

/* Called by TodoForm when editing — do the merge here (in script) */
function submitUpdate(data: Omit<ITodo, 'id'>) {
  const base = editingTodo.value
  if (!base) return
  const payload: ITodo = { ...base, ...data }
  updateTodoMutation.mutate(payload)
}

/* Delete flow */
function confirmDelete(todo: ITodo) {
  todoToDeleteId.value = todo.id
}

function cancelDelete() {
  todoToDeleteId.value = null
}

function performDelete() {
  if (todoToDeleteId.value == null) return
  deleteTodoMutation.mutate(todoToDeleteId.value)
}

/* Pagination helpers */
function prevPage() {
  page.value = Math.max(page.value - 1, 1)
}
function nextPage() {
  page.value = Math.min(page.value + 1, totalPages.value || 1)
}
</script>

<template>
  <div class="p-6 max-w-2xl mx-auto">
    <h1 class="text-3xl font-bold mb-4 text-center">Ibrahim's Todos</h1>

    <div class="flex w-full justify-end">
      <button
        @click="openCreateModal"
        class="flex justify-end mb-4 px-4 py-2 bg-green-600 text-white rounded gap-1 hover:bg-green-800 hover:scale-90 transition-all duration-300 ease-in"
      >
        <Plus />
        Add Todo
      </button>
    </div>

    <!-- Loading / Error -->
    <div v-if="isLoading" class="p-6 text-center">Loading todos...</div>
    <div v-else-if="isError" class="p-6 text-center text-red-600">Error loading todos.</div>

    <!-- Create Modal -->
    <div v-if="isCreating">
      <div class="fixed inset-0 bg-black opacity-30 backdrop-blur-lg z-40" @click="cancelCreate" />
      <div class="fixed inset-0 flex justify-center items-center z-50">
        <div class="bg-white p-6 rounded-lg shadow max-w-md w-full relative" @click.stop>
          <h2 class="text-lg font-semibold mb-2">Create New Todo</h2>
          <TodoForm :onSubmit="handleCreate" :onCancel="cancelCreate" />
        </div>
      </div>
    </div>

    <!-- Search + Filter -->
    <div class="flex flex-col md:flex-row md:items-center gap-4 mb-6">
      <input
        type="text"
        placeholder="Search by title..."
        v-model="search"
        @input="page = 1"
        class="w-full md:w-1/2 px-3 py-2 border rounded flex-1"
      />

      <select
        v-model="status"
        @change="page = 1"
        class="w-full md:w-1/3 px-3 py-2 border rounded flex-1"
      >
        <option value="all">All</option>
        <option value="completed">Completed</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </div>

    <!-- Todos List -->
    <ul class="space-y-4 mb-6">
      <li
        v-for="todo in currentTodos"
        :key="todo.id"
        :class="[
          'border p-4 rounded shadow hover:shadow-md transition',
          todo.completed
            ? 'bg-green-100 text-green-800 border-green-200'
            : 'bg-yellow-100 text-yellow-800 border-yellow-200',
        ]"
      >
        <div class="flex justify-between">
          <RouterLink
            :to="`/todos/${todo.id}`"
            class="block text-lg font-medium hover:underline flex-1"
          >
            {{ todo.title }}
          </RouterLink>

          <div class="flex gap-3">
            <button @click="startEdit(todo)" aria-label="Edit">
              <SquarePen />
            </button>
            <button @click="confirmDelete(todo)" class="text-red-600" aria-label="Delete">
              <Trash2 />
            </button>
          </div>
        </div>

        <p class="text-sm text-gray-600 flex gap-1 items-center">
          <template v-if="todo.completed">
            <Check class="inline w-4 h-full text-green-500" />
            <span>Completed</span>
          </template>

          <template v-else>
            <X class="inline w-4 h-full text-red-500" />
            <span>Not completed</span>
          </template>
        </p>
      </li>
    </ul>

    <!-- Delete modal -->
    <DeleteModal
      v-if="todoToDeleteId !== null"
      :onCancel="cancelDelete"
      :onConfirm="performDelete"
    />

    <!-- Empty state -->
    <div v-if="currentTodos.length === 0" class="text-gray-500 text-center py-8">
      No todos match your search or filter.
    </div>

    <!-- Pagination -->
    <div class="flex justify-between items-center">
      <button
        @click="prevPage"
        :disabled="page === 1"
        class="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
      >
        ← Previous
      </button>

      <span class="text-sm"> Page {{ page }} of {{ totalPages || 1 }} </span>

      <button
        @click="nextPage"
        :disabled="page === totalPages || totalPages === 0"
        class="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
      >
        Next →
      </button>
    </div>

    <!-- Edit Modal -->
    <div v-if="editingTodo">
      <div class="fixed inset-0 bg-black opacity-30 backdrop-blur-lg z-40" @click="cancelEdit" />
      <div class="fixed inset-0 flex justify-center items-center z-50">
        <div class="bg-white p-6 rounded-lg shadow max-w-md w-full relative" @click.stop>
          <h2 class="text-lg font-semibold mb-2">Edit Todo</h2>
          <TodoForm :initialData="editingTodo" :onSubmit="submitUpdate" :onCancel="cancelEdit" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* keep any page-specific styles here if needed */
</style>
