import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Note from '../pages/Note.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/note/:id', name: 'Note', component: Note, props: true },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
