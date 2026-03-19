<script setup lang="ts">
  import { computed } from 'vue'
  import { themeSchemaRecord } from '@/constants/app'
  import { $t } from '@/locales'
  import { useThemeStore } from '@/store/modules/theme'
  import SettingItem from '../components/setting-item.vue'

  defineOptions({
    name: 'DarkMode',
  })

  const themeStore = useThemeStore()

  const icons: Record<UnionKey.ThemeScheme, string> = {
    light: 'material-symbols:sunny',
    dark: 'material-symbols:nightlight-rounded',
    auto: 'material-symbols:hdr-auto',
  }

  function handleSegmentChange(value: string | number) {
    themeStore.setThemeScheme(value as UnionKey.ThemeScheme)
  }

  function handleGrayscaleChange(value: boolean) {
    themeStore.setGrayscale(value)
  }

  function handleColourWeaknessChange(value: boolean) {
    themeStore.setColourWeakness(value)
  }

  const showSiderInverted = computed(() => !themeStore.darkMode && themeStore.layout.mode.includes('vertical'))
</script>

<template>
  <n-divider>{{ $t('theme.themeSchema.title') }}</n-divider>
  <div class="flex-col-stretch gap-16px">
    <div class="i-flex-center">
      <n-tabs
        :key="themeStore.themeScheme"
        type="segment"
        size="small"
        class="relative w-214px"
        :value="themeStore.themeScheme"
        @update:value="handleSegmentChange">
        <n-tab v-for="(_, key) in themeSchemaRecord" :key="key" :name="key">
          <svg-icon :icon="icons[key]" class="h-23px text-icon-small" />
        </n-tab>
      </n-tabs>
    </div>
    <transition name="sider-inverted">
      <setting-item v-if="showSiderInverted" :label="$t('theme.sider.inverted')">
        <n-switch v-model:value="themeStore.sider.inverted" />
      </setting-item>
    </transition>
    <setting-item :label="$t('theme.grayscale')">
      <n-switch :value="themeStore.grayscale" @update:value="handleGrayscaleChange" />
    </setting-item>
    <setting-item :label="$t('theme.colourWeakness')">
      <n-switch :value="themeStore.colourWeakness" @update:value="handleColourWeaknessChange" />
    </setting-item>
  </div>
</template>

<style scoped>
  .sider-inverted-enter-active,
  .sider-inverted-leave-active {
    --uno: h-22px transition-all-300;
  }

  .sider-inverted-enter-from,
  .sider-inverted-leave-to {
    --uno: translate-x-20px opacity-0 h-0;
  }
</style>
