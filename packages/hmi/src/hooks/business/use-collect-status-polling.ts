/**
 * 采集状态轮询 Hook
 * 用于在采集操作后轮询查询状态直到达到期望状态
 */

import type { EpisodeStatus } from '@/enum'
import type { PollingResult } from '@/utils/polling'
import { onUnmounted, ref } from 'vue'
import { fetchCollectStatus } from '@/service/api'
import { createPollingQuery } from '@/utils/polling'

export interface CollectStatusPollingOptions {
  /** 采集记录 UUID */
  uuid: string
  /** 当前状态 - 支持单个状态或状态数组 */
  currentStatus: EpisodeStatus | EpisodeStatus[]
  /** 期望的目标状态 - 支持单个状态或状态数组 */
  expectedStatus: EpisodeStatus | EpisodeStatus[]
  /** 定时查询间隔(ms) 默认 100ms */
  interval?: number
  /** 超时时间(ms) 默认 30000ms (30s) */
  timeout?: number
}

/**
 * 使用采集状态轮询
 */
export function useCollectStatusPolling() {
  // 轮询器实例
  let pollingInstance: ReturnType<typeof createPollingQuery<EpisodeStatus, Api.TaskCenter.CollectInfo>> | null = null

  // 轮询状态
  const isPolling = ref(false)

  /**
   * 停止轮询
   */
  const stopPolling = () => {
    if (pollingInstance) {
      pollingInstance.destroy()
      pollingInstance = null
      isPolling.value = false
    }
  }

  /**
   * 开始轮询采集状态
   */
  const startPolling = async (
    options: CollectStatusPollingOptions
  ): Promise<PollingResult<EpisodeStatus, Api.TaskCenter.CollectInfo>> => {
    const { uuid, currentStatus, expectedStatus, interval = 100, timeout = 30000 } = options

    // 如果已有轮询在进行，先停止
    if (pollingInstance) {
      stopPolling()
    }

    isPolling.value = true

    // 将 expectedStatus 统一转为数组
    const expectedStatuses = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus]
    // 将 currentStatus 统一转为数组
    const currentStatuses = Array.isArray(currentStatus) ? currentStatus : [currentStatus]

    // 创建轮询器
    pollingInstance = createPollingQuery<EpisodeStatus, Api.TaskCenter.CollectInfo>({
      queryFn: async () => {
        const { error, data } = await fetchCollectStatus(uuid)
        if (error) {
          throw error
        }
        return {
          status: data.metaInfo.status,
          data,
        }
      },
      currentStatus,
      expectedStatus,
      interval,
      timeout,
      // 判断是否为错误状态：不在期望状态列表中且不在当前状态列表中的其他状态
      isErrorStatus: status => {
        return !expectedStatuses.includes(status) && !currentStatuses.includes(status)
      },
    })

    try {
      const result = await pollingInstance.start()
      return result
    } finally {
      isPolling.value = false
      pollingInstance = null
    }
  }

  // 组件卸载时自动清理
  onUnmounted(() => {
    stopPolling()
  })

  return {
    isPolling,
    startPolling,
    stopPolling,
  }
}

/**
 * 函数形式，轮询直到采集完成（用于 start、stop、discard 后的状态确认）
 * @param uuid 采集记录 UUID
 * @param currentStatus 当前状态 - 支持单个状态或状态数组
 * @param expectedStatus 期望状态 - 支持单个状态或状态数组
 * @param interval 轮询间隔 默认 100ms
 * @param timeout 超时时间 默认 30s
 */
export async function pollCollectStatus(
  uuid: string,
  currentStatus: EpisodeStatus | EpisodeStatus[],
  expectedStatus: EpisodeStatus | EpisodeStatus[],
  interval = 100,
  timeout = 30000
): Promise<PollingResult<EpisodeStatus, Api.TaskCenter.CollectInfo>> {
  const expectedStatuses = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus]
  const currentStatuses = Array.isArray(currentStatus) ? currentStatus : [currentStatus]

  const poller = createPollingQuery<EpisodeStatus, Api.TaskCenter.CollectInfo>({
    queryFn: async () => {
      const { error, data } = await fetchCollectStatus(uuid)
      if (error) {
        throw error
      }
      return {
        status: data.metaInfo.status,
        data,
      }
    },
    currentStatus,
    expectedStatus,
    interval,
    timeout,
    isErrorStatus: status => {
      return !expectedStatuses.includes(status) && !currentStatuses.includes(status)
    },
  })

  const result = await poller.start()
  poller.destroy()

  return result
}
