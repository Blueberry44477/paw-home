import { describe, it, expect } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { mount } from '@vue/test-utils'

import App from '@/app/App.vue'
import { HomePage } from '@/pages/home'

describe('App', () => {
  it('mounts and renders layout shell with home route', async () => {
    const pinia = createPinia()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: HomePage },
        { path: '/breeds', component: { template: '<div />' } },
        { path: '/pets', component: { template: '<div />' } },
        { path: '/favorites', component: { template: '<div />' } },
        { path: '/applications', component: { template: '<div />' } },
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
  })
})
