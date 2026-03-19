<script setup lang="tsx">
  import { nextTick, ref, watch } from 'vue'
  import { SystemCapability } from '@/enum'
  import { useMachineStore } from '@/store/modules/machine'
  import urdf from '@/views/operate/modules/urdf.vue'

  defineOptions({
    name: 'Robot',
  })

  const props = defineProps<Props>()
  const urdfRef = ref<InstanceType<typeof urdf> | null>(null)
  const machineStore = useMachineStore()

  interface Props {
    jointDetails: {
      [key: string]: any
    }
    show: boolean
  }

  watch(
    () => props.show,
    val => {
      if (val && urdfRef.value) {
        nextTick(() => {
          urdfRef.value?.resize()
        })
      }
    }
  )
</script>

<template>
  <div class="robot-view-container">
    <div v-if="!machineStore.hasCapability(SystemCapability.MotorStatus)" class="flex-center no-capability-text">
      设备不支持上报本体电机状态
    </div>
    <div v-else class="robot-view-inner-container">
      <urdf
        v-if="machineStore.deviceInfo?.urdfFile"
        ref="urdfRef"
        :url="machineStore.deviceInfo?.urdfFile"
        :enable-rotation="false"
        :file-key="`${machineStore.deviceInfo?.id}`"
        :joint-details="props.jointDetails"
        :urdf-asset-files="machineStore.deviceInfo?.urdfAssetFiles"></urdf>
      <div v-else class="no-urdf-container">
        <div v-if="machineStore.deviceInfo?.id" class="no-urdf-text">
          如需显示URDF图像，请在平台侧上传对应设备类型的URDF文件
        </div>
        <div class="joint-sensors-grid">
          <div
            v-for="sensor in machineStore.deviceStatus?.jointSensors"
            :key="sensor.jointName"
            class="joint-sensor-card"
            :class="sensor.errorCode === 0 ? 'sensor-normal' : 'sensor-error'">
            <div class="sensor-name">{{ sensor.jointName }}</div>
            <div class="sensor-status">
              <span v-if="sensor.errorCode === 0" class="status-tag normal">正常</span>
              <span v-else class="status-tag error">异常</span>
            </div>
            <div class="sensor-temp">{{ sensor.temperature }}°C</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped>
  .robot-view-container {
    display: flex;
    align-items: start;
    justify-content: center;
    height: 100%;
  }

  .robot-view-inner-container {
    display: flex;
    column-gap: 200px;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .robot-view-front-container {
    position: relative;
    width: 100%;

    /* width: 500px; */
    height: 100%;
  }

  .no-urdf-container {
    height: 100%;

    .no-urdf-text {
      text-align: center;
    }
  }

  .robot-img {
    width: 360px;
    height: 100%;
  }

  .key-point {
    position: absolute;
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .key-point-left {
    flex-direction: row;
  }

  .key-point-right {
    flex-direction: row-reverse;
  }

  .key-point-line-vertical {
    width: 1px;
    height: 100%;
    background-image: linear-gradient(to bottom, gray 0%, gray 50%, transparent 50%);
    background-repeat: repeat-x;
    background-size: 10px 1px; /* 第一个值是虚线段长度，第二个值是虚线高度 */
  }

  .key-point-line {
    width: 140px;
    height: 1px;
    background-image: linear-gradient(to right, gray 0%, gray 50%, transparent 50%);
    background-repeat: repeat-x;
    background-size: 10px 1px; /* 第一个值是虚线段长度，第二个值是虚线高度 */
  }

  .key-point-tag {
    width: max-content;
  }

  .robot-view-side-container {
    position: relative;
    width: 500px;
  }

  .joint-sensors-grid {
    display: flex;
    flex-flow: column wrap;
    gap: 12px;
    align-content: flex-start;
    height: 100%;
    padding: 16px;
  }

  .joint-sensor-card {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 6px 8px;
    background: #1a1a1a;
    border: 1px solid rgb(255 255 255 / 10%);
    border-radius: 4px;
  }

  .sensor-name {
    font-size: 14px;
    font-weight: 500;
    color: #ccc;
    text-align: center;
    word-break: break-all;
  }

  .sensor-status {
    display: flex;
    align-items: center;
  }

  .status-tag {
    padding: 1px 8px;
    font-size: 11px;
    border-radius: 4px;
  }

  .status-tag.normal {
    color: #52c41a;
    background: rgb(82 196 26 / 15%);
  }

  .status-tag.error {
    color: #ff4d4f;
    background: rgb(255 77 79 / 15%);
  }

  .sensor-temp {
    font-size: 14px;
    color: #aaa;
  }
</style>
