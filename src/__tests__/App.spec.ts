import { describe, it, expect } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { mount } from '@vue/test-utils'

import App from '@/app/App.vue'

describe('App', () => {
  it('mounts and renders layout shell with active route', async () => {
    const pinia = createPinia()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/breeds', alias: '/', component: { template: '<main>Breeds Catalog</main>' } },
        { path: '/pets', component: { template: '<main>Pets</main>' } },
        { path: '/favorites', component: { template: '<main>Favorites</main>' } },
        { path: '/applications', component: { template: '<main>Applications</main>' } },
      ],
    })

    await router.push('/')
    await router.isReady()

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router],
      },
    })

    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.find('footer').exists()).toBe(true)
    expect(wrapper.text()).toContain('PawHome')
    expect(wrapper.text()).toContain('Breeds Catalog')
  })
})
