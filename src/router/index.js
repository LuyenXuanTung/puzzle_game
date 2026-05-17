import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'MainMenu',
    component: () => import('@/views/MainMenu.vue'),
    meta: { title: 'Escape the Shadows' }
  },
  {
    path: '/play',
    name: 'GameView',
    component: () => import('@/views/GameView.vue'),
    meta: { title: 'Playing — Escape the Shadows' }
  },
  {
    path: '/levels',
    name: 'LevelSelect',
    component: () => import('@/views/LevelSelect.vue'),
    meta: { title: 'Select Level — Escape the Shadows' }
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Update document title on navigation
router.afterEach((to) => {
  document.title = to.meta.title || 'Escape the Shadows'
})

export default router
