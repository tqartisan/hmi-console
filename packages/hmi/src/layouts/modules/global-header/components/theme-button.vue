<script setup lang="ts">
  import { $t } from '@/locales'
  import { useAppStore } from '@/store/modules/app'

  defineOptions({
    name: 'ThemeButton',
  })

  const appStore = useAppStore()
</script>

<template>
  <button-icon
    icon="majesticons:color-swatch-line"
    :tooltip-content="$t('icon.themeConfig')"
    @click="appStore.openThemeDrawer" />
</template>
