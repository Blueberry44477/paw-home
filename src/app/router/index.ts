import { createRouter, createWebHashHistory } from 'vue-router'

import { BreedsPage } from '@/pages/breeds'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/breeds',
      alias: '/',
      name: 'breeds',
      component: BreedsPage,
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
      path: '/applications',
      name: 'applications',
      component: () => import('@/pages/applications').then((m) => m.ApplicationsPage),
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
