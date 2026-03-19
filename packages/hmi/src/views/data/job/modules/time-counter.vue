<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
  import circleBar from '@/components/custom/circle-bar.vue'

  defineOptions({
    name: 'TimeCounter',
  })

  const props = defineProps<Props>()

  const emit = defineEmits<Emits>()

  interface Emits {
    (e: 'finish'): void
    (e: 'reachMinDuration'): void
  }

  interface Props {
    active: boolean
    countDownFun?: (data: any) => void
    type: 'countdown' | 'countup'
    duration?: number // 倒计时或正计时时间（秒）
    minDuration?: number // 正计时的最小时间（秒），达到最小时间发出事件reachMinDuration
  }

  const timeKey = ref(0)
  const currentTime = ref(0)
  const intervalId = ref<NodeJS.Timeout | null>(null)

  const formattedTime = computed(() => {
    const minutes = Math.floor(currentTime.value / 60)
    const seconds = currentTime.value % 60
    if (props.type === 'countdown') {
      return `${currentTime.value}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  })

  const startCountdown = () => {
    if (props.duration === undefined) return
    currentTime.value = props.duration
    if (currentTime.value <= 5) {
      props.countDownFun && props.countDownFun(currentTime.value)
    }
    intervalId.value = setInterval(() => {
      if (currentTime.value > 1) {
        currentTime.value--
        if (currentTime.value <= 5) {
          props.countDownFun && props.countDownFun(currentTime.value)
        }
        timeKey.value++
      } else {
        clearInterval(intervalId.value!)
        emit('finish')
      }
    }, 1000)
  }

  const startCountup = () => {
    if (props.duration === undefined) return
    currentTime.value = 0
    intervalId.value = setInterval(() => {
      if (currentTime.value < (props.duration ?? 0)) {
        currentTime.value++
        timeKey.value++
        if (currentTime.value === props.minDuration) {
          emit('reachMinDuration')
        }
      } else {
        clearInterval(intervalId.value!)
        emit('finish')
      }
    }, 1000)
  }

  const startTimer = () => {
    if (props.type === 'countdown') {
      startCountdown()
    } else if (props.type === 'countup') {
      startCountup()
    }
  }

  const stopTimer = () => {
    if (intervalId.value) {
      clearInterval(intervalId.value)
    }
  }

  watch(
    () => props.active,
    newValue => {
      if (newValue) {
        startTimer()
      } else {
        stopTimer()
      }
    }
  )

  onMounted(() => {
    if (props.active) {
      startTimer()
    }
  })

  onUnmounted(() => {
    stopTimer()
  })
</script>

<template>
  <div v-if="props.type === 'countdown'" class="countdown-container">
    <div class="countdown-container-content">
      <div class="countdown-circle" :style="{ animationDuration: `${props.duration}s` }">
        <div class="countdown-circle-inner"></div>
      </div>
      <div :key="timeKey" class="countdown-time">
        {{ formattedTime }}
      </div>
    </div>
    <slot>
      <div class="font-size-large mb-46px">
        {{ $t('page.taskJob.connecting') }}
      </div>
    </slot>
  </div>
  <div v-else class="countup-container">
    <div class="countup-circle-box">
      <div class="countup-circle-content flex-center">
        <div :key="timeKey" class="countup-time">
          {{ formattedTime }}
        </div>
      </div>
    </div>
    <div class="countup-circle-bar">
      <circle-bar :progress="(currentTime / props.duration) * 100" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .countdown-container {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    .countdown-container-content {
      position: relative;
      width: 88px;
      height: 88px;
      margin: 35px auto;
      text-align: center;

      .countdown-circle {
        position: relative;
        width: 100%;
        height: 100%;

        .countdown-circle-inner {
          position: absolute;
          z-index: 3;
          width: 100%;
          height: 100%;
          background: #2c2c2c; /* 中心填充色 */
          border-radius: 50%;
        }

        &::before {
          position: absolute; /* 控制边框粗细 */
          inset: -8px; /* 加粗边框 */
          z-index: 2;
          content: '';
          background: linear-gradient(0deg, #234cbe, #2675cd);
          border-radius: 50%;
          clip-path: polygon(0% 0%, 25% 0%, 50% 50%, 0% 25%);
          animation: countdown-animation 2s linear infinite;
        }

        &::after {
          position: absolute;
          inset: -8px;
          z-index: 1; /* 置于最底层 */
          content: '';
          background: #2cb1e3; /* 边框底色 */
          border-radius: 50%;
        }
      }

      .countdown-time {
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 4;
        display: inline-block;
        font-size: 32px;
        font-weight: 500;
        transform: translate(-50%, -50%);

        // animation: number-change 0.5s ease-in-out;
      }
    }
  }

  @keyframes countdown-animation {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }

  @keyframes number-change {
    0% {
      opacity: 1;
      transform: scale(1);
    }

    50% {
      opacity: 0.7;
      transform: scale(1.1);
    }

    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  .countup-container {
    position: relative;
    width: 294px;
    height: 294px;
    padding: 10px;
    background: #1e1d1d;
    border-radius: 50%;

    .countup-circle-bar {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }

    .countup-circle-box {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 40px;
      background: #1e2849;
      border-radius: 50%;

      .countup-circle-content {
        width: 100%;
        height: 100%;
        background: #1e1d1d;
        border-radius: 50%;

        .countup-time {
          display: flex;
          justify-content: center;
          padding-top: 8px;
          font-size: 42px;
          font-weight: 500;
        }
      }
    }
  }
</style>
