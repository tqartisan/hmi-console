import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { MicrophoneState, PowerChargState, SetupStoreId, SpeakerMode, SystemCapability } from '@/enum'
import { useVoiceFeedback } from '@/hooks/business/use-voice-feedback'
import {
  fetchGetAudioStatus,
  fetchGetCapabilities,
  fetchGetDeviceTypeDetail,
  fetchGetDeviceTypeList,
  fetchPostAudioStatus,
} from '@/service/api'
import { fetchGetDeviceStatus } from '@/service/api/robot'
import { logger } from '@/utils/logger'
import { useAuthStore } from '../auth'

export const useMachineStore = defineStore(SetupStoreId.Machine, () => {
  const { sendJointStatusWarningVoice, sendBatteryLowVoice } = useVoiceFeedback()
  const authStore = useAuthStore()

  const robotInfo = ref<Api.Robot.RobotInfo>({
    aid: '',
    endEffectorType: '',
    machineType: '',
    versionList: [],
    cameraInfo: { config: '', cameraNames: [] },
  })
  const capabilityModules = ref<Api.Robot.CapModules>()
  const audioStatus = ref<Api.Robot.AudioStatus>({
    microphone: {
      status: MicrophoneState.Silent,
    },
    speaker: {
      status: SpeakerMode.Off,
    },
  })
  const deviceInfo = ref<App.Device.DeviceType>()
  const deviceStatus = ref<Api.Robot.DeviceStatus>()

  // loading 状态
  const loading = ref(false)
  // 是否已初始化
  const isInitialized = ref(false)

  // 获取设备状态定时器
  let deviceStatusTimer: NodeJS.Timeout | null = null

  // 电量过低提示次数
  const lowPowerCount = ref(0)
  const lowPowerTimer = ref(null as any)

  // 上一次电机异常错误
  const lastJointError = ref(false)

  /**
   * 检查系统是否具有某个能力
   * @param capability - 能力模块名称
   * @returns 是否存在该能力
   */
  const hasCapability = (capability: SystemCapability | string): boolean => {
    for (const [key, value] of Object.entries(capabilityModules.value ?? [])) {
      if (key === capability) {
        return value?.support ?? false
      }
    }
    return false
  }

  /**
   * 获取机器信息和支持的能力列表
   */
  const getCapabilities = async () => {
    loading.value = true
    try {
      const { data, error } = await fetchGetCapabilities()
      if (error || data.agentHost == null) {
        logger.error('fetchGetCapabilities failed', error, data)
        window.$message?.error(`获取设备能力失败! error: ${error}`)
      } else if (data) {
        capabilityModules.value = data.modules
        robotInfo.value = {
          ...data.robotInfo,
          versionList: data.robotInfo.versionList?.filter((version: any) => version.moduleName !== 'HMI') ?? [],
        }
        logger.debug('got capabilities and robot info', capabilityModules.value, robotInfo.value)
      }
      return { data, error }
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取设备类型信息（urdf）
   */
  const getDeviceTypeInfo = async (force = false) => {
    if (!force && (deviceInfo.value || !authStore.isLogin)) return
    const params = {
      deviceBodyName: robotInfo.value.machineType,
      deviceEndName: robotInfo.value.endEffectorType,
      deviceCameraName: robotInfo.value.cameraInfo.config || '',
    }
    const { error: listError, data: listData } = await fetchGetDeviceTypeList(params)
    if (listError || !listData) {
      logger.error('fetchGetDeviceTypeList failed', listError)
      window.$message?.error(`获取设备类型信息失败! error: ${listError}`)
      return
    }
    if (!listData.results.length) {
      logger.error('device type not found with params', params)
      return
    }
    const { error: detailError, data: detailData } = await fetchGetDeviceTypeDetail(listData.results[0].id!)
    if (detailError) {
      logger.error('fetchGetDeviceTypeList failed', detailError)
      window.$message?.error(`获取设备类型信息失败! error: ${detailError}`)
      return
    }
    deviceInfo.value = detailData
    logger.debug('got device type info', deviceInfo.value)
  }

  /**
   * 获取语音相关状态
   */
  const getAudioStatus = async () => {
    if (!hasCapability(SystemCapability.Audio)) return
    const { error, data } = await fetchGetAudioStatus()
    if (error) {
      logger.error('fetchGetAudioStatus failed', error)
      window.$message?.error(`获取语音状态失败! error: ${error}`)
      return
    }
    audioStatus.value = data
  }

  /**
   * 设置麦克风状态
   * @param status - 状态
   */
  const setAudioStatusMicrophone = async (status: number) => {
    const { error } = await fetchPostAudioStatus({ microphone: { status } })
    if (error) {
      logger.error('setAudioStatusMicrophone failed', error)
      window.$message?.error(`设置麦克风状态失败! error: ${error}`)
      return
    }
    audioStatus.value.microphone!.status = status
  }

  /**
   * 设置扬声器状态
   * @param status - 状态
   */
  const setAudioStatusSpeaker = async (status: number) => {
    const { error } = await fetchPostAudioStatus({ speaker: { status } })
    if (error) {
      logger.error('setAudioStatusSpeaker failed', error)
      window.$message?.error(`设置扬声器状态失败! error: ${error}`)
      return
    }
    audioStatus.value.speaker!.status = status
  }

  /**
   * 获取设备状态
   */
  const getDeviceStatus = async () => {
    const { error, data } = await fetchGetDeviceStatus()
    if (error) {
      logger.error('fetchGetDeviceStatus failed', error)
      window.$message?.error(`获取设备状态失败! error: ${error}`)
      return
    }
    deviceStatus.value = data
  }

  /**
   *停设备状态定时查询
   */
  const stopDeviceStatusPolling = () => {
    if (deviceStatusTimer) {
      clearInterval(deviceStatusTimer)
      deviceStatusTimer = null
    }
  }

  /**
   *启动设备状态定时查询
   */
  const startDeviceStatusPolling = () => {
    //先立即查询一次
    getDeviceStatus()

    //启动每1分钟的定时查询
    stopDeviceStatusPolling()
    deviceStatusTimer = setInterval(() => {
      getDeviceStatus()
    }, 60000) // 60000ms = 1分钟
  }

  function clearLowPower() {
    lowPowerCount.value = 0
    lowPowerTimer.value && clearTimeout(lowPowerTimer.value)
    lowPowerTimer.value = null
  }

  // 语音电量提示
  async function lowPowerVoiceFeedback(capacity: number) {
    if (!lowPowerTimer.value) {
      if (lowPowerCount.value >= 3) {
        return
      }
      lowPowerTimer.value = setTimeout(
        () => {
          sendBatteryLowVoice(capacity)
          lowPowerCount.value++
          lowPowerVoiceFeedback(capacity)
          lowPowerTimer.value && clearTimeout(lowPowerTimer.value)
          lowPowerTimer.value = null
        },
        1000 * 60 * 2
      )
    }
  }

  watch(deviceStatus, val => {
    if (!val) return

    // 若此次查询与上次不同，则播报电机状态
    const after = val?.jointSensors.some(item => item.errorCode !== 0)
    if (lastJointError.value !== after && after) {
      sendJointStatusWarningVoice(after)
      lastJointError.value = after
    }

    // 电量低，播报3次后停止播报
    if (val.battery.capacity <= 20 && val.battery.state === PowerChargState.Kundefined) {
      lowPowerVoiceFeedback(val.battery.capacity)
    } else {
      clearLowPower()
    }
  })

  /**
   * 初始化机器相关数据
   */
  const init = async () => {
    if (isInitialized.value) return
    logger.debug('init machine store')
    // 获取机器人能力和基本信息
    loading.value = true
    await getCapabilities()
    loading.value = false

    // 获取语音相关状态
    getAudioStatus()

    // 启动设备状态定时查询
    startDeviceStatusPolling()

    // 获取机器设备类型ID和urdf（查平台，需要登陆，若没登陆，则会在任务中心页面进行查询）
    if (authStore.isLogin) {
      getDeviceTypeInfo()
    }
    isInitialized.value = true
  }

  // 在store销毁时清理定时器
  const destroy = () => {
    stopDeviceStatusPolling()
  }

  return {
    robotInfo,
    capabilityModules,
    audioStatus,
    deviceStatus,
    deviceInfo,
    isInitialized,
    getAudioStatus,
    setAudioStatusMicrophone,
    setAudioStatusSpeaker,
    getCapabilities,
    hasCapability,
    getDeviceTypeInfo,
    getDeviceStatus,
    init,
    destroy,
    // 供外部手动控制定时器
    startDeviceStatusPolling,
    stopDeviceStatusPolling,
  }
})
