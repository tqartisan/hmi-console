<script setup lang="ts">
  import { $t } from '@/locales'
  import { useAppStore } from '@/store/modules/app'
  import ConfigOperation from './modules/config-operation.vue'
  import DarkMode from './modules/dark-mode.vue'
  import LayoutMode from './modules/layout-mode.vue'
  import PageFun from './modules/page-fun.vue'
  import ThemeColor from './modules/theme-color.vue'

  defineOptions({
    name: 'ThemeDrawer',
  })

  const appStore = useAppStore()
</script>

<template>
  <n-drawer v-model:show="appStore.themeDrawerVisible" display-directive="show" :width="360">
    <n-drawer-content :title="$t('theme.themeDrawerTitle')" :native-scrollbar="false" closable>
      <dark-mode />
      <layout-mode />
      <theme-color />
      <page-fun />
      <template #footer>
        <config-operation />
      </template>
    </n-drawer-content>
  </n-drawer>
</template>
