<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { Moon, Sun } from '@lucide/vue'
import { useThemeStore } from '../model/theme.store'
import { Button } from '@/shared/ui/button'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)
const { toggleTheme } = themeStore
</script>

<template>
  <Button
    type="button"
    variant="outline"
    size="sm"
    :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="isDark ? 'Light theme' : 'Dark theme'"
    @click="toggleTheme"
  >
    <Sun v-if="isDark" class="size-4 text-primary" aria-hidden="true" />
    <Moon v-else class="size-4 text-primary" aria-hidden="true" />
    <span class="hidden sm:inline">{{ isDark ? 'Light' : 'Dark' }}</span>
  </Button>
</template>
