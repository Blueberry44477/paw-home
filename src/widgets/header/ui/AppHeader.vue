<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { FileText, Heart, Menu, PawPrint, Search, X } from '@lucide/vue'

import { useApplicationsStore } from '@/entities/application'
import { useFavoritesStore } from '@/features/toggle-favorite'
import { ThemeToggleButton } from '@/features/toggle-theme'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'

const route = useRoute()
const favoritesStore = useFavoritesStore()
const applicationsStore = useApplicationsStore()

const { favoritesCount } = storeToRefs(favoritesStore)
const { applicationsCount } = storeToRefs(applicationsStore)

const isMobileMenuOpen = ref(false)
const DESKTOP_BREAKPOINT_PX = 768

interface NavItem {
  label: string
  to: string
  icon: typeof PawPrint
  badge?: number
  isActive: boolean
}

const navItems = computed<NavItem[]>(() => [
  {
    label: 'Breeds',
    to: '/breeds',
    icon: Search,
    isActive: route.path === '/' || route.path.startsWith('/breeds'),
  },
  {
    label: 'Adoption Pets',
    to: '/pets',
    icon: PawPrint,
    isActive: route.path.startsWith('/pets'),
  },
  {
    label: 'Favorites',
    to: '/favorites',
    icon: Heart,
    badge: favoritesCount.value,
    isActive: route.path.startsWith('/favorites'),
  },
  {
    label: 'Applications',
    to: '/applications',
    icon: FileText,
    badge: applicationsCount.value,
    isActive: route.path.startsWith('/applications'),
  },
])

function toggleMobileMenu(): void {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

function closeMobileMenu(): void {
  isMobileMenuOpen.value = false
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    closeMobileMenu()
  }
}

function handleResize(): void {
  if (typeof window !== 'undefined' && window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
    closeMobileMenu()
  }
}

function lockBodyScroll(locked: boolean): void {
  if (typeof document === 'undefined') return
  document.body.style.overflow = locked ? 'hidden' : ''
}

watch(isMobileMenuOpen, (open) => {
  lockBodyScroll(open)

  if (typeof window === 'undefined') return
  if (open) {
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('resize', handleResize)
  } else {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', handleResize)
  }
})

watch(
  () => route.fullPath,
  () => {
    closeMobileMenu()
  },
)

onUnmounted(() => {
  lockBodyScroll(false)
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', handleResize)
  }
})
</script>

<template>
  <header class="sticky top-0 z-40">
    <div
      class="relative z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85"
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <!-- Brand (≥ 48px touch height) -->
        <RouterLink
          to="/"
          class="flex min-h-12 shrink-0 items-center gap-2.5 rounded-xl pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          @click="closeMobileMenu"
        >
          <span
            class="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs"
          >
            <PawPrint class="size-5" aria-hidden="true" />
          </span>
          <span class="flex flex-col">
            <span class="text-base leading-tight font-bold tracking-tight text-foreground">
              PawHome
            </span>
            <span class="text-xs leading-tight text-muted-foreground">Pet Adoption</span>
          </span>
        </RouterLink>

        <!-- Desktop navigation -->
        <nav aria-label="Main navigation" class="hidden items-center gap-1 md:flex">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :aria-current="item.isActive ? 'page' : undefined"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="
              item.isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
          >
            <span>{{ item.label }}</span>
            <Badge
              v-if="item.badge !== undefined"
              variant="secondary"
              class="h-5 min-w-5 justify-center px-1.5 text-xs tabular-nums"
            >
              {{ item.badge }}
            </Badge>
          </RouterLink>
        </nav>

        <!-- Right controls (identical 48x48px touch targets on mobile) -->
        <div class="flex items-center gap-2">
          <ThemeToggleButton />

          <Button
            type="button"
            variant="outline"
            size="icon"
            class="size-12 rounded-xl md:hidden"
            :aria-expanded="isMobileMenuOpen"
            aria-controls="mobile-nav"
            :aria-label="isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'"
            @click="toggleMobileMenu"
          >
            <X v-if="isMobileMenuOpen" class="size-5" aria-hidden="true" />
            <Menu v-else class="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>

    <!-- Mobile backdrop overlay (prevents scroll-through & closes on outside tap) -->
    <Transition
      enter-active-class="transition-opacity duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        data-test="mobile-nav-backdrop"
        aria-hidden="true"
        class="fixed inset-x-0 top-16 bottom-0 z-30 bg-background/60 backdrop-blur-xs md:hidden"
        @click="closeMobileMenu"
      />
    </Transition>

    <!-- Floating mobile navigation panel (zero layout shift) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <nav
        v-if="isMobileMenuOpen"
        id="mobile-nav"
        aria-label="Mobile navigation"
        class="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-card px-4 py-3 shadow-lg md:hidden"
      >
        <ul class="mx-auto flex max-w-6xl flex-col gap-1.5">
          <li v-for="item in navItems" :key="item.to">
            <RouterLink
              :to="item.to"
              :aria-current="item.isActive ? 'page' : undefined"
              class="flex min-h-12 items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium transition-colors outline-none active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring"
              :class="
                item.isActive
                  ? 'bg-accent text-accent-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              "
              @click="closeMobileMenu"
            >
              <span class="inline-flex items-center gap-3">
                <span
                  class="flex size-8 items-center justify-center rounded-lg"
                  :class="
                    item.isActive
                      ? 'bg-primary/15 text-primary'
                      : 'bg-muted text-muted-foreground'
                  "
                >
                  <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                </span>
                <span>{{ item.label }}</span>
              </span>

              <Badge
                v-if="item.badge !== undefined"
                variant="secondary"
                class="h-6 min-w-6 justify-center px-2 text-xs font-semibold tabular-nums"
              >
                {{ item.badge }}
              </Badge>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </Transition>
  </header>
</template>
