import { createRouter, createWebHashHistory } from 'vue-router'

import { HomePage } from '@/pages/home'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('@/pages/favorites').then((m) => m.FavoritesPage),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
    },
  ],
})

export default router
