import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'pawhome:theme'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'

  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<ThemeMode>(getInitialTheme())
  const isDark = computed(() => theme.value === 'dark')

  function applyTheme(mode: ThemeMode): void {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }

  function setTheme(mode: ThemeMode): void {
    theme.value = mode
  }

  function toggleTheme(): void {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  watch(
    theme,
    (next) => {
      applyTheme(next)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, next)
      }
    },
    { immediate: true }
  )

  return { theme, isDark, setTheme, toggleTheme }
})
