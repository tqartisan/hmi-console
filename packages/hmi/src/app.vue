<script setup lang="ts">
  import { darkTheme, NConfigProvider } from 'naive-ui'
  import { computed, watch } from 'vue'
  import { naiveDateLocales, naiveLocales } from './locales/naive'
  import { useAppStore } from './store/modules/app'
  import { useRouteStore } from './store/modules/route'
  import { useSystemStore } from './store/modules/system'
  import { useThemeStore } from './store/modules/theme'
  import { logger } from './utils/logger'

  defineOptions({
    name: 'App',
  })

  const routeStore = useRouteStore()
  const systemStore = useSystemStore()
  const appStore = useAppStore()
  const themeStore = useThemeStore()

  const naiveDarkTheme = computed(() => (themeStore.darkMode ? darkTheme : undefined))

  const naiveLocale = computed(() => {
    return naiveLocales[appStore.locale]
  })

  const naiveDateLocale = computed(() => {
    return naiveDateLocales[appStore.locale]
  })

  // 监听系统配置变化，如果数采平台未配置则更新菜单状态
  watch(
    () => systemStore.systemConfig,
    newValue => {
      logger.info('systemStore.systemConfig', newValue)
      if (systemStore.isDataServerNotConfigured()) {
        // 重新初始化菜单，会根据系统配置状态禁用部分菜单
        routeStore.initAuthRoute()
      }
    },
    { immediate: true, deep: true }
  )
</script>

<template>
  <n-config-provider
    :theme="naiveDarkTheme"
    :theme-overrides="themeStore.naiveTheme"
    :locale="naiveLocale"
    :date-locale="naiveDateLocale"
    class="h-full">
    <app-provider>
      <router-view class="bg-layout" />
    </app-provider>
  </n-config-provider>
</template>

<style lang="scss">
  .bg-layout {
    background-image: url('@/assets/imgs/bg.png');
    background-size: cover;
  }
</style>
