<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center p-6">
    <h1 class="text-4xl font-bold">404</h1>
    <p class="mt-2 text-sm text-neutral-600">Page not found.</p>
    <RouterLink
      to="/"
      class="mt-4 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
    >
      Back to home
    </RouterLink>
  </main>
</template>
