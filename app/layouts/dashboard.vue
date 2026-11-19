<script setup lang="ts">
import { useScroll } from '@vueuse/core'

const route = useRoute()

const scrollContainer = ref<HTMLElement | null>(null)
const { y } = useScroll(scrollContainer)

watch(() => route.fullPath, () => {
  y.value = 0
})

useSeoMeta({
  robots: 'noindex, nofollow',
})
</script>

<!-- MIK: the shared MIK apps shell (top bar, no sidebar), matching Permits, Posting and Triggers. -->
<template>
  <div class="flex h-svh flex-col bg-background">
    <a
      href="#dashboard-main"
      class="
        fixed top-4 left-4 z-50 -translate-y-24 rounded-md bg-background px-4
        py-2 text-sm font-medium shadow-lg
        focus:translate-y-0
        focus-visible:ring-2 focus-visible:ring-ring
      "
    >
      {{ $t('layouts.links.skip_to_content') }}
    </a>
    <DashboardTopBar />
    <div
      id="dashboard-main"
      ref="scrollContainer"
      tabindex="-1"
      class="
        flex-1 overflow-x-hidden overflow-y-auto p-4
        pb-[calc(1rem+env(safe-area-inset-bottom))]
        sm:px-6 sm:pt-5
      "
    >
      <slot />
    </div>
  </div>
</template>
