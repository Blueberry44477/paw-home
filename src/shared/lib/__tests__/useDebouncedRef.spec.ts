import { effectScope, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDebouncedRef } from '../useDebouncedRef'

describe('useDebouncedRef', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts with the current source value', () => {
    const source = ref('lab')
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(source, 300))!

    expect(debounced.value).toBe('lab')
    scope.stop()
  })

  it('updates only after the source stops changing for the delay', async () => {
    const source = ref('')
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(source, 300))!

    source.value = 'b'
    await nextTick()
    vi.advanceTimersByTime(200)
    source.value = 'be'
    await nextTick()
    vi.advanceTimersByTime(200)
    source.value = 'bea'
    await nextTick()

    vi.advanceTimersByTime(299)
    expect(debounced.value).toBe('')

    vi.advanceTimersByTime(1)
    expect(debounced.value).toBe('bea')
    scope.stop()
  })

  it('works with a getter source', async () => {
    const source = ref(1)
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(() => source.value * 2, 100))!

    source.value = 5
    await nextTick()
    vi.advanceTimersByTime(100)

    expect(debounced.value).toBe(10)
    scope.stop()
  })

  it('drops a pending update when the scope is disposed', async () => {
    const source = ref('a')
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(source, 300))!

    source.value = 'ab'
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(300)

    expect(debounced.value).toBe('a')
  })
})
