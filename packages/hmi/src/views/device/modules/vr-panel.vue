<script setup lang="tsx">
  import { computed, nextTick, onMounted, ref, watchEffect } from 'vue'
  import { DeviceType, SystemCapability } from '@/enum'
  import { useResizeObserver } from '@/hooks/common/resizeObserver'
  import { $t } from '@/locales'
  import { useMachineStore } from '@/store/modules/machine'
  import { deviceStatusIcon } from '@/utils/icon'

  defineOptions({
    name: 'VrPanel',
  })
  const props = defineProps<Props>()
  const machineStore = useMachineStore()
  const vrPanelOptions = {
    [DeviceType.Common]: [
      {
        style: {
          top: '5%',
          left: '64%',
        },
        content: `按住B键左手柄摇杆操作 底盘 前进（摇杆向上）
          <br />
          后退（摇杆向下）和左转（摇杆左）右转（摇杆右`,
      },
      {
        style: {
          top: '20%',
          right: '66%',
        },
        content: `唤醒VR连接界面`,
      },
      {
        style: {
          top: '20%',
          left: '64%',
        },
        content: `双臂恢复到默认操作位`,
      },
      {
        style: {
          top: '5%',
          right: '61%',
        },
        content: `按住X键右手柄摇杆操作身体上升（摇杆向上）
          <br />
          下降（摇杆下降）和前倾（摇杆左）后仰（摇杆右）`,
      },
      {
        style: {
          top: '28%',
          right: '64%',
        },
        content: `双臂恢复到零位`,
      },
      {
        style: {
          top: '58%',
          left: '49.5%',
          width: '200px',
          textAlign: 'center',
          transform: 'translateX(-50%)',
        },
        content: `分别控制左右
          <br />
          手臂的夹爪开合`,
      },
      {
        style: {
          top: '75%',
          left: '50%',
          width: '200px',
          textAlign: 'center',
          transform: 'translateX(-50%)',
        },
        label: '竖向移动：底盘前进、后退',
        content: `按下可以操作
          <br />
          手臂跟随手柄
          <br />
          移动`,
      },
    ],
    [DeviceType.A2002]: [
      {
        style: {
          top: '5%',
          left: '64%',
        },
        content: `按住A键左手柄摇杆操作 头部 后仰（摇杆向上）
          <br />
          前倾（摇杆向下）和左转（摇杆左）右转（摇杆右）`,
      },
      {
        style: {
          top: '20%',
          right: '66%',
        },
        content: `唤醒VR连接界面`,
      },
      {
        style: {
          top: '20%',
          left: '64%',
        },
        content: `双臂恢复到零位`,
      },
      {
        style: {
          top: '5%',
          right: '61%',
        },
        content: `按住X键右手柄摇杆操作身体上升（摇杆下降）
          <br />
          下降（摇杆上升）和前倾（摇杆右）后仰（摇杆左）`,
      },
      {
        style: {
          top: '28%',
          right: '64%',
        },
        content: `抬起双手`,
      },
      {
        style: {
          top: '58%',
          left: '49.5%',
          width: '200px',
          textAlign: 'center',
          transform: 'translateX(-50%)',
        },
        content: `分别控制左右
          <br />
          手臂的夹爪开合`,
      },
      {
        style: {
          top: '75%',
          left: '50%',
          width: '200px',
          textAlign: 'center',
          transform: 'translateX(-50%)',
        },
        content: `右手柄按住该键，
          <br />
          右手柄摇杆操作
          <br />
          底盘跟随手柄移动`,
      },
    ],
  }

  const vrpanel = ref<HTMLElement | null>(null)
  const vrContainer = ref<HTMLElement | null>(null)

  interface Props {
    status: number
  }

  const _icon = computed(() => {
    return deviceStatusIcon(props.status)
  })
  const vrPanelInfo = computed(() => {
    return (
      (machineStore?.robotInfo?.machineType && vrPanelOptions[machineStore?.robotInfo?.machineType]) ||
      vrPanelOptions[DeviceType.Common]
    )
  })

  const _statusText = computed(() => {
    switch (props.status) {
      case 0:
        return $t('page.device.status.normal')
      case -1:
        return $t('page.device.status.offline')
      default:
        return $t('page.device.status.abnormal')
    }
  })
  function scaleContent(size: { width: number; height: number }) {
    // 计算缩放比例
    const scaleX = size?.width / 1804
    const scaleY = size?.height / 611
    const scale = 1
    // scale = Math.max(scaleX, scaleY)
    // 应用缩放
    if (vrpanel.value) {
      nextTick(() => {
        vrpanel.value.style.transform = `scale(${Math.min(scaleX, scale)}, ${Math.min(scaleY, scale)})`
      })
    }
  }
  onMounted(() => {
    const { size } = useResizeObserver(vrContainer.value)
    watchEffect(() => {
      scaleContent(size.value)
    })
  })
</script>

<template>
  <div ref="vrContainer" class="vr-container">
    <div v-if="!machineStore.hasCapability(SystemCapability.VRStatus)" class="flex-center no-capability-text">
      设备不支持上报VR状态
    </div>
    <div v-else ref="vrpanel" class="vrpanel-container">
      <div class="vrpanel-card">
        <!-- <div class="flex gap-16px items-center font-size-huge">
        连接状态:
        <div class="flex gap-4px items-center">
          <svg-icon :local-icon="icon"></svg-icon>
          {{ statusText }}
        </div>
      </div> -->
        <p class="vrpanel-card-helpinfo">
          连接手柄后，点击按钮
          <br />
          可进行自检，具体参考右图
          <br />
          若按键后高亮，则该按钮正常
          <br />
          若按键后无反应，则该按钮异常
        </p>
        <p class="vrpanel-card-helpinfo">
          左右手柄分别
          <br />
          对应左右末端执行器和手臂
        </p>
      </div>
      <!---->
      <!-- <div style="position: absolute; z-index: 10; opacity: 0.001">2</div> -->
      <div class="pico-container">
        <img class="pico-img" src="@/assets/imgs/vr-controller.svg" />
        <img class="pico-lines" src="@/assets/imgs/vr-lines.svg" srcset="" />
        <div
          v-for="(item, key) in vrPanelInfo"
          :key="key"
          class="pico-key-point"
          :name="item.label"
          :style="item.style"
          v-html="item.content"></div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .vr-container {
    width: 100%;
    height: 100%;
  }

  .vrpanel-container {
    position: relative;
    width: 100%;
    max-width: 100%;
    height: calc(100% - 48px);
    margin: 0 auto;

    // outline: 1px solid rgb(255 255 255 / 20%);
  }

  .vrpanel-card {
    position: absolute;
    bottom: 0%;
    left: 15%;
    max-width: 340px;

    // padding-bottom: 50px;

    .vrpanel-card-helpinfo {
      margin-top: 1rem;
      font-size: 0.9rem;
      line-height: 1rem;
    }
  }

  .pico-container {
    position: absolute;
    top: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    font-size: 0.9rem;
    transform: translateZ(0);

    .pico-img {
      position: absolute;
      top: 0;
      width: 100%;
      max-height: 100%;
    }
  }

  .pico-lines {
    position: absolute;
    top: 0;
    width: 100%;
    max-height: 100%;
  }

  .pico-key-point {
    position: absolute;
    width: max-content;
    margin-top: -8px;
    margin-left: -8px;
    line-height: 1rem;
  }
</style>
