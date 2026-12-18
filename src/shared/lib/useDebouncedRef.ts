import { onScopeDispose, readonly, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

export const DEFAULT_DEBOUNCE_MS = 300

/**
 * Returns a read-only copy of `source` that updates only after the source
 * has stopped changing for `delay` ms. Use it to avoid a request on every keystroke.
 */
export function useDebouncedRef<T>(
  source: MaybeRefOrGetter<T>,
  delay: number = DEFAULT_DEBOUNCE_MS,
): Readonly<Ref<T>> {
  const debounced = ref(toValue(source)) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel(): void {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  watch(
    () => toValue(source),
    (value) => {
      cancel()
      timer = setTimeout(() => {
        timer = undefined
        debounced.value = value
      }, delay)
    },
  )

  onScopeDispose(cancel)

  return readonly(debounced) as Readonly<Ref<T>>
}
