<script setup lang="ts">
  import { SimpleScrollbar } from '@sa/materials'
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { GLOBAL_SIDER_MENU_ID } from '@/constants/app'
  import { useRouterPush } from '@/hooks/common/router'
  import { useAppStore } from '@/store/modules/app'
  import { useRouteStore } from '@/store/modules/route'
  import { useThemeStore } from '@/store/modules/theme'
  import { useMenu } from '../../../context'

  defineOptions({
    name: 'VerticalMenu',
  })

  const route = useRoute()
  const appStore = useAppStore()
  const themeStore = useThemeStore()
  const routeStore = useRouteStore()
  const { routerPushByKeyWithMetaQuery } = useRouterPush()
  const { selectedKey } = useMenu()

  const inverted = computed(() => !themeStore.darkMode && themeStore.sider.inverted)

  const expandedKeys = ref<string[]>([])

  function updateExpandedKeys() {
    if (appStore.siderCollapse || !selectedKey.value) {
      expandedKeys.value = []
      return
    }
    expandedKeys.value = routeStore.getSelectedMenuKeyPath(selectedKey.value)
  }

  watch(
    () => route.name,
    () => {
      updateExpandedKeys()
    },
    { immediate: true }
  )
</script>

<template>
  <teleport :to="`#${GLOBAL_SIDER_MENU_ID}`">
    <simple-scrollbar>
      <n-menu
        v-model:expanded-keys="expandedKeys"
        mode="vertical"
        :value="selectedKey"
        :collapsed="appStore.siderCollapse"
        :collapsed-width="themeStore.sider.collapsedWidth"
        :icon-size="50"
        :options="routeStore.menus"
        :inverted="inverted"
        :indent="18"
        class="mt-24px"
        @update:value="routerPushByKeyWithMetaQuery" />
    </simple-scrollbar>
  </teleport>
</template>

<style lang="css" scoped>
  :deep(.n-menu .n-menu-item) {
    height: 140px;
  }

  :deep(.n-menu .n-menu-item-content) {
    display: flex;
    flex-direction: column;
    gap: 4px;
    justify-content: center;
  }

  :deep(.n-menu .n-menu-item-content::before) {
    background-color: transparent;
  }

  :deep(.n-menu .n-menu-item-content .n-menu-item-content__icon svg) {
    font-size: 50px !important;
  }

  :deep(.n-menu .n-menu-item-content .n-menu-item-content-header) {
    font-size: 24px;
  }

  /* 禁用菜单样式 */
  :deep(.n-menu .n-menu-item.n-menu-item--disabled) {
    cursor: not-allowed;
    opacity: 0.4;
  }

  :deep(.n-menu .n-menu-item.n-menu-item--disabled .n-menu-item-content) {
    color: #989898;
  }

  :deep(.n-menu .n-menu-item.n-menu-item--disabled .n-menu-item-content__icon svg) {
    opacity: 1;
  }
</style>
