<script setup lang="tsx">
  import { storeToRefs } from 'pinia'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { MicrophoneState, SpeakerMode, SystemCapability } from '@/enum'
  import { $t } from '@/locales'
  import { fetchPostServiceControl } from '@/service/api'
  import { useMachineStore } from '@/store/modules/machine'
  import BaseConfig from './modules/base-config.vue'
  import FaultManagement from './modules/fault-management.vue'

  enum ConfigType {
    // 本体参数
    parameter = 1,
  }

  enum ServiceType {
    Microphone = 'microphone',
    Speaker = 'speaker',
    Camera = 'camera',
  }

  const { robotInfo, audioStatus, deviceInfo } = storeToRefs(useMachineStore())

  const {
    hasCapability,
    setAudioStatusSpeaker,
    setAudioStatusMicrophone,
    getAudioStatus,
    getCapabilities,
    getDeviceStatus,
  } = useMachineStore()

  // 计算按钮是否禁用
  const isAudioDisabled = computed(() => !hasCapability(SystemCapability.Audio))
  const isCameraDisabled = computed(() => !hasCapability(SystemCapability.Camera))
  const isParametersDisabled = computed(() => !hasCapability(SystemCapability.Control))
  const isFaultInfoDisabled = computed(() => !hasCapability(SystemCapability.FaultInfo))
  const configDrawer = ref({
    show: false,
    type: ConfigType.parameter,
  })

  const loading = reactive<{ [key: string]: any }>({
    [ServiceType.Microphone]: false,
    [ServiceType.Speaker]: false,
    [ServiceType.Camera]: false,
  })

  const speakerSettingFun = async (value: number) => {
    await setAudioStatusSpeaker(value)
    window.$message?.success($t('common.success'))
    // todo machineinfo变化，是否要和以前一样重载静态路由
  }

  const microphoneSettingFun = async (value: number) => {
    await setAudioStatusMicrophone(value)
    window.$message?.success($t('common.success'))
    // todo machineinfo变化，是否要和以前一样重载静态路由
  }

  const cameraSettingFun = async (params: any) => {
    const { error } = await fetchPostServiceControl(params)
    if (error) {
      return
    }
    window.$message?.success($t('common.success'))
  }

  const serviceFun = async (type: ServiceType, isOpen?: boolean) => {
    loading[type] = true

    try {
      if (type === ServiceType.Speaker) {
        await speakerSettingFun(isOpen ? SpeakerMode.Off : SpeakerMode.On)
      } else if (type === ServiceType.Camera) {
        await cameraSettingFun({
          action: 'restart',
          serviceType: type,
        })
      } else if (type === ServiceType.Microphone) {
        await microphoneSettingFun(isOpen ? MicrophoneState.Silent : MicrophoneState.WakeOnly)
      }
    } finally {
      loading[type] = false
    }
  }

  const handleServiceClick = (type: ServiceType) => {
    if (loading[type]) {
      return
    }

    // 检查能力
    if (type === ServiceType.Microphone || type === ServiceType.Speaker) {
      if (isAudioDisabled.value) {
        return
      }
    } else if (type === ServiceType.Camera) {
      if (isCameraDisabled.value) {
        return
      }
    }

    let text = `${$t('common.confirm')}`
    let isOpen = false

    if (type === ServiceType.Microphone) {
      isOpen = Number(audioStatus.value.microphone?.status) !== MicrophoneState.Silent
      text += `${isOpen ? $t('common.close') : $t('common.open')}${$t('page.operate.mic')}`
    } else if (type === ServiceType.Speaker) {
      isOpen = Number(audioStatus.value.speaker?.status) === SpeakerMode.On
      text += `${isOpen ? $t('common.close') : $t('common.open')}${$t('page.operate.volume')}`
    } else if (type === ServiceType.Camera) {
      text += `${$t('common.restart')}${$t('page.operate.camera')}`
    }

    window.$dialog?.info({
      title: $t('common.tip'),
      content: text,
      positiveText: $t('common.confirm'),
      negativeText: $t('common.cancel'),
      onPositiveClick: () => {
        serviceFun(type, isOpen)
      },
    })
  }

  function configClick(type: ConfigType) {
    if (isParametersDisabled.value) {
      return
    }
    configDrawer.value.type = type
    configDrawer.value.show = true
  }

  onMounted(() => {
    getCapabilities()
    getAudioStatus()
    getDeviceStatus()
  })
