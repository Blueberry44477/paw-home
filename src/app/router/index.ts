import { createRouter, createWebHashHistory } from 'vue-router'

import { BreedsPage } from '@/pages/breeds'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const APP_TITLE = 'PawHome'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/breeds',
      alias: '/',
      name: 'breeds',
      component: BreedsPage,
      meta: { title: 'Breeds Catalog' },
    },
    {
      path: '/breeds/:id',
      name: 'breed-details',
      component: () => import('@/pages/breed-details').then((m) => m.BreedDetailsPage),
      meta: { title: 'Breed Details' },
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('@/pages/favorites').then((m) => m.FavoritesPage),
      meta: { title: 'Favorites' },
    },
    {
      path: '/applications',
      name: 'applications',
      component: () => import('@/pages/applications').then((m) => m.ApplicationsPage),
      meta: { title: 'Adoption Applications' },
    },
    {
      path: '/pets',
      name: 'pets',
      component: () => import('@/pages/pets').then((m) => m.PetsPage),
      meta: { title: 'Adoption Pets' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
      meta: { title: 'Page Not Found' },
    },
  ],
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_TITLE}` : APP_TITLE
})

export default router
