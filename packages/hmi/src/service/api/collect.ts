import { request } from '../request'

const DATA_MANAGER_PREFIX = '/api/data-manager'
const HMI_PREFIX = '/api/hmi'

/** start collect */
export function startBackendCollect(data: Api.TaskCenter.CollectStartReq) {
  return request<Api.TaskCenter.CollectStartRes>({
    url: `${HMI_PREFIX}/v2/record_task/collect_start`,
    method: 'post',
    data,
  })
}

/** get collect status */
export function fetchCollectStatus(episodeId: string) {
  return request<Api.TaskCenter.CollectInfo>({
    url: `${HMI_PREFIX}/v2/record_task/collect_status/${episodeId}`,
    method: 'get',
  })
}

/** stop collect */
export function stopBackendCollect(episodeId: string) {
  return request({
    url: `${HMI_PREFIX}/v2/record_task/collect_over`,
    method: 'post',
    data: { episodeId },
  })
}

/** discard collect */
export function discardBackendCollect(episodeId: string) {
  return request({
    url: `${HMI_PREFIX}/v2/record_task/collect_delete`,
    method: 'post',
    data: { episodeId },
  })
}

/** submit collect */
export function submitBackendCollect(
  episodeId: string,
  dataType: Api.TaskCenter.CollectDataType,
  diversityOptions?: any
) {
  return request({
    url: `${HMI_PREFIX}/v2/record_task/collect_upload`,
    method: 'post',
    data: { episodeId, dataType, diversityOptions },
  })
}

// 获取当前设备
export function fetchGetDeviceTypeList(params?: App.Device.DeviceTypeSearchParams) {
  return request<Api.Device.DeviceTypeList>({
    url: `${DATA_MANAGER_PREFIX}/device-types`,
    method: 'get',
    params,
  })
}

// 获取当前设备详情（只有详情中有urdf的文件夹信息）
export function fetchGetDeviceTypeDetail(id: number) {
  return request<App.Device.DeviceType>({
    url: `${DATA_MANAGER_PREFIX}/device-types/${id}`,
    method: 'get',
  })
}

// 摄像头开启关闭预览
export function fetchPostCameraPreview(data: { action: 'start' | 'stop' }) {
  return request<Api.TaskCenter.MediaPreview>({
    url: `${HMI_PREFIX}/v2/record_task/media_preview`,
    method: 'post',
    data,
  })
}
