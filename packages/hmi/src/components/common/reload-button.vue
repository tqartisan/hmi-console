<script setup lang="ts">
  import { $t } from '@/locales'

  defineOptions({
    name: 'ReloadButton',
  })

  defineProps<Props>()

  interface Props {
    loading?: boolean
  }
</script>

<template>
  <button-icon :tooltip-content="$t('icon.reload')">
    <icon-ant-design-reload-outlined :class="{ 'animate-spin animate-duration-750': loading }" />
  </button-icon>
</template>
