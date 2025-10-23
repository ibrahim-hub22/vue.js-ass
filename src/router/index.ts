// src/router/index.ts
import type { RouteRecordRaw } from 'vue-router'
import { createRouter, createWebHistory } from 'vue-router'
import TodoListPage from '../pages/TodoListPage.vue'
import TodoDetailPage from '../pages/TodoDetailPage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/todos', // same as Navigate to /todos
  },
  {
    path: '/todos',
    name: 'TodoList',
    component: TodoListPage,
  },
  {
    path: '/todos/:id',
    name: 'TodoDetail',
    component: TodoDetailPage,
    props: true, // allows :id to be passed as prop
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
