/**
 * 轮询查询工具
 * 用于定时查询某个状态直到达到期望状态或超时
 */

/** 错误类型 */
export type PollingErrorType = 'timeout' | 'api_error' | 'status_error' | 'destroyed'

export interface PollingOptions<T = any, D = any> {
  /** 查询函数 - 返回包含状态和数据的响应 */
  queryFn: () => Promise<{ status: T; data?: D }>
  /** 当前状态 - 支持单个状态或状态数组 */
  currentStatus: T | T[]
  /** 期望的目标状态 - 支持单个状态或状态数组 */
  expectedStatus: T | T[]
  /** 定时查询间隔(ms) 默认 100ms */
  interval?: number
  /** 超时时间(ms) 默认 30000ms (30s) */
  timeout?: number
  /** 状态比较函数 - 默认使用 === 比较 */
  compareFn?: (current: T, expected: T | T[]) => boolean
  /** 是否为错误状态的判断函数 */
  isErrorStatus?: (status: T) => boolean
}

export interface PollingResult<T = any, D = any> {
  /** 是否成功 */
  success: boolean
  /** 最终状态 */
  status: T
  /** 查询返回的完整数据 */
  data?: D
  /** 错误信息 */
  error?: string
  /** 错误类型 */
  errorType?: PollingErrorType
  /** 原始错误对象 */
  rawError?: any
}

/**
 * 创建一个轮询查询器
 * @returns 轮询控制器
 */
export function createPollingQuery<T = any, D = any>(options: PollingOptions<T, D>) {
  const {
    queryFn,
    currentStatus,
    expectedStatus,
    interval = 100,
    timeout = 30000,
    compareFn = (current, expected) => {
      if (Array.isArray(expected)) {
        return expected.includes(current)
      }
      return current === expected
    },
    isErrorStatus,
  } = options

  let timerId: ReturnType<typeof setTimeout> | null = null
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let isDestroyed = false
  // currentStatusValue 存储单个状态值，初始化时如果是数组则取第一个
  let currentStatusValue: T = Array.isArray(currentStatus) ? currentStatus[0] : currentStatus
  let currentData: D | undefined

  /**
   * 清理所有定时器
   */
  const cleanup = () => {
    if (timerId) {
      clearTimeout(timerId)
      timerId = null
    }
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  /**
   * 开始轮询
   */
  const start = (): Promise<PollingResult<T, D>> => {
    return new Promise(resolve => {
      // 如果已经销毁，直接返回失败
      if (isDestroyed) {
        resolve({
          success: false,
          status: currentStatusValue,
          data: currentData,
          error: '轮询器已销毁',
          errorType: 'destroyed',
        })
        return
      }

      // 设置超时定时器
      timeoutId = setTimeout(() => {
        cleanup()
        resolve({
          success: false,
          status: currentStatusValue,
          data: currentData,
          error: '查询超时',
          errorType: 'timeout',
        })
      }, timeout)

      // 轮询函数
      const poll = async () => {
        // 如果已经销毁或清理，停止轮询
        if (isDestroyed || !timeoutId) {
          return
        }

        try {
          // 执行查询
          const response = await queryFn()
          currentStatusValue = response.status
          currentData = response.data

          // 检查是否达到期望状态
          if (compareFn(response.status, expectedStatus)) {
            cleanup()
            resolve({
              success: true,
              status: response.status,
              data: response.data,
            })
            return
          }

          // 检查是否为错误状态
          if (isErrorStatus && isErrorStatus(response.status)) {
            cleanup()
            resolve({
              success: false,
              status: response.status,
              data: response.data,
              error: `出现异常状态: ${response.status}`,
              errorType: 'status_error',
            })
            return
          }

          // 继续轮询
          if (!isDestroyed && timeoutId) {
            timerId = setTimeout(poll, interval)
          }
        } catch (error) {
          cleanup()
          resolve({
            success: false,
            status: currentStatusValue,
            data: currentData,
            error: `API调用失败: ${error}`,
            errorType: 'api_error',
            rawError: error,
          })
        }
      }

      // 开始第一次轮询
      poll()
    })
  }

  /**
   * 销毁轮询器，释放资源
   */
  const destroy = () => {
    isDestroyed = true
    cleanup()
  }

  return {
    start,
    destroy,
  }
}

/**
 * 简化版轮询函数 - 直接返回结果
 */
export async function pollUntilStatus<T = any, D = any>(options: PollingOptions<T, D>): Promise<PollingResult<T, D>> {
  const poller = createPollingQuery(options)
  const result = await poller.start()
  poller.destroy()
  return result
}
