import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { flushPromises, mount } from '@vue/test-utils'

import type { Breed } from '@/entities/breed'
import type { BreedGroup } from '@/entities/breed-group'
import type { PaginationMeta } from '@/shared/api'

import { BreedListWidget } from '../..'

const mockBreeds = ref<Breed[]>([])
const mockPagination = ref<PaginationMeta>({
  currentPage: 1,
  lastPage: 3,
  nextPage: 2,
  totalRecords: 30,
})
const mockLoading = ref(false)
const mockError = ref<string | null>(null)
const mockRetry = vi.fn<() => Promise<void>>(() => Promise.resolve())

const mockGroups = ref<BreedGroup[]>([
  { id: 'g-sporting', name: 'Sporting', breedIds: ['b-1'] },
  { id: 'g-herding', name: 'Herding', breedIds: ['b-2'] },
])

vi.mock('@/entities/breed', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/breed')>()
  return {
    ...actual,
    useBreeds: () => ({
      breeds: mockBreeds,
      pagination: mockPagination,
      loading: mockLoading,
      error: mockError,
      fetchBreeds: vi.fn<() => Promise<void>>(() => Promise.resolve()),
      retry: mockRetry,
    }),
  }
})

vi.mock('@/entities/breed-group', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/breed-group')>()
  return {
    ...actual,
    useBreedGroups: () => ({
      groups: mockGroups,
      loading: ref(false),
      error: ref<string | null>(null),
      fetchGroups: vi.fn<() => Promise<void>>(() => Promise.resolve()),
      retry: vi.fn<() => Promise<void>>(() => Promise.resolve()),
    }),
  }
})

const sampleBreeds: Breed[] = [
  {
    id: 'b-1',
    name: 'Golden Retriever',
    description: 'Friendly companion.',
    lifeExpectancy: { min: 10, max: 12 },
    maleWeight: { min: 29, max: 34 },
    femaleWeight: { min: 25, max: 29 },
    hypoallergenic: false,
    groupId: 'g-sporting',
  },
  {
    id: 'b-2',
    name: 'Pembroke Welsh Corgi',
    description: 'Compact herding breed.',
    lifeExpectancy: { min: 12, max: 15 },
    maleWeight: { min: 11, max: 14 },
    femaleWeight: { min: 10, max: 13 },
    hypoallergenic: true,
    groupId: 'g-herding',
  },
]

async function mountWidget(initialUrl = '/breeds') {
  const pinia = createPinia()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/breeds', name: 'breeds', component: { template: '<div />' } },
      { path: '/breeds/:id', name: 'breed-details', component: { template: '<div />' } },
      { path: '/applications', name: 'applications', component: { template: '<div />' } },
    ],
  })

  await router.push(initialUrl)
  await router.isReady()

  const wrapper = mount(BreedListWidget, {
    global: {
      plugins: [pinia, router],
    },
  })

  return { wrapper, router }
}

describe('BreedListWidget', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    mockBreeds.value = [...sampleBreeds]
    mockPagination.value = { currentPage: 1, lastPage: 3, nextPage: 2, totalRecords: 30 }
    mockLoading.value = false
    mockError.value = null
    mockRetry.mockClear()
  })

  it('renders breed cards with group badges, action links, and pagination', async () => {
    const { wrapper } = await mountWidget()

    expect(wrapper.text()).toContain('Golden Retriever')
    expect(wrapper.text()).toContain('Sporting')
    expect(wrapper.text()).toContain('Pembroke Welsh Corgi')
    expect(wrapper.text()).toContain('Herding')
    expect(wrapper.text()).toContain('Showing 1–2 of 30 breeds')
    expect(wrapper.find('nav[aria-label="Pagination"]').exists()).toBe(true)
  })

  it('shows loading skeletons when loading is true', async () => {
    mockLoading.value = true
    const { wrapper } = await mountWidget()

    expect(wrapper.find('[data-test="breeds-loading"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Golden Retriever')
  })

  it('shows ErrorState and triggers retry on click', async () => {
    mockError.value = 'Network failed'
    const { wrapper } = await mountWidget()

    expect(wrapper.get('[role="alert"]').text()).toContain('Network failed')
    await wrapper.get('[role="alert"] button').trigger('click')
    expect(mockRetry).toHaveBeenCalledTimes(1)
  })

  it('filters breeds from URL query params and resets filters from EmptyState', async () => {
    const { wrapper, router } = await mountWidget('/breeds?q=nonexistent&group=g-herding')

    expect(wrapper.text()).toContain('No breeds match your filters')

    const resetButton = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Reset filters'))
    expect(resetButton).toBeDefined()
    await resetButton!.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query).toEqual({})
    expect(wrapper.text()).toContain('Golden Retriever')
  })

  it('syncs pagination changes to route.query', async () => {
    const { wrapper, router } = await mountWidget('/breeds')

    await wrapper.get('button[aria-label="Next page"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.page).toBe('2')
  })
})
