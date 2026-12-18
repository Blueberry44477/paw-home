<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { Moon, Sun } from '@lucide/vue'

import { Button } from '@/shared/ui/button'

import { useThemeStore } from '../model/theme.store'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)
const { toggleTheme } = themeStore
</script>

<template>
  <Button
    type="button"
    variant="outline"
    size="icon"
    class="size-12 rounded-xl md:h-9 md:w-auto md:rounded-md md:px-3"
    :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="isDark ? 'Light theme' : 'Dark theme'"
    @click="toggleTheme"
  >
    <Sun v-if="isDark" class="size-5 text-primary md:size-4" aria-hidden="true" />
    <Moon v-else class="size-5 text-primary md:size-4" aria-hidden="true" />
    <span class="hidden md:inline">{{ isDark ? 'Light' : 'Dark' }}</span>
  </Button>
</template>
