<script setup lang="ts">
  import GlobalContent from '../modules/global-content/index.vue'

  defineOptions({
    name: 'BlankLayout',
  })
</script>

<template>
  <global-content :show-padding="false" />
</template>
