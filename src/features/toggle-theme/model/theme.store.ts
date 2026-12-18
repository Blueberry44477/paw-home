import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<ThemeMode>(getSystemTheme())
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

  watch(theme, applyTheme, { immediate: true })

  return { theme, isDark, setTheme, toggleTheme }
}, {
  persist: {
    pick: ['theme']
  },
})
