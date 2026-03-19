<script setup lang="ts">
  import { $t } from '@/locales'

  defineOptions({
    name: 'GlobalLogo',
  })

  withDefaults(defineProps<Props>(), {
    showTitle: true,
  })

  interface Props {
    /** Whether to show the title */
    showTitle?: boolean
  }
</script>

<template>
  <router-link to="/" class="w-full flex-y-center nowrap-hidden">
    <system-logo class="text-32px text-primary text-primary-color ml-18px" />
    <h2
      v-show="showTitle"
      class="pl-12px text-primary-color text-26px font-semibold transition duration-300 ease-in-out">
      {{ $t('system.title') }}
    </h2>
  </router-link>
</template>
