import { createApp, nextTick } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'

import { useApplicationsStore } from '../applications.store'

function createMemoryStorage(): Storage {
  const data = new Map<string, string>()

  return {
    get length() {
      return data.size
    },
    clear() {
      data.clear()
    },
    getItem(key: string) {
      return data.get(key) ?? null
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null
    },
    removeItem(key: string) {
      data.delete(key)
    },
    setItem(key: string, value: string) {
      data.set(key, String(value))
    },
  }
}

function mountPinia(storage: Storage) {
  const app = createApp({})
  const pinia = createPinia()
  pinia.use(
    createPersistedState({
      key: (id) => `paw-home:${id}`,
      storage,
    }),
  )
  app.use(pinia)
  setActivePinia(pinia)
  return pinia
}

describe('useApplicationsStore', () => {
  let storage: Storage

  beforeEach(() => {
    storage = createMemoryStorage()
    mountPinia(storage)
  })

  it('submits, updates status, persists, and removes applications', async () => {
    const store = useApplicationsStore()
    expect(store.applicationsCount).toBe(1)

    const created = store.submitApplication({
      applicantName: 'Alex Petrenko',
      email: 'alex@example.com',
      phone: '+380501112233',
      target: 'Luna (Pembroke Welsh Corgi)',
      homeType: 'house-with-yard',
      message: 'Experienced dog owner.',
    })

    expect(created.status).toBe('pending')
    expect(store.applications[0]?.id).toBe(created.id)
    expect(store.applicationsCount).toBe(2)

    const updated = store.updateApplicationStatus(created.id, 'approved')
    expect(updated?.status).toBe('approved')

    await nextTick()
    expect(storage.getItem('paw-home:applications')).toContain('Alex Petrenko')

    mountPinia(storage)
    const rehydrated = useApplicationsStore()
    expect(rehydrated.applications[0]?.applicantName).toBe('Alex Petrenko')
    expect(rehydrated.applications[0]?.status).toBe('approved')

    expect(rehydrated.removeApplication(created.id)).toBe(true)
    expect(rehydrated.applicationsCount).toBe(1)
  })
})
