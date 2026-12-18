import { computed, type WritableComputedRef } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw, type Router } from 'vue-router'

export type QueryHistoryMode = 'push' | 'replace'

export interface UseQuerySyncOptions {
  /**
   * `push` adds a history entry, so Back returns to the previous value (pages).
   * `replace` overwrites the current entry (search typing). Default: `replace`.
   */
  history?: QueryHistoryMode
}

interface PendingUpdate {
  patch: LocationQueryRaw
  history: QueryHistoryMode
}

// Several params set in the same tick (e.g. a new search query and page reset to 1)
// are merged into one navigation; otherwise each call would read the old route
// and overwrite the previous change.
const pendingUpdates = new WeakMap<Router, PendingUpdate>()

function scheduleQueryUpdate(
  router: Router,
  key: string,
  value: string | undefined,
  history: QueryHistoryMode,
): void {
  let pending = pendingUpdates.get(router)

  if (!pending) {
    const created: PendingUpdate = { patch: {}, history }
    pending = created
    pendingUpdates.set(router, created)

    queueMicrotask(() => {
      pendingUpdates.delete(router)
      const query: LocationQueryRaw = { ...router.currentRoute.value.query }

      for (const [name, next] of Object.entries(created.patch)) {
        if (next === undefined) {
          delete query[name]
        } else {
          query[name] = next
        }
      }

      void router[created.history]({ query })
    })
  }

  pending.patch[key] = value
  if (history === 'push') {
    pending.history = 'push'
  }
}

function parseQueryValue<T extends string | number>(raw: unknown, defaultValue: T): T {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== 'string' || value === '') {
    return defaultValue
  }

  if (typeof defaultValue === 'number') {
    const parsed = Number(value)
    return (Number.isFinite(parsed) ? parsed : defaultValue) as T
  }

  return value as T
}

/**
 * Two-way binding between a ref and one `route.query` param.
 * The URL is the single source of truth: reading parses the param (falling back
 * to `defaultValue`), writing navigates. A value equal to the default is removed
 * from the URL to keep links short.
 */
export function useQuerySync(
  key: string,
  defaultValue: number,
  options?: UseQuerySyncOptions,
): WritableComputedRef<number>
export function useQuerySync(
  key: string,
  defaultValue: string,
  options?: UseQuerySyncOptions,
): WritableComputedRef<string>
export function useQuerySync(
  key: string,
  defaultValue: string | number,
  options: UseQuerySyncOptions = {},
): WritableComputedRef<string | number> {
  const route = useRoute()
  const router = useRouter()
  const history = options.history ?? 'replace'

  return computed({
    get: () => parseQueryValue(route.query[key], defaultValue),
    set: (value) => {
      const next = value === defaultValue || value === '' ? undefined : String(value)
      scheduleQueryUpdate(router, key, next, history)
    },
  })
}
