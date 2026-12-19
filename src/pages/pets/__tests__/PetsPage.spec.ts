import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { usePetsStore } from '@/entities/pet'

import { PetsPage } from '..'

vi.mock('vue-sonner', () => ({
  toast: Object.assign(vi.fn<() => void>(), {
    success: vi.fn<() => void>(),
    error: vi.fn<() => void>(),
  }),
}))

async function mountPage(path = '/pets') {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/pets', component: PetsPage },
      { path: '/applications', component: { template: '<div />' } },
    ],
  })
  await router.push(path)
  await router.isReady()

  const wrapper = mount(PetsPage, {
    global: { plugins: [pinia, router] },
    attachTo: document.body,
  })
  return { wrapper, router, store: usePetsStore() }
}

const petNames = (wrapper: Awaited<ReturnType<typeof mountPage>>['wrapper']) =>
  wrapper
    .findAll('[data-test="pet-item"]')
    .map((item) => item.find('h3, [data-slot="card-title"]').text())

function bodyButton(text: string): HTMLButtonElement {
  const button = [...document.body.querySelectorAll('button')].find(
    (element) => element.textContent?.trim() === text,
  )
  if (!button) throw new Error(`Button "${text}" not found`)
  return button
}

describe('PetsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('lists seeded pets and filters them by status through the URL', async () => {
    const { wrapper, router } = await mountPage()

    expect(petNames(wrapper)).toEqual(['Milo', 'Luna', 'Biscuit'])

    const pendingButton = wrapper.findAll('button').find((b) => b.text().startsWith('Pending'))!
    expect(pendingButton.text()).toContain('1')
    await pendingButton.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.status).toBe('pending')
    expect(pendingButton.attributes('aria-pressed')).toBe('true')
    expect(petNames(wrapper)).toEqual(['Biscuit'])
  })

  it('restores the filter from the URL and ignores unknown values', async () => {
    const pending = await mountPage('/pets?status=pending')
    expect(petNames(pending.wrapper)).toEqual(['Biscuit'])
    pending.wrapper.unmount()

    const unknown = await mountPage('/pets?status=sold')
    expect(petNames(unknown.wrapper)).toHaveLength(3)
  })

  it('links "Apply to Adopt" to the application form with the pet as target', async () => {
    const { wrapper } = await mountPage()

    const link = wrapper.get('[data-test="pet-item"] a')
    expect(link.text()).toBe('Apply to Adopt')
    const href = new URL(link.attributes('href')!, 'http://localhost')
    expect(href.pathname).toBe('/applications')
    expect(href.searchParams.get('target')).toBe('Milo (Golden Retriever)')
  })

  it('shows an empty state when there are no listings', async () => {
    const { wrapper, store } = await mountPage()
    store.pets = []
    await flushPromises()

    expect(wrapper.text()).toContain('No pets listed yet')
    expect(wrapper.find('[role="group"]').exists()).toBe(false)
  })

  it('deletes a pet only after confirming in the dialog', async () => {
    const { wrapper, store } = await mountPage()

    await wrapper.get('[aria-label="Delete Milo"]').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Delete Milo?')

    bodyButton('Delete').click()
    await vi.waitFor(() => expect(store.getPetById('pet-seed-1')).toBeUndefined())
    expect(toast).toHaveBeenCalledWith('Listing deleted', { description: 'Milo' })
  })

  it('adds a pet through the form dialog', async () => {
    const { wrapper, store } = await mountPage()

    await wrapper
      .findAll('button')
      .find((b) => b.text() === 'Add a pet')!
      .trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Create a listing')

    const values: Record<string, string> = {
      name: 'Charlie',
      breed: 'Border Collie',
      age: '1 year',
      city: 'Kharkiv',
    }
    for (const [field, value] of Object.entries(values)) {
      const input = document.body.querySelector<HTMLInputElement>(`[name="${field}"]`)!
      input.value = value
      input.dispatchEvent(new Event('input'))
    }
    bodyButton('Create listing').click()

    await vi.waitFor(() => expect(store.pets[0]?.name).toBe('Charlie'), { timeout: 2000 })
    await vi.waitFor(() => expect(document.body.textContent).not.toContain('Create a listing'))
    expect(petNames(wrapper)[0]).toBe('Charlie')
  })
})
