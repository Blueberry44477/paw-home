import { defineComponent, h, nextTick, type WritableComputedRef } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { describe, expect, it } from 'vitest'

import { useQuerySync } from '../useQuerySync'

interface Bindings {
  search: WritableComputedRef<string>
  page: WritableComputedRef<number>
}

async function setup(initialUrl: string): Promise<{ router: Router; bindings: Bindings }> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/breeds', component: { render: () => null } }],
  })
  await router.push(initialUrl)

  let bindings!: Bindings
  const Host = defineComponent({
    setup() {
      bindings = {
        search: useQuerySync('q', ''),
        page: useQuerySync('page', 1, { history: 'push' }),
      }
      return () => h('div')
    },
  })

  mount(Host, { global: { plugins: [router] } })
  return { router, bindings }
}

async function settle(): Promise<void> {
  await nextTick()
  await flushPromises()
}

describe('useQuerySync', () => {
  it('reads params from the URL and parses numbers', async () => {
    const { bindings } = await setup('/breeds?q=terrier&page=3')

    expect(bindings.search.value).toBe('terrier')
    expect(bindings.page.value).toBe(3)
  })

  it('falls back to defaults for missing or invalid params', async () => {
    const { bindings } = await setup('/breeds?page=abc')

    expect(bindings.search.value).toBe('')
    expect(bindings.page.value).toBe(1)
  })

  it('writes values to the URL and drops values equal to the default', async () => {
    const { router, bindings } = await setup('/breeds?q=terrier&page=3')

    bindings.search.value = 'hound'
    await settle()
    expect(router.currentRoute.value.query).toEqual({ q: 'hound', page: '3' })

    bindings.page.value = 1
    await settle()
    expect(router.currentRoute.value.query).toEqual({ q: 'hound' })
  })

  it('merges several updates made in the same tick into one navigation', async () => {
    const { router, bindings } = await setup('/breeds?page=4')

    bindings.search.value = 'retriever'
    bindings.page.value = 1
    await settle()

    expect(router.currentRoute.value.fullPath).toBe('/breeds?q=retriever')
  })

  it('pushes a history entry for push params so Back restores them', async () => {
    const { router, bindings } = await setup('/breeds')

    bindings.page.value = 2
    await settle()
    expect(bindings.page.value).toBe(2)

    router.back()
    await settle()
    await new Promise((resolve) => setTimeout(resolve, 0))
    await settle()

    expect(bindings.page.value).toBe(1)
  })
})
