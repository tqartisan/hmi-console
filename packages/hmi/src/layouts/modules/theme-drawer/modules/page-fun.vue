<script setup lang="ts">
  import { computed } from 'vue'
  import {
    resetCacheStrategyOptions,
    themePageAnimationModeOptions,
    themeScrollModeOptions,
    themeTabModeOptions,
  } from '@/constants/app'
  import { $t } from '@/locales'
  import { useThemeStore } from '@/store/modules/theme'
  import { translateOptions } from '@/utils/common'
  import SettingItem from '../components/setting-item.vue'

  defineOptions({
    name: 'PageFun',
  })

  const themeStore = useThemeStore()

  const layoutMode = computed(() => themeStore.layout.mode)

  const isMixLayoutMode = computed(() => layoutMode.value.includes('mix'))

  const isWrapperScrollMode = computed(() => themeStore.layout.scrollMode === 'wrapper')
</script>

<template>
  <n-divider>{{ $t('theme.pageFunTitle') }}</n-divider>
  <transition-group tag="div" name="setting-list" class="flex-col-stretch gap-12px">
    <setting-item key="0" :label="$t('theme.resetCacheStrategy.title')">
      <n-select
        v-model:value="themeStore.resetCacheStrategy"
        :options="translateOptions(resetCacheStrategyOptions)"
        size="small"
        class="w-120px" />
    </setting-item>
    <setting-item key="1" :label="$t('theme.scrollMode.title')">
      <n-select
        v-model:value="themeStore.layout.scrollMode"
        :options="translateOptions(themeScrollModeOptions)"
        size="small"
        class="w-120px" />
    </setting-item>
    <setting-item key="1-1" :label="$t('theme.page.animate')">
      <n-switch v-model:value="themeStore.page.animate" />
    </setting-item>
    <setting-item v-if="themeStore.page.animate" key="1-2" :label="$t('theme.page.mode.title')">
      <n-select
        v-model:value="themeStore.page.animateMode"
        :options="translateOptions(themePageAnimationModeOptions)"
        size="small"
        class="w-120px" />
    </setting-item>
    <setting-item v-if="isWrapperScrollMode" key="2" :label="$t('theme.fixedHeaderAndTab')">
      <n-switch v-model:value="themeStore.fixedHeaderAndTab" />
    </setting-item>
    <setting-item key="3" :label="$t('theme.header.height')">
      <n-input-number v-model:value="themeStore.header.height" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item key="4" :label="$t('theme.header.breadcrumb.visible')">
      <n-switch v-model:value="themeStore.header.breadcrumb.visible" />
    </setting-item>
    <setting-item v-if="themeStore.header.breadcrumb.visible" key="4-1" :label="$t('theme.header.breadcrumb.showIcon')">
      <n-switch v-model:value="themeStore.header.breadcrumb.showIcon" />
    </setting-item>
    <setting-item key="5" :label="$t('theme.tab.visible')">
      <n-switch v-model:value="themeStore.tab.visible" />
    </setting-item>
    <setting-item v-if="themeStore.tab.visible" key="5-1" :label="$t('theme.tab.cache')">
      <n-switch v-model:value="themeStore.tab.cache" />
    </setting-item>
    <setting-item v-if="themeStore.tab.visible" key="5-2" :label="$t('theme.tab.height')">
      <n-input-number v-model:value="themeStore.tab.height" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item v-if="themeStore.tab.visible" key="5-3" :label="$t('theme.tab.mode.title')">
      <n-select
        v-model:value="themeStore.tab.mode"
        :options="translateOptions(themeTabModeOptions)"
        size="small"
        class="w-120px" />
    </setting-item>
    <setting-item v-if="layoutMode === 'vertical'" key="6-1" :label="$t('theme.sider.width')">
      <n-input-number v-model:value="themeStore.sider.width" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item v-if="layoutMode === 'vertical'" key="6-2" :label="$t('theme.sider.collapsedWidth')">
      <n-input-number v-model:value="themeStore.sider.collapsedWidth" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item v-if="isMixLayoutMode" key="6-3" :label="$t('theme.sider.mixWidth')">
      <n-input-number v-model:value="themeStore.sider.mixWidth" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item v-if="isMixLayoutMode" key="6-4" :label="$t('theme.sider.mixCollapsedWidth')">
      <n-input-number v-model:value="themeStore.sider.mixCollapsedWidth" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item v-if="layoutMode === 'vertical-mix'" key="6-5" :label="$t('theme.sider.mixChildMenuWidth')">
      <n-input-number v-model:value="themeStore.sider.mixChildMenuWidth" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item key="7" :label="$t('theme.footer.visible')">
      <n-switch v-model:value="themeStore.footer.visible" />
    </setting-item>
    <setting-item v-if="themeStore.footer.visible && isWrapperScrollMode" key="7-1" :label="$t('theme.footer.fixed')">
      <n-switch v-model:value="themeStore.footer.fixed" />
    </setting-item>
    <setting-item v-if="themeStore.footer.visible" key="7-2" :label="$t('theme.footer.height')">
      <n-input-number v-model:value="themeStore.footer.height" size="small" :step="1" class="w-120px" />
    </setting-item>
    <setting-item
      v-if="themeStore.footer.visible && layoutMode === 'horizontal-mix'"
      key="7-3"
      :label="$t('theme.footer.right')">
      <n-switch v-model:value="themeStore.footer.right" />
    </setting-item>
    <setting-item v-if="themeStore.watermark" key="8" :label="$t('theme.watermark.visible')">
      <n-switch v-model:value="themeStore.watermark.visible" />
    </setting-item>
    <setting-item v-if="themeStore.watermark?.visible" key="8-1" :label="$t('theme.watermark.text')">
      <n-input
        v-model:value="themeStore.watermark.text"
        autosize
        type="text"
        size="small"
        class="w-120px"
        placeholder="SoybeanAdmin" />
    </setting-item>
  </transition-group>
</template>

<style scoped>
  .setting-list-move,
  .setting-list-enter-active,
  .setting-list-leave-active {
    --uno: transition-all-300;
  }

  .setting-list-enter-from,
  .setting-list-leave-to {
    --uno: opacity-0 -translate-x-30px;
  }

  .setting-list-leave-active {
    --uno: absolute;
  }
</style>
