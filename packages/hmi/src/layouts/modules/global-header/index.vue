<script setup lang="ts">
  import { useFullscreen } from '@vueuse/core'
  import { storeToRefs } from 'pinia'
  import Battery from '@/components/custom/battery.vue'
  import { PowerChargState, SystemCapability } from '@/enum'
  import { useAppStore } from '@/store/modules/app'
  import { useMachineStore } from '@/store/modules/machine'
  import { useThemeStore } from '@/store/modules/theme'
  import GlobalLogo from '../global-logo/index.vue'
  import UserAvatar from './components/user-avatar.vue'

  defineOptions({
    name: 'GlobalHeader',
  })

  defineProps<Props>()

  interface Props {
    /** Whether to show the logo */
    showLogo?: App.Global.HeaderProps['showLogo']
    /** Whether to show the menu toggler */
    showMenuToggler?: App.Global.HeaderProps['showMenuToggler']
    /** Whether to show the menu */
    showMenu?: App.Global.HeaderProps['showMenu']
  }

  const { hasCapability } = useMachineStore()
  const { deviceStatus } = storeToRefs(useMachineStore())
  const appStore = useAppStore()
  const themeStore = useThemeStore()
  const { isFullscreen, toggle } = useFullscreen()
</script>

<template>
  <dark-mode-container class="h-full flex-y-center justify-between px-16px shadow-header">
    <global-logo v-if="showLogo" class="h-full" :style="{ width: `${themeStore.sider.width}px` }" />
    <!-- <div v-if="showMenu" :id="GLOBAL_HEADER_MENU_ID" class="h-full flex-y-center flex-1-hidden"></div>
    <div v-else class="h-full flex-y-center flex-1-hidden">
      <global-breadcrumb v-if="!appStore.isMobile" class="ml-12px" />
    </div> -->
    <div class="h-full flex-y-center justify-end items-center">
      <div v-if="hasCapability(SystemCapability.BatteryStatus)" class="battery-container">
        <battery
          type="vertical"
          :capacity="deviceStatus?.battery?.capacity"
          :is-charging="
            [PowerChargState.KautomaticCharging, PowerChargState.KmanualCharging].includes(
              deviceStatus?.battery?.state as PowerChargState
            )
          "></battery>
      </div>
      <full-screen v-if="!appStore.isMobile" :full="isFullscreen" @click="toggle" />
      <user-avatar />
    </div>
  </dark-mode-container>
</template>

<style scoped lang="scss">
  .battery-container {
    width: 18px;
    height: 26px;
    margin: 0 8px;
  }
</style>
