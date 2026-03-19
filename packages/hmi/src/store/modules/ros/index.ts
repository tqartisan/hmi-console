import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { deviceBaseInfo, rosTopics } from '@/constants/business'
import { DeviceType, PowerChargState, RosTopicName, SetupStoreId, SystemCapability } from '@/enum'
import useWebSocket from '@/service/request/web-socket'
import { useMachineStore } from '@/store/modules/machine'

export const useRosStore = defineStore(SetupStoreId.Ros, () => {
  const machineStore = useMachineStore()
  const { VITE_WEBSOCKET_URL } = import.meta.env
  const { status, message, connect, disconnect, send } = useWebSocket({
    url: VITE_WEBSOCKET_URL,
    rosTopics,
  })

  // 存储最新的数据，供页面使用
  const jointsState = ref<Api.Ros.AGIRosJointState>()
  const machineData = ref<Api.Ros.MachineData>({
    powerInfo: {
      powerState: '',
      capacity: 0,
    },
    motorState: false,
    mainStatus: 0,
    faultInfo: [],
  })
  // 电量过低提示次数
  const lowPowerCount = ref(0)
  const lowPowerTimer = ref(null as any)
  const vrState = ref<Api.Ros.VRState>()
  const rosDetails = computed(() => {
    const height = jointsState.value?.positions?.[3]
    // const deg = MathUtils.radToDeg(jointsState.value?.positions?.[2] || 0)
    return {
      currentHeight: calculationHeight(height, jointsState.value?.positions?.[2] || 0),
      headPitchRad: jointsState.value?.positions?.[0],
      radian1: jointsState.value?.positions?.[1],
      bodyPitchRad: jointsState.value?.positions?.[2],
    }
  })

  // 计算实际高度
  function calculationHeight(height?: number, deg?: number) {
    if (!height && height !== 0) return
    const deviceInfo =
      (machineStore?.machineInfo?.machineType && deviceBaseInfo[machineStore?.machineInfo?.machineType]) ||
      deviceBaseInfo[DeviceType.Common]
    const allHeight = deviceInfo.allHeight
    const upHeight = deviceInfo.upHeight
    return Math.round(allHeight - upHeight + upHeight * Math.cos(deg || 0) - (height || 0))
  }

  async function connectWs() {
    connect()
  }

  async function disconnectWs() {
    disconnect()
  }

  async function sendMessage(message: any) {
    send(message)
  }

  function clearLowPower() {
    lowPowerCount.value = 0
    lowPowerTimer.value && clearTimeout(lowPowerTimer.value)
    lowPowerTimer.value = null
  }
  // 语音电量提示
  async function voiceFeedback() {
    if (!lowPowerTimer.value) {
      if (lowPowerCount.value >= 3) {
        return
      }
      lowPowerTimer.value = setTimeout(
        () => {
          sendVoiceFeedMessage({
            description: '电量不足,请及时充电',
            numeric_data: machineData.value.powerInfo.capacity,
            report_type: 5,
          })
          lowPowerCount.value++
          voiceFeedback()
          lowPowerTimer.value && clearTimeout(lowPowerTimer.value)
          lowPowerTimer.value = null
        },
        1000 * 60 * 2
      )
    }
  }
  async function sendVoiceFeedMessage(message: any) {
    if (
      (message.report_type === 6 || Number(machineStore.audioStatus.speaker) === 0) &&
      machineStore.hasCapability(SystemCapability.Audio)
    ) {
      send(
        JSON.stringify({
          topic: RosTopicName.VoiceFeedback,
          op: 'publish',
          msg: {
            header: {
              stamp: {
                sec: 0,
                nanosec: 0,
              },
              frame_id: '',
            },
            report_type: 1,
            status_flag: false,
            numeric_data: 0,
            description: '',
            extended_data: '',
            ...message,
          },
        })
      )
    }
  }

  watch(message, val => {
    // 根据消息topic进行区分，将消息内容放到不同变量中返回，页面中可关注不同变量进行相应的展示
    if (!val) {
      jointsState.value = undefined
      vrState.value = undefined
    } else if (val.topic === RosTopicName.AgiRosJointStates) {
      // 判断两次的值是否一致
      const before = jointsState.value?.error_codes?.some(item => item !== 0)
      const after = val.msg?.error_codes?.some(item => item !== 0)

      if (before !== after && after) {
        sendVoiceFeedMessage({
          description: '电机状态异常',
        })
      }
      if (machineStore?.machineInfo?.machineType === DeviceType.A2002) {
        if (val.msg?.positions && val.msg.positions[3]) {
          val.msg.positions[3] = Math.abs(val.msg.positions[3] * 1000)
        }
      }
      jointsState.value = val.msg
    } else if (val.topic === RosTopicName.VrStream) {
      vrState.value = val.msg
    } else if (val.topic === RosTopicName.MachineDataTopic) {
      machineData.value = JSON.parse(val.msg?.data || '{powerInfo:{}}')

      if (
        machineData.value.powerInfo.capacity <= 20 &&
        machineData.value.powerInfo.powerState === PowerChargState.Kundefined
      ) {
        voiceFeedback()
      } else {
        clearLowPower()
      }
    }
  })

  watch(status, val => {
    console.warn('ws status change:', val)
  })

  return {
    connectWs,
    disconnectWs,
    sendMessage,
    calculationHeight,
    sendVoiceFeedMessage,
    jointsState,
    vrState,
    rosDetails,
    machineData,
  }
})
