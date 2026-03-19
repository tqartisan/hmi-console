<script setup lang="tsx">
  import type { MenuOption } from 'naive-ui'
  import { GLOBAL_HEADER_MENU_ID } from '@/constants/app'
  import { useRouterPush } from '@/hooks/common/router'
  import { useRouteStore } from '@/store/modules/route'
  import { useMenu } from '../../../context'

  defineOptions({
    name: 'HorizontalMenu',
  })
  const routeStore = useRouteStore()
  const { routerPushByKeyWithMetaQuery } = useRouterPush()
  const { selectedKey } = useMenu()
  const renderIcon = (option: MenuOption) => {
    let localIcon = option.localIcon

    if (localIcon && option.key === selectedKey.value) {
      localIcon = `${localIcon}_selected`
    }
    return <svg-icon local-icon={localIcon} />
  }
</script>

<template>
  <teleport :to="`#${GLOBAL_HEADER_MENU_ID}`">
    <n-menu
      class="horizontal-menu"
      mode="horizontal"
      :value="selectedKey"
      :options="routeStore.menus"
      :indent="18"
      :icon-size="28"
      :render-icon="renderIcon"
      responsive
      @update:value="routerPushByKeyWithMetaQuery"></n-menu>
  </teleport>
</template>

<style lang="scss">
  .horizontal-menu {
    box-sizing: border-box;
    display: flex;
    width: 963px !important;
    height: 100px;
    padding: 0 110px;
    background: url('@/assets/imgs/menu_bg.png');
    background-size: 100% 100%;

    &.n-menu.n-menu--horizontal .v-overflow {
      display: flex;
      justify-content: space-between;
    }

    &.n-menu.n-menu--horizontal .n-menu-item {
      height: 100%;

      .n-menu-item-content {
        display: flex;
        flex-direction: column;
        gap: 4px;
        justify-content: center;
        margin-top: 2px;
        color: #989898;

        &.n-menu-item-content--selected {
          position: relative;

          &::after {
            position: absolute;
            top: calc(50% - 25px);
            left: calc(50% - 35px);
            display: block;
            width: 70px;
            max-width: 100%;
            height: 70px;
            max-height: 100%;
            content: '';
            background: url('@/assets/imgs/haio.png') no-repeat center;
          }

          .n-menu-item-content-header {
            position: relative;
            color: rgb(var(--base-text-color));

            &::before {
              position: absolute;
              bottom: 0;
              left: calc(50% - 10px);
              display: block;
              width: 20px;
              height: 4px;
              content: '';
              background: rgb(var(--primary-color));
              border-radius: 3px;
            }
          }
        }

        .n-menu-item-content__icon {
          margin: 0 !important;
        }

        .n-menu-item-content-header {
          font-size: var(--font-size-large);
        }
      }
    }
  }
</style>
