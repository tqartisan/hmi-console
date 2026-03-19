<script setup lang="ts">
  import { $t } from '@/locales'

  defineOptions({
    name: 'FullScreen',
  })

  defineProps<Props>()

  interface Props {
    full?: boolean
  }
</script>

<template>
  <button-icon
    :key="String(full)"
    :tooltip-content="full ? $t('icon.fullscreenExit') : $t('icon.fullscreen')"
    class="text-icon-large"
    style="font-size: 1.75rem">
    <icon-gridicons-fullscreen-exit v-if="full" />
    <icon-gridicons-fullscreen v-else />
  </button-icon>
</template>
