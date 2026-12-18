import { createApp, nextTick, ref } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { defineStore, setActivePinia } from 'pinia'

import { createAppPinia } from '@/app/providers'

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

function mountPinia() {
  const app = createApp({})
  const pinia = createAppPinia()
  app.use(pinia)
  setActivePinia(pinia)
  return pinia
}

describe('pinia persistence', () => {
  let storage: Storage

  beforeEach(() => {
    storage = createMemoryStorage()
    Object.defineProperty(window, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true,
    })
  })

  it('persists and restores only picked state fields', async () => {
    const useSampleStore = defineStore(
      'sample',
      () => {
        const saved = ref<string[]>([])
        const transient = ref(false)
        return { saved, transient }
      },
      { persist: { pick: ['saved'] } },
    )

    mountPinia()
    const firstInstance = useSampleStore()
    firstInstance.saved = ['golden-retriever']
    firstInstance.transient = true
    await nextTick()

    const raw = storage.getItem('paw-home:sample')
    expect(raw).toBe(JSON.stringify({ saved: ['golden-retriever'] }))

    mountPinia()
    const restoredInstance = useSampleStore()
    expect(restoredInstance.saved).toEqual(['golden-retriever'])
    expect(restoredInstance.transient).toBe(false)
  })
})
