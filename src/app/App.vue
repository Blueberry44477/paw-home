<script setup lang="ts">
import { RouterView } from 'vue-router'
import 'vue-sonner/style.css'

import { Toaster } from '@/shared/ui/sonner'
import { AppHeader } from '@/widgets/header'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <AppHeader />

    <div class="flex-1">
      <RouterView v-slot="{ Component, route }">
        <Transition
          mode="out-in"
          enter-active-class="transition-opacity duration-150 ease-out"
          enter-from-class="opacity-0"
          leave-active-class="transition-opacity duration-100 ease-in"
          leave-to-class="opacity-0"
        >
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </div>

    <footer class="border-t border-border bg-card/60">
      <div
        class="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="font-medium text-foreground">PawHome · Pet Adoption</p>
        <p>Powered by Dog API v2</p>
      </div>
    </footer>

    <Toaster position="top-right" rich-colors />
  </div>
</template>
