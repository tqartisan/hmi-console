<script lang="ts" setup>
  import { computed } from 'vue'

  defineOptions({
    name: 'Battery',
  })
  const props = withDefaults(defineProps<Props>(), {
    capacity: 0,
    isCharging: false,
    showValue: true,
    type: 'horizontal',
  })
  interface Props {
    // 电量
    capacity?: number
    // 充电状态
    isCharging?: boolean
    // 是否展示电量值
    showValue?: boolean
    // 展示方式默认水平
    type?: 'horizontal' | 'vertical'
  }

  const batteryState = computed(() => {
    const temp = {
      capacity: props.capacity || 0,
      isCharging: props.isCharging,
      showValue: props.showValue,
      // 电量格子个数
      batteryCellCount: Math.ceil((props.capacity || 0) / 20),
      batteryCellClass: 'high',
      type: props.type,
    }

    if (temp.capacity <= 20) {
      temp.batteryCellClass = 'low'
    } else if (temp.capacity <= 40) {
      temp.batteryCellClass = 'medium'
    }
    return temp
  })
</script>

<template>
  <div class="battery" :class="[batteryState.capacity === 0 ? 'battery-low' : '', `battery-${batteryState.type}`]">
    <div class="battery-cell-box">
      <div class="battery-cell-inside">
        <div
          v-for="i in batteryState.batteryCellCount"
          :key="i"
          class="battery-cell"
          :class="[batteryState.batteryCellClass, batteryState.isCharging ? 'charging' : '']"></div>
      </div>
      <div class="battery-text-box">
        <div v-if="batteryState.showValue" class="battery-text">{{ batteryState.capacity }}</div>
        <div v-if="batteryState.isCharging" class="battery-tag">
          <icon-typcn-flash></icon-typcn-flash>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .battery {
    width: 100%;
    height: 100%;

    .battery-cell-box {
      position: relative;
      width: 100%;
      height: 100%;

      &::before {
        position: absolute;
        content: '';
        background: #fff;
      }

      .battery-text-box {
        position: absolute;
        top: 50%;
        left: 50%;
        display: flex;
        align-items: center;
        transform: translate(-50%, -50%);

        .battery-text {
          font-size: 0.7rem;
          font-weight: 600;
          text-shadow:
            0 0 3px rgb(0 0 0 / 80%),
            0 1px 2px rgb(0 0 0 / 60%);
        }
      }

      .battery-cell-inside {
        position: relative;
        display: flex;
        gap: 5%;
        width: 100%;
        height: 100%;
        padding: 5%;
        overflow: hidden;
        background: rgb(30 40 50 / 80%);
        border: 2px solid #fff;
        border-radius: 3px;
        box-shadow:
          inset 0 0 20px rgb(0 0 0 / 50%),
          0 10px 30px rgb(0 0 0 / 50%);

        .battery-cell {
          position: relative;
          overflow: hidden;
          background: rgb(60 70 80 / 70%);
          border-radius: 1px;
          box-shadow: inset 0 0 10px rgb(0 255 136 / 50%);
          transition: all 0.3s ease;

          &.low {
            background: linear-gradient(to top, #ff4757, #cc3744);
          }

          &.medium {
            background: linear-gradient(to top, #ffa502, #cc8402);
          }

          &.high {
            background: linear-gradient(to top, #3f9, #0d7);
          }

          &.charging {
            box-shadow: 0 0 15px rgb(0 255 136 / 80%);
            animation: cell-charging 1.5s infinite alternate;
          }
        }
      }
    }

    &.battery-low {
      color: #ff4757;

      .battery-cell-box {
        &::before {
          background: #ff4757;
        }

        .battery-cell-inside {
          border-color: #ff4757;
        }
      }
    }

    &.battery-horizontal {
      .battery-cell-box {
        padding-right: 5%;

        &::before {
          top: 50%;
          right: 0;
          width: 5%;
          height: 30%;
          border-radius: 0 5px 5px 0;
          transform: translateY(-50%);
        }

        .battery-cell-inside {
          .battery-cell {
            width: 20%;

            &.low {
              background: linear-gradient(to top, #ff4757, #cc3744);
            }

            &.medium {
              background: linear-gradient(to top, #ffa502, #cc8402);
            }

            &.high {
              background: linear-gradient(to top, #3f9, #0d7);
            }
          }
        }
      }
    }

    &.battery-vertical {
      .battery-cell-box {
        padding-top: 10%;

        &::before {
          top: 0;
          left: 50%;
          width: 30%;
          height: 5%;
          border-radius: 5px 5px 0 0;
          transform: translateX(-50%);
        }

        .battery-text-box {
          flex-direction: column;
        }

        .battery-cell-inside {
          flex-direction: column-reverse;

          .battery-cell {
            height: 20%;

            &.low {
              background: linear-gradient(to right, #ff4757, #cc3744);
            }

            &.medium {
              background: linear-gradient(to right, #ffa502, #cc8402);
            }

            &.high {
              background: linear-gradient(to right, #3f9, #0d7);
            }
          }
        }
      }
    }

    @keyframes cell-charging {
      0% {
        opacity: 0.8;
      }

      100% {
        opacity: 1;
      }
    }
  }
</style>
