import { request } from '../request'

const HMI_PREFIX = '/api/hmi'

// 获取当前设备信息
export function fetchGetRobotInfo() {
  return request<Api.Robot.RobotInfo>({
    url: `${HMI_PREFIX}/v2/robots/system`,
    method: 'get',
  })
}

// 获取语音状态
export function fetchGetAudioStatus() {
  return request<Api.Robot.AudioStatus>({
    url: `${HMI_PREFIX}/v2/operations_monitoring/audio_status`,
    method: 'get',
  })
}

// 设置语音状态
export function fetchPostAudioStatus(data: Api.Robot.AudioStatus) {
  return request({
    url: `${HMI_PREFIX}/v2/operations_monitoring/audio_status`,
    method: 'post',
    data,
  })
}

// 获取机器人状态，包括电机、VR、电池状态
export function fetchGetDeviceStatus() {
  return request<Api.Robot.DeviceStatus>({
    url: `${HMI_PREFIX}/v2/operations_monitoring/device_status/configs`,
    method: 'get',
  })
}

/** 获取系统能力 */
export function fetchGetCapabilities() {
  return request<Api.Robot.Capabilities>({
    url: `${HMI_PREFIX}/v2/capabilities`,
    method: 'get',
  })
}

/** 语音播报 */
export function fetchPostAudioPlay(data: Api.Robot.VoiceFeedMessage) {
  return request({
    url: `${HMI_PREFIX}/v2/audio_play`,
    method: 'post',
    data,
  })
}

/** 获取故障列表 */
export function fetchGetFaultList() {
  return request<Api.Robot.FaultInfoList>({
    url: `${HMI_PREFIX}/v2/operations_monitoring/faultinfo`,
    method: 'get',
  })
}

/** 本体参数设置 */
export function fetchPostJointParams(data: Api.Robot.ControlParams) {
  return request({
    url: `${HMI_PREFIX}/v2/robots/joints/commands`,
    method: 'post',
    data,
  })
}
