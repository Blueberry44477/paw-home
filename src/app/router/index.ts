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
      path: '/breeds/:id',
      name: 'breed-details',
      component: () => import('@/pages/breed-details').then((m) => m.BreedDetailsPage),
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('@/pages/favorites').then((m) => m.FavoritesPage),
    },
    {
      path: '/pets',
      name: 'pets',
      component: () => import('@/pages/pets').then((m) => m.PetsPage),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
    },
  ],
})

export default router
