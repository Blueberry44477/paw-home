<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { Moon, Sun } from '@lucide/vue'
import { useThemeStore } from '../model/theme.store'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)
const { toggleTheme } = themeStore
</script>

<template>
  <button
    type="button"
    class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-900 transition hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500/40 dark:border-white/10 dark:bg-stone-900 dark:text-stone-50 dark:hover:bg-stone-800"
    :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="isDark ? 'Light theme' : 'Dark theme'"
    @click="toggleTheme"
  >
    <Sun v-if="isDark" class="h-4 w-4 text-amber-400" />
    <Moon v-else class="h-4 w-4 text-orange-600" />
    <span class="hidden sm:inline">{{ isDark ? 'Light' : 'Dark' }}</span>
  </button>
</template>
