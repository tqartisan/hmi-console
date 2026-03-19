import { request } from '../request'

const HMI_PREFIX = '/api/hmi'

/** 摄像头、hmi、Agent服务重启关闭 */
export function fetchPostServiceControl(data: { action: 'restart' | 'stop'; serviceType: string }) {
  return request({
    url: `${HMI_PREFIX}/v2/operations_monitoring/service_control`,
    method: 'post',
    data,
  })
}

// 获取系统配置
export function fetchGetSystemConfig() {
  return request<Api.SystemInfo.SystemConfig>({
    url: `${HMI_PREFIX}/v2/operations_monitoring/configs`,
    method: 'get',
  })
}

// 测试配置连接是否正常
export function fetchTestSystemConfig(data: Api.SystemInfo.SystemConfig) {
  return request({
    url: `${HMI_PREFIX}/v2/operations_monitoring/configs/test`,
    method: 'post',
    data,
  })
}

// 修改系统配置
export function fetchPutSystemConfig(data: Api.SystemInfo.SystemConfig) {
  return request({
    url: `${HMI_PREFIX}/v2/operations_monitoring/configs`,
    method: 'put',
    data,
  })
}

export function passTokenToHmiServer() {
  return request({ url: `${HMI_PREFIX}/v2/record_task/token`, method: 'put', data: {} })
}
