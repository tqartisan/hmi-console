<script setup lang="tsx">
  import { storeToRefs } from 'pinia'
  import { computed, onMounted, ref } from 'vue'
  import { SystemCapability } from '@/enum'
  import { useMachineStore } from '@/store/modules/machine'
  import PowerInfo from './modules/power-info.vue'
  import Robot from './modules/robot.vue'
  import VrPanel from './modules/vr-panel.vue'

  enum TabType {
    vr = 'vr',
    robot = 'robot',
    power = 'power',
  }
  const { hasCapability, getDeviceStatus, getDeviceTypeInfo } = useMachineStore()
  const { deviceStatus } = storeToRefs(useMachineStore())
  const robotStatus = computed(() => {
    const status: Record<string, any> = {}
    deviceStatus.value?.jointSensors?.forEach((item: any) => {
      status[item.jointName] = {
        status: item.errorCode,
        temperature: item.temperature,
      }
    })
    console.warn('computed jointsStatus,', status)
    return {
      details: {
        ...status,
      },
      all: !deviceStatus.value?.jointSensors ? -1 : Object.values(status).find(value => value.status !== 0) ? 1 : 0,
    }
  })
  const vrStatus = computed(() => {
    if (!deviceStatus.value?.vrDevice) {
      return -1
    }
    return deviceStatus.value?.vrDevice.errorCode
  })

  const powerColor = computed(() => {
    if (!deviceStatus.value?.battery) {
      return '#666666'
    }
    let chargingColor = '#4CAF50'
    const capacity = deviceStatus.value?.battery?.capacity || 0
    if (capacity <= 20) {
      chargingColor = '#ff4757'
    } else if (capacity < 40) {
      chargingColor = '#feb47b'
    }
    return chargingColor
  })

  const tabValue = ref('')

  // 根据 hasCapability 排序 tab，有能力的放前面
  const sortedTabs = computed(() => {
    const tabs = [
      {
        key: TabType.vr,
        capability: SystemCapability.VRStatus,
        hasCap: hasCapability(SystemCapability.VRStatus),
      },
      {
        key: TabType.robot,
        capability: SystemCapability.MotorStatus,
        hasCap: hasCapability(SystemCapability.MotorStatus),
      },
      {
        key: TabType.power,
        capability: SystemCapability.BatteryStatus,
        hasCap: hasCapability(SystemCapability.BatteryStatus),
      },
    ]
    return tabs.sort((a, b) => (b.hasCap ? 1 : 0) - (a.hasCap ? 1 : 0))
  })

  function handleVrTabChange(value: string) {
    tabValue.value = value
  }

  function statusIcon(status: number) {
    if (status === -1) {
      return 'device-offline'
    } else if (status === 0) {
      return 'device-normal'
    } else {
      return 'device-abnormal'
    }
  }

  onMounted(() => {
    // 默认选中第一个 tab
    if (sortedTabs.value.length > 0) {
      tabValue.value = sortedTabs.value[0].key
    }
    getDeviceStatus()
    getDeviceTypeInfo()
  })
</script>

<template>
  <div class="main-content device-page">
    <div class="main-content-header ml-0px mr-0px">
      <div class="device-tabs-box font-size-huge">
        <div
          v-for="tab in sortedTabs"
          :key="tab.key"
          class="device-tabs-pane flex items-center justify-center gap-8px pl-6px"
          :class="{ active: tabValue === tab.key }"
          @click="handleVrTabChange(tab.key)">
          <template v-if="tab.key === TabType.vr">
            {{ $t('page.device.vr') }}
            <svg-icon v-if="tab.hasCap" class="font-size-18px" :local-icon="statusIcon(vrStatus)"></svg-icon>
          </template>
          <template v-else-if="tab.key === TabType.robot">
            {{ $t('page.device.robot') }}
            <svg-icon v-if="tab.hasCap" class="font-size-18px" :local-icon="statusIcon(robotStatus.all)"></svg-icon>
          </template>
          <template v-else-if="tab.key === TabType.power">
            {{ $t('page.device.power.title') }}
            <span v-if="tab.hasCap" class="power-icon" :style="{ backgroundColor: powerColor }"></span>
          </template>
        </div>
      </div>
    </div>
    <div class="main-content-border">
      <div class="main-content-wrap pl-24px pr-24px pb-24px text-primary-color">
        <vr-panel v-if="tabValue === TabType.vr" :status="vrStatus"></vr-panel>
        <robot
          v-show="tabValue === TabType.robot"
          :show="tabValue === TabType.robot"
          :joint-details="robotStatus.details"></robot>
        <power-info v-if="tabValue === TabType.power" :battery-state="deviceStatus?.battery"></power-info>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .device-page {
    padding-top: 40px !important;

    .main-content-header {
      margin: 0 auto 40px;

      .device-tabs-box {
        margin: 0 auto;

        .device-tabs-pane {
          float: left;
          box-sizing: border-box;
          width: 120px;
          height: 100%;
          padding: 10px 15px 11px;
          color: #c8c8c8;
          cursor: pointer;
          border: 1px solid var(--border-base-color);

          .power-icon {
            width: 14px;
            height: 14px;
            border-radius: 50%;
          }

          &:first-child {
            border-right-width: 0;
            border-top-left-radius: var(--border-base-radius);
            border-bottom-left-radius: var(--border-base-radius);
          }

          &:last-child {
            border-right-width: 1px;
            border-left-width: 0;
            border-radius: 0;
            border-top-right-radius: var(--border-base-radius);
            border-bottom-right-radius: var(--border-base-radius);
          }

          &:hover,
          &.active {
            color: var(--base-text-color);
            background-color: rgb(var(--primary-color));
            border-color: rgb(var(--primary-color));
          }
        }
      }
    }

    .main-content-border {
      height: calc(100% - 90px);
    }
  }
</style>
