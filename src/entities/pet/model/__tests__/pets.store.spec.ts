import { createApp, nextTick } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'

import { usePetsStore } from '../pets.store'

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

describe('usePetsStore', () => {
  let storage: Storage

  beforeEach(() => {
    storage = createMemoryStorage()
    mountPinia(storage)
  })

  it('seeds initial pets and computes counts', () => {
    const store = usePetsStore()

    expect(store.petsCount).toBe(3)
    expect(store.availableCount).toBe(2)
  })

  it('creates, updates, and deletes pets and persists to storage', async () => {
    const store = usePetsStore()

    const created = store.createPet({
      name: 'Charlie',
      breed: 'Border Collie',
      age: '1 year',
      city: 'Kharkiv',
      status: 'available',
      notes: 'Energetic and loves fetch.',
    })

    expect(store.pets[0]?.id).toBe(created.id)
    expect(store.petsCount).toBe(4)

    const updated = store.updatePet(created.id, { status: 'pending', city: 'Dnipro' })
    expect(updated?.status).toBe('pending')
    expect(store.getPetById(created.id)?.city).toBe('Dnipro')

    await nextTick()
    expect(storage.getItem('paw-home:pets')).toContain('Charlie')

    mountPinia(storage)
    const rehydrated = usePetsStore()
    expect(rehydrated.getPetById(created.id)?.name).toBe('Charlie')

    expect(rehydrated.deletePet(created.id)).toBe(true)
    expect(rehydrated.getPetById(created.id)).toBeUndefined()
  })
})