</script>

<template>
  <div class="main-content operate-box">
    <div class="main-content-border">
      <div class="main-content-wrap operate-main-wrap p-40px flex gap-48px text-primary-color">
        <!-- 左侧：本体控制 -->
        <div class="left-control-panel">
          <div class="panel-title">本体控制</div>

          <!-- 机器信息 -->
          <div class="robot-info-box">
            <n-descriptions label-placement="left" :column="1" size="small">
              <n-descriptions-item :label="$t('page.operate.system.snCode')">
                {{ robotInfo.aid }}
              </n-descriptions-item>
              <n-descriptions-item :label="$t('page.operate.system.deviceType')">
                {{ deviceInfo?.name }}
              </n-descriptions-item>
              <n-descriptions-item :label="$t('page.operate.system.machineType')">
                {{ robotInfo.machineType }}
              </n-descriptions-item>
              <n-descriptions-item :label="$t('page.operate.system.eeType')">
                {{ robotInfo.endEffectorType }}
              </n-descriptions-item>
              <n-descriptions-item :label="$t('page.operate.system.cameraType')">
                {{ robotInfo.cameraInfo.config }}
              </n-descriptions-item>
              <template v-if="robotInfo.versionList && robotInfo.versionList.length <= 2">
                <n-descriptions-item
                  v-for="item in robotInfo.versionList"
                  :key="item.moduleName"
                  :label="item.moduleName">
                  {{ item.version }}
                </n-descriptions-item>
              </template>
              <n-descriptions-item
                v-else-if="robotInfo.versionList && robotInfo.versionList.length > 2"
                label="模块版本">
                <n-popover trigger="click" placement="right">
                  <template #trigger>
                    <span style="color: rgb(var(--primary-color)); cursor: pointer">查看</span>
                  </template>
                  <div style="max-height: 300px; overflow-y: auto">
                    <n-descriptions label-placement="left" :column="1" size="small">
                      <n-descriptions-item
                        v-for="item in robotInfo.versionList"
                        :key="item.moduleName"
                        :label="item.moduleName">
                        {{ item.version }}
                      </n-descriptions-item>
                    </n-descriptions>
                  </div>
                </n-popover>
              </n-descriptions-item>
            </n-descriptions>
          </div>

          <!-- 操作按钮 2x2 网格 -->
          <div class="control-buttons-grid">
            <!-- 麦克风 -->
            <div
              class="control-button"
              :class="{
                'is-loading': loading[ServiceType.Microphone],
                'is-active': Number(audioStatus.microphone?.status) !== MicrophoneState.Silent,
                'is-disabled': isAudioDisabled,
              }"
              @click="handleServiceClick(ServiceType.Microphone)">
              <div
                class="button-icon"
                :class="{
                  'icon-active': !isAudioDisabled && Number(audioStatus.microphone?.status) !== MicrophoneState.Silent,
                  'icon-inactive':
                    !isAudioDisabled && Number(audioStatus.microphone?.status) === MicrophoneState.Silent,
                }">
                <svg-icon
                  :icon="
                    Number(audioStatus.microphone?.status) === MicrophoneState.Silent
                      ? 'clarity:microphone-mute-solid'
                      : 'clarity:microphone-solid'
                  "></svg-icon>
              </div>
              <div class="button-label">语音助手</div>
              <div class="button-status">
                <span v-if="isAudioDisabled">设备不支持</span>
                <span v-else-if="loading[ServiceType.Microphone]">
                  {{ Number(audioStatus.microphone?.status) === MicrophoneState.Silent ? '开启中...' : '关闭中...' }}
                </span>
                <span v-else>
                  {{ Number(audioStatus.microphone?.status) === MicrophoneState.Silent ? '已关闭' : '已开启' }}
                </span>
              </div>
            </div>

            <!-- 扬声器 -->
            <div
              class="control-button"
              :class="{
                'is-loading': loading[ServiceType.Speaker],
                'is-active': Number(audioStatus.speaker?.status) === SpeakerMode.On,
                'is-disabled': isAudioDisabled,
              }"
              @click="handleServiceClick(ServiceType.Speaker)">
              <div
                class="button-icon"
                :class="{
                  'icon-active': !isAudioDisabled && Number(audioStatus.speaker?.status) === SpeakerMode.On,
                  'icon-inactive': !isAudioDisabled && Number(audioStatus.speaker?.status) !== SpeakerMode.On,
                }">
                <svg-icon
                  :icon="
                    Number(audioStatus.speaker?.status) === SpeakerMode.On
                      ? 'material-symbols:volume-up'
                      : 'material-symbols:volume-off'
                  "></svg-icon>
              </div>
              <div class="button-label">扬声器</div>
              <div class="button-status">
                <span v-if="isAudioDisabled">设备不支持</span>
                <span v-else-if="loading[ServiceType.Speaker]">
                  {{ Number(audioStatus.speaker?.status) === SpeakerMode.On ? '关闭中...' : '开启中...' }}
                </span>
                <span v-else>{{ Number(audioStatus.speaker?.status) === SpeakerMode.On ? '已开启' : '已关闭' }}</span>
              </div>
            </div>

            <!-- 摄像头重启 -->
            <div
              class="control-button"
              :class="{ 'is-loading': loading[ServiceType.Camera], 'is-disabled': isCameraDisabled }"
              @click="handleServiceClick(ServiceType.Camera)">
              <div class="button-icon">
                <svg-icon icon="mynaui:video-solid"></svg-icon>
              </div>
              <div class="button-label">相机重启</div>
              <div class="button-status">
                <span v-if="isCameraDisabled">设备不支持</span>
                <span v-else-if="loading[ServiceType.Camera]">重启中...</span>
              </div>
            </div>

            <!-- 参数设置 -->
            <div
              class="control-button"
              :class="{ 'is-disabled': isParametersDisabled }"
              @click="configClick(ConfigType.parameter)">
              <div class="button-icon">
                <svg-icon icon="material-symbols:tune"></svg-icon>
              </div>
              <div class="button-label">{{ $t('page.operate.robotConfig') }}</div>
              <div v-if="isParametersDisabled" class="button-status">设备不支持</div>
            </div>
          </div>
        </div>

        <!-- 右侧：故障管理 -->
        <fault-management :disabled="isFaultInfoDisabled" />
      </div>

      <!-- <div class="flex flex-col items-center gap-20px global-operate-btn-box">
        <n-button
          size="large"
          :bordered="false"
          text
          class="global-operate-stop-btn text-primary-color font-size-huge global-disabled-btn">
          {{ $t('page.operate.emergencyStop') }}
        </n-button>
        <div class="flex-center text-primary-color global-operate-action-btn" @click="configClick(ConfigType.system)">
          {{ $t('page.operate.basicConfig') }}
        </div>
        <div
          v-if="deviceJointsData.length"
          class="flex-center text-primary-color global-operate-action-btn"
          @click="configClick(ConfigType.parameter)">
          {{ $t('page.operate.robotConfig') }}
        </div>
        <div class="flex-center text-primary-color global-operate-action-btn" @click="posReset">
          {{ $t('page.operate.completePosReset') }}
        </div>
        <div class="flex-center text-primary-color global-operate-action-btn global-disabled-btn">
          {{ $t('page.operate.faultClear') }}
        </div>
        <div
          class="flex-center text-primary-color global-operate-action-btn"
          @click="configClick(ConfigType.service)">
          {{ $t('page.operate.serviceConfig') }}
        </div>
        <div
          class="flex-center text-primary-color global-operate-action-btn"
          @click="configClick(ConfigType.systemInfo)">
          {{ $t('page.operate.system.infoTitle') }}
        </div>
      </div> -->
    </div>
    <template v-if="configDrawer.show">
      <base-config v-if="configDrawer.type === ConfigType.parameter" v-model:visible="configDrawer.show"></base-config>
    </template>
  </div>
