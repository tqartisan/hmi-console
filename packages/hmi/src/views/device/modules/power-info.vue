<script setup lang="ts">
  import { computed } from 'vue'
  import { PowerChargState, SystemCapability } from '@/enum'
  import { $t } from '@/locales'
  import { useMachineStore } from '@/store/modules/machine'

  interface Props {
    batteryState?: Api.Robot.Battery
    // 低电量报警值
    alarmLevel?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    batteryState: () => ({
      capacity: 0,
      state: '',
    }),
    alarmLevel: 20,
  })

  const { hasCapability } = useMachineStore()

  // 状态文本和类
  const batteryStateText = computed(() => {
    const temp = {
      capacity: props.batteryState.capacity || 0,
      state: props.batteryState.state,
      // 充电模式
      chargingMode: '--',
      statusText: '--',
      // 电量颜色
      chargingColor: '#4CAF50',
      tipText: $t('page.device.power.normalUsing'),
    }

    if ([PowerChargState.KautomaticCharging, PowerChargState.KmanualCharging].includes(temp.state as PowerChargState)) {
      temp.statusText = $t('page.device.power.charging')

      if (temp.state === PowerChargState.KautomaticCharging) {
        temp.chargingMode = $t('page.device.power.autoCharge')
      } else if (temp.state === PowerChargState.KmanualCharging) {
        temp.chargingMode = $t('page.device.power.manualCharge')
      }
    }
    if (temp.capacity <= 20) {
      temp.chargingColor = '#ff4757'
      temp.tipText = $t('page.device.power.lowBattery')
    } else if (temp.capacity < 40) {
      temp.chargingColor = '#feb47b'
    }

    return temp
  })
</script>

<template>
  <div class="battery-info">
    <div v-if="!hasCapability(SystemCapability.BatteryStatus)" class="flex-center no-capability-text">
      设备不支持上报电池状态
    </div>
    <div v-else class="battery-card">
      <div class="flex-center">
        <n-progress type="circle" :percentage="batteryStateText.capacity" :color="batteryStateText.chargingColor" />
      </div>
      <div class="battery-status">
        <div class="status-indicator">
          <div class="status-dot" :style="{ backgroundColor: batteryStateText.chargingColor }"></div>
          <span id="status-text">{{ batteryStateText.tipText }}</span>
        </div>
      </div>

      <div class="info-panel">
        <div class="info-row">
          <span class="info-label">{{ $t('page.device.power.status') }}:</span>
          <span class="info-value">{{ batteryStateText.statusText }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">{{ $t('page.device.power.chargingMode') }}:</span>
          <span class="info-value">{{ batteryStateText.chargingMode }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">{{ $t('page.device.power.quantity') }}:</span>
          <span class="info-value">{{ batteryStateText.capacity }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .battery-info {
    .battery-card {
      width: 50%;
      margin: 0 auto;

      .battery-status {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 1rem 0;
        font-size: 1.2rem;
        text-align: center;

        .status-indicator {
          display: inline-flex;
          gap: 0.8rem;
          align-items: center;
          padding: 0.5rem 1rem;
          background: rgb(255 255 255 / 8%);
          border-radius: 4rem;
        }

        .status-dot {
          width: 1rem;
          height: 1rem;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
      }

      .info-panel {
        padding: 1rem 1.5rem;
        background: rgb(255 255 255 / 3%);
        border-radius: 1rem;

        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 0.8rem 0;
          border-bottom: 1px solid rgb(255 255 255 / 5%);

          &:last-child {
            border-bottom: none;
          }

          .info-label {
            color: rgb(255 255 255 / 70%);
          }
        }
      }
    }
  }

  @keyframes pulse {
    0% {
      opacity: 1;
    }

    50% {
      opacity: 0.5;
    }

    100% {
      opacity: 1;
    }
  }
</style>
