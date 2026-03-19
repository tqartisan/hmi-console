/**
 * 语音播报 Hook
 * 用于替代原来通过 ROS Bridge 发送的语音播报，改为调用 API 形式
 */
import { SystemCapability } from '@/enum'
import { fetchPostAudioPlay } from '@/service/api'
import { useMachineStore } from '@/store/modules/machine'

/** 语音播报类型 */
export enum VoiceReportType {
  /** 状态检查与预警 */
  StatusCheck = 1,
  /** 任务倒计时播报 */
  Countdown = 2,
  /** 进度与状态播报 */
  Progress = 3,
  /** 任务结束播报 */
  TaskEnd = 4,
  /** 电池电量不足 */
  BatteryLow = 5,
}

/** 语音播报状态标志 */
export enum VoiceStatusFlag {
  /** 正常/成功 */
  Normal = 1,
  /** 异常/失败 */
  Abnormal = 2,
}

/** 语音播报参数 */
export interface VoiceFeedbackParams {
  /** 类型（必选） */
  reportType: VoiceReportType
  /** 通用状态标志 (1=正常/成功, 2=异常/失败)，配合reportType的1、4状态，确定语音播报内容 */
  statusFlag?: VoiceStatusFlag
  /** 数值数据 (倒计时、持续时间等)，配合reportType的 2 状态，确定播报内容 */
  numericData?: number
  /** 语音播报内容，当上述无法确定播报内容时，会播报此内容 */
  broadcastContent?: string
  /** 扩展字段 */
  extendedData?: Record<string, any>
}

/**
 * 使用语音播报
 */
export function useVoiceFeedback() {
  const machineStore = useMachineStore()

  /**
   * 发送语音播报
   * @param params 语音播报参数
   */
  const sendVoiceFeedback = async (params: VoiceFeedbackParams) => {
    // 检查设备是否支持语音功能
    if (!machineStore.hasCapability(SystemCapability.Audio)) {
      return
    }

    try {
      await fetchPostAudioPlay({
        reportType: params.reportType,
        statusFlag: params.statusFlag,
        numericData: params.numericData,
        broadcastContent: params.broadcastContent,
        extendedData: params.extendedData,
      })
    } catch (error) {
      console.error('语音播报发送失败:', error)
    }
  }

  /**
   * 状态检查与预警播报，目前只有电机状态异常
   * @param isNormal 是否正常
   */
  const sendJointStatusWarningVoice = (isNormal: boolean) => {
    return sendVoiceFeedback({
      reportType: VoiceReportType.StatusCheck,
      statusFlag: isNormal ? VoiceStatusFlag.Normal : VoiceStatusFlag.Abnormal,
      broadcastContent: isNormal ? '电机状态正常' : '电机状态异常',
    })
  }

  /**
   * 倒计时播报
   * @param value 倒计时数值
   */
  const sendCountdownVoice = (value: number) => {
    return sendVoiceFeedback({
      reportType: VoiceReportType.Countdown,
      numericData: value,
    })
  }

  /**
   * 进度与状态播报
   * @param broadcastContent 描述
   */
  const sendProgressVoice = (broadcastContent: string) => {
    return sendVoiceFeedback({
      reportType: VoiceReportType.Progress,
      broadcastContent,
    })
  }

  /**
   * 采集任务结束播报
   * @param isSuccess 预校验是否通过
   */
  const sendCollectTaskEndVoice = (isSuccess: boolean) => {
    return sendVoiceFeedback({
      reportType: VoiceReportType.TaskEnd,
      statusFlag: isSuccess ? VoiceStatusFlag.Normal : VoiceStatusFlag.Abnormal,
      broadcastContent: `采集任务结束, 预校验${isSuccess ? '通过' : '失败'}`,
    })
  }

  /**
   * 电池电量不足播报
   */
  const sendBatteryLowVoice = (capacity: number) => {
    return sendVoiceFeedback({
      reportType: VoiceReportType.BatteryLow,
      numericData: capacity,
      broadcastContent: '电量不足,请及时充电',
    })
  }

  return {
    sendVoiceFeedback,
    sendCountdownVoice,
    sendCollectTaskEndVoice,
    sendJointStatusWarningVoice,
    sendProgressVoice,
    sendBatteryLowVoice,
  }
}
