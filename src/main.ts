import { createApp } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query' // Vue version of React Query
import App from './App.vue'
import router from './router'

import './index.css'

const app = createApp(App)

app.use(VueQueryPlugin)
app.use(router)
app.mount('#app')
