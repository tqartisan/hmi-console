<script setup lang="ts">
  import { LAYOUT_SCROLL_EL_ID } from '@sa/materials'
  import { computed } from 'vue'
  import { useAppStore } from '@/store/modules/app'
  import { useRouteStore } from '@/store/modules/route'
  import { useTabStore } from '@/store/modules/tab'
  import { useThemeStore } from '@/store/modules/theme'

  defineOptions({
    name: 'GlobalContent',
  })

  withDefaults(defineProps<Props>(), {
    showPadding: true,
  })

  interface Props {
    /** Show padding for content */
    showPadding?: boolean
  }

  const appStore = useAppStore()
  const themeStore = useThemeStore()
  const routeStore = useRouteStore()
  const tabStore = useTabStore()

  const transitionName = computed(() => (themeStore.page.animate ? themeStore.page.animateMode : ''))

  function resetScroll() {
    const el = document.querySelector(`#${LAYOUT_SCROLL_EL_ID}`)

    el?.scrollTo({ left: 0, top: 0 })
  }
</script>

<template>
  <div class="h-full pl-34px pr-34px">
    <router-view :key="$route.fullPath" v-slot="{ Component, route }">
      <transition
        :name="transitionName"
        mode="out-in"
        @before-leave="appStore.setContentXScrollable(true)"
        @after-leave="resetScroll"
        @after-enter="appStore.setContentXScrollable(false)">
        <keep-alive :include="routeStore.cacheRoutes" :exclude="routeStore.excludeCacheRoutes">
          <component
            :is="Component"
            v-if="appStore.reloadFlag"
            :key="tabStore.getTabIdByRoute(route)"
            :class="{ 'p-16px': showPadding }"
            class="flex-grow transition-300" />
        </keep-alive>
      </transition>
    </router-view>
  </div>
</template>

<style lang="css" scoped>
  .content-header {
    position: absolute;
    right: 0;
    height: 70px;
  }
</style>
