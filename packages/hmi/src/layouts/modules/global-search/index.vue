<script lang="ts" setup>
  import { useBoolean } from '@sa/hooks'
  import { $t } from '@/locales'
  import SearchModal from './components/search-modal.vue'

  defineOptions({ name: 'GlobalSearch' })

  const { bool: show, toggle } = useBoolean()
</script>

<template>
  <button-icon :tooltip-content="$t('common.search')" @click="toggle">
    <icon-uil-search />
  </button-icon>
  <search-modal v-model:show="show" />
</template>
