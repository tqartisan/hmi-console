<script setup lang="ts">
  import { GLOBAL_HEADER_MENU_ID } from '@/constants/app'

  defineOptions({
    name: 'GlobalFooter',
  })
</script>

<template>
  <dark-mode-container class="h-full flex-center">
    <div :id="GLOBAL_HEADER_MENU_ID"></div>
  </dark-mode-container>
</template>
