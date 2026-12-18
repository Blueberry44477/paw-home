import { describe, expect, it } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { mount } from '@vue/test-utils'

import { useApplicationsStore } from '@/entities/application'
import { useFavoritesStore } from '@/features/toggle-favorite'

import { AppHeader } from '../..'

async function mountHeader(initialPath = '/') {
  const pinia = createPinia()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/breeds', component: { template: '<div />' } },
      { path: '/pets', component: { template: '<div />' } },
      { path: '/favorites', component: { template: '<div />' } },
      { path: '/applications', component: { template: '<div />' } },
    ],
  })

  await router.push(initialPath)
  await router.isReady()

  const wrapper = mount(AppHeader, {
    global: {
      plugins: [pinia, router],
    },
  })

  return { wrapper, pinia, router }
}

describe('AppHeader', () => {
  it('renders brand, navigation links, and live store counters', async () => {
    const { wrapper } = await mountHeader('/favorites')

    const favoritesStore = useFavoritesStore()
    const applicationsStore = useApplicationsStore()
    favoritesStore.addFavorite('breed-1')
    favoritesStore.addFavorite('breed-2')

    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('PawHome')
    expect(wrapper.text()).toContain('Breeds')
    expect(wrapper.text()).toContain('Adoption Pets')
    expect(wrapper.text()).toContain('Favorites')
    expect(wrapper.text()).toContain('Applications')
    expect(wrapper.text()).toContain(String(favoritesStore.favoritesCount))
    expect(wrapper.text()).toContain(String(applicationsStore.applicationsCount))

    const activeLink = wrapper.get('nav[aria-label="Main navigation"] a[aria-current="page"]')
    expect(activeLink.text()).toContain('Favorites')
  })

  it('uses identical 48px touch targets for mobile theme and menu buttons', async () => {
    const { wrapper } = await mountHeader('/')

    const themeButton = wrapper.get('button[aria-label*="theme"]')
    const menuButton = wrapper.get('button[aria-controls="mobile-nav"]')

    expect(themeButton.classes()).toContain('size-12')
    expect(menuButton.classes()).toContain('size-12')
  })

  it('renders floating overlay mobile menu with 48px links and closes on backdrop, Escape, and route change', async () => {
    const { wrapper, router } = await mountHeader('/')

    expect(wrapper.find('#mobile-nav').exists()).toBe(false)

    const toggleButton = wrapper.get('button[aria-controls="mobile-nav"]')
    await toggleButton.trigger('click')

    const mobileNav = wrapper.get('#mobile-nav')
    expect(mobileNav.classes()).toContain('absolute')
    expect(toggleButton.attributes('aria-expanded')).toBe('true')

    const mobileLinks = mobileNav.findAll('a')
    expect(mobileLinks).toHaveLength(4)
    for (const link of mobileLinks) {
      expect(link.classes()).toContain('min-h-12')
    }

    // Backdrop click closes menu
    await wrapper.get('[data-test="mobile-nav-backdrop"]').trigger('click')
    expect(wrapper.find('#mobile-nav').exists()).toBe(false)

    // Escape key closes menu
    await toggleButton.trigger('click')
    expect(wrapper.find('#mobile-nav').exists()).toBe(true)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('#mobile-nav').exists()).toBe(false)

    // Route change closes menu
    await toggleButton.trigger('click')
    await router.push('/pets')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('#mobile-nav').exists()).toBe(false)
  })
})