</template>

<style lang="scss" scoped>
  .operate-box {
    display: flex;
    flex-direction: column;
    height: 100%;

    .main-content-border {
      display: flex;
      flex: 1;
      flex-direction: column;
      overflow: hidden;
    }

    .operate-main-wrap {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .main-content-header {
      margin-left: 80px;
      font-size: 22px;
      font-weight: bold;
    }

    .input-box {
      background: transparent;
      border: solid 1px var(--text-gray-color);
      border-radius: var(--border-base-radius);
    }

    .operate-log-border {
      border-bottom: 1px solid var(--border-base-color);
    }

    // 左侧控制面板
    .left-control-panel {
      display: flex;
      flex-shrink: 0;
      flex-direction: column;
      width: 400px;
      height: 100%;

      .panel-title {
        margin-bottom: 12px;
        font-size: 20px;
        font-weight: 600;
        color: var(--primary-color);
      }

      .panel-title::before {
        position: relative;
        top: 2px;
        display: inline-block;
        width: 4px;
        height: 20px;
        margin-right: 8px;
        content: '';
        background: rgb(var(--primary-color));
      }

      .robot-info-box {
        padding: 20px;
        margin-bottom: 16px;
        background: rgb(255 255 255 / 5%);
        border: 1px solid rgb(255 255 255 / 8%);
        border-radius: 8px;
      }

      .control-buttons-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;

        .control-button {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 128px;
          min-height: 120px;
          padding: 24px 16px;
          overflow: hidden;
          cursor: pointer;
          background: linear-gradient(135deg, rgb(255 255 255 / 10%), rgb(255 255 255 / 6%));
          border: 2px solid rgb(255 255 255 / 15%);
          border-radius: 16px;
          transition: all 0.3s ease;

          /* 添加微妙的光泽效果 */
          &::before {
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            content: '';
            background: linear-gradient(90deg, transparent, rgb(255 255 255 / 10%), transparent);
            transition: left 0.5s ease;
          }

          &:hover {
            background: linear-gradient(135deg, rgb(255 255 255 / 15%), rgb(255 255 255 / 10%));
            border-color: var(--primary-color);
            border-width: 2px;
            box-shadow:
              0 6px 20px rgb(0 0 0 / 30%),
              inset 0 1px 0 rgb(255 255 255 / 20%);
            transform: translateY(-4px) scale(1.02);

            &::before {
              left: 100%;
            }
          }

          &:active {
            transform: translateY(-2px) scale(0.98);
          }

          &.is-loading {
            pointer-events: none;
            cursor: not-allowed;
            opacity: 0.6;

            .button-icon {
              animation: pulse 1.5s infinite;
            }
          }

          &.is-disabled {
            pointer-events: none;
            cursor: not-allowed;
            opacity: 0.4;
            filter: grayscale(100%);

            &:hover {
              background: linear-gradient(135deg, rgb(255 255 255 / 8%), rgb(255 255 255 / 5%));
              border-color: rgb(255 255 255 / 15%);
              border-width: 1px;
              box-shadow: none;
              transform: none;
            }
          }

          &.is-active {
            /* 不改变背景色和边框，只改变图标颜色 */
          }

          .button-icon {
            margin-bottom: 10px;
            font-size: 40px;
            color: var(--primary-color);
            filter: drop-shadow(0 2px 4px rgb(0 0 0 / 30%));
            transition: all 0.3s ease;

            &.icon-active {
              color: #10b981;
            }

            &.icon-inactive {
              color: #ef4444;
            }
          }

          .button-label {
            margin-bottom: 4px;
            font-size: 16px;
            font-weight: 600;
            text-align: center;
            text-shadow: 0 1px 2px rgb(0 0 0 / 30%);
          }

          .button-status {
            font-size: 14px;
            color: var(--text-shallow-color);
            text-align: center;
          }
        }
      }
    }

    @keyframes pulse {
      0%,
      100% {
        opacity: 1;
      }

      50% {
        opacity: 0.5;
      }
    }
  }
</style>
