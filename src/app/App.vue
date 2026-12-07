<script setup lang="ts">
import { RouterView } from 'vue-router'
import 'vue-sonner/style.css'

import { Toaster } from '@/shared/ui/sonner'
</script>

<template>
  <RouterView />
  <Toaster position="top-right" rich-colors />
</template>
