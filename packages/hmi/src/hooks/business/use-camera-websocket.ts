import { onUnmounted, reactive, ref, watch } from 'vue'
import { fetchPostCameraPreview } from '@/service/api'
import useWebSocket, { SocketStatus } from '@/service/request/web-socket'
import { logger } from '@/utils/logger'

export interface CameraImageData {
  timestamp: string
  width: number
  height: number
  data: string // base64 encoded image
}

interface CameraPicData {
  type: string
  camera: string
  timestamp: string
  width: string
  height: string
  data: string
}

/**
 * 相机预览 WebSocket 连接管理
 * 使用现有 useWebSocket 封装，具备重连等机制
 */
export function useCameraWebSocket() {
  const isConnected = ref(false)

  // 各相机的最新图片数据，key 为 cameraId
  const cameraImages = reactive<Record<string, CameraImageData>>({})

  // WebSocket 实例（动态创建）
  let wsInstance: ReturnType<typeof useWebSocket> | null = null
  let stopWatchers: (() => void)[] = []

  /**
   * 开启相机预览，建立 WebSocket 连接
   */
  async function startPreview(): Promise<boolean> {
    if (isConnected.value) {
      logger.warn('【CameraWS】already connected')
      return true
    }

    try {
      // 调用 API 获取 WS 地址
      const { error, data } = await fetchPostCameraPreview({ action: 'start' })

      if (error || !data) {
        logger.error('【CameraWS】fetchPostCameraPreview failed', error)
        window.$message?.error(`获取相机预览地址失败！error: ${error}`)
        return false
      }

      const { wsIP, wsPort, wsBaseUrl } = data
      const wsUrl = `ws://${wsIP}:${wsPort}${wsBaseUrl}`

      logger.info('【CameraWS】connecting to', wsUrl)

      // 创建 WebSocket 实例
      wsInstance = useWebSocket({
        url: wsUrl,
        heartBeatInterval: 30 * 1000,
        reconnectInterval: 5000,
        maxReconnectAttempts: 3,
        rosTopics: [],
      })

      // 等待第一次连接结果
      const connectResult = await new Promise<boolean>(resolve => {
        let isFirstAttempt = true

        const stopStatusWatch = watch(wsInstance!.status, newStatus => {
          if (newStatus === SocketStatus.Connected) {
            isConnected.value = true
            logger.info('【CameraWS】connected')
            resolve(true)
          } else if (newStatus === SocketStatus.Disconnected && isFirstAttempt) {
            // 第一次连接失败
            isFirstAttempt = false
            const errorMsg = wsInstance?.error.value?.message || '连接被拒绝'
            logger.error('【CameraWS】first connect failed', errorMsg)
            window.$message?.error(`WebSocket连接无法建立，相机预览失败！error: ${errorMsg}`)
            stopStatusWatch()
            resolve(false)
          }
        })
        stopWatchers.push(stopStatusWatch)

        // 监听错误
        const stopErrorWatch = watch(wsInstance!.error, newError => {
          if (newError && isFirstAttempt) {
            isFirstAttempt = false
            const errorMsg = newError?.message || String(newError)
            logger.error('【CameraWS】connect error', errorMsg)
            window.$message?.error(`WebSocket连接无法建立，相机预览失败！error: ${errorMsg}`)
            stopErrorWatch()
            resolve(false)
          }
        })
        stopWatchers.push(stopErrorWatch)

        // 开始连接
        wsInstance!.connect()
      })

      if (!connectResult) {
        // 连接失败，清理资源
        stopWatchers.forEach(stop => stop())
        stopWatchers = []
        if (wsInstance) {
          wsInstance.disconnect()
          wsInstance = null
        }
        isConnected.value = false
        return false
      }

      // 监听消息，解析相机图片数据
      const stopMessageWatch = watch(wsInstance.message, newMessage => {
        if (!newMessage) return

        try {
          const { data: picData } = newMessage
          const parsedData = picData as unknown as CameraPicData
          if (parsedData.camera && parsedData.data) {
            cameraImages[picData.camera] = {
              timestamp: picData.timestamp,
              width: Number(picData.width),
              height: Number(picData.height),
              data: picData.data,
            }
          }
        } catch (e) {
          logger.error('【CameraWS】parse message failed', e)
        }
      })
      stopWatchers.push(stopMessageWatch)

      return true
    } catch (e) {
      logger.error('【CameraWS】startPreview exception', e)
      window.$message?.error(`相机预览开启失败！error: ${e}`)
      isConnected.value = false
      return false
    }
  }

  /**
   * 停止相机预览，断开 WebSocket 连接
   */
  async function stopPreview(): Promise<void> {
    // 目前没有开启预览
    if (!isConnected.value) return

    // 停止监听
    stopWatchers.forEach(stop => stop())
    stopWatchers = []

    // 断开 WebSocket
    if (wsInstance) {
      wsInstance.disconnect()
      wsInstance = null
    }
    isConnected.value = false

    // 清空图片数据
    Object.keys(cameraImages).forEach(key => {
      delete cameraImages[key]
    })

    // 通知后端停止
    try {
      await fetchPostCameraPreview({ action: 'stop' })
      logger.info('【CameraWS】stop preview success')
    } catch (e) {
      logger.error('【CameraWS】stop preview failed', e)
    }
  }

  /**
   * 获取指定相机的图片数据
   */
  function getCameraImage(cameraId: string): CameraImageData | undefined {
    return cameraImages[cameraId]
  }

  // 组件卸载时自动清理
  onUnmounted(() => {
    stopPreview()
  })

  return {
    isConnected,
    cameraImages,
    startPreview,
    stopPreview,
    getCameraImage,
  }
}
