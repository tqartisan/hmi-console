import { ref } from 'vue'
import { $t } from '@/locales'

interface SocketOption {
  url: string // websocket url
  heartBeatData: string // 你的心跳数据
  heartBeatInterval: number // 心跳间隔，单位ms
  reconnectInterval: number // 断线重连间隔，单位ms
  maxReconnectAttempts: number // 最大重连次数
  rosTopics: Api.Ros.RosTopic[] // 待订阅Topic
}

interface SocketState {
  options: SocketOption // Socket参数
  socket: WebSocket | null // WebSocket实例
  reconnectAttempts: number // 重连次数
  reconnectTimer: NodeJS.Timeout | null // 重连定时器
  heartBeatSendTimer: NodeJS.Timeout | null // 心跳发送定时器
  heartBetaTimeoutTimer: NodeJS.Timeout | null // 心跳超时定时器
}

const DEFAULT_OPTIONS: SocketOption = {
  url: '', // websocket url
  heartBeatData: 'ping', // 心跳数据
  heartBeatInterval: 10 * 1000, // 心跳间隔，单位ms
  reconnectInterval: 5000, // 断线重连间隔，单位ms
  maxReconnectAttempts: 5, // 最大重连次数
  rosTopics: [], // 待订阅Topic
}

export enum SocketStatus {
  Connecting, // 正在连接，这是初始状态
  Connected, // 连接已经建立
  Disconnecting, // 连接正在关闭
  Disconnected, // 连接已经关闭
}

const SocketCloseCode = 1000 // 默认的关闭代码，表示连接正常关闭

export default function useWebSocket(options = {}) {
  const state: SocketState = {
    options: { ...DEFAULT_OPTIONS, ...options },

    socket: null,
    reconnectAttempts: 0,
    reconnectTimer: null,

    heartBeatSendTimer: null, // 心跳发送定时器
    heartBetaTimeoutTimer: null, // 心跳超时定时器
  }

  // 连接状态
  const status = ref(SocketStatus.Disconnected)
  const message = ref()
  const error = ref()

  const _onHeartBeat = (callback: any) => {
    state.heartBeatSendTimer = setTimeout(() => {
      callback && callback()
      state.heartBetaTimeoutTimer = setTimeout(() => {
        // 心跳超时,直接关闭socket,抛出自定义code=4444, onclose里进行重连
        state.socket!.close(4444, 'heart timeout')
      }, state.options.heartBeatInterval)
    }, state.options.heartBeatInterval)
  }

  const stopHeartBeat = () => {
    state.heartBeatSendTimer && clearTimeout(state.heartBeatSendTimer)
    state.heartBetaTimeoutTimer && clearTimeout(state.heartBetaTimeoutTimer)
  }

  const startHeartBeat = () => {
    stopHeartBeat()
    // 若服务端支持心跳机制，则从收到消息开始，若指定时间内没有再收到消息，则发送一个心跳；如收到消息，则重新开始计时。
    // 发送心跳后，若指定时间内没收到心跳的反馈消息，则触发心跳超时，close并reconnect
    // onHeartBeat(() => {
    //   if (status.value === SocketStatus.Connected) {
    //     state.socket!.send(state.options.heartBeatData)
    //     console.warn('socket心跳发送:', state.options.heartBeatData)
    //   }
    // })

    // 目前ROS不支持心跳机制，故不发送心跳，若从收到消息开始，指定时间内没有收到消息，则直接将message置空，告诉页面消息失效
    // 待重新收到消息，新消息会传递到页面，同时重新开始计时。
    state.heartBeatSendTimer = setTimeout(() => {
      message.value = undefined
      console.warn(`${state.options.heartBeatInterval / 1000}s没有接收到数据，将message置空`)
    }, state.options.heartBeatInterval)
  }

  // 停止重连
  const stopReconnect = () => {
    state.reconnectTimer && clearTimeout(state.reconnectTimer)
  }

  // 正常断开连接
  const disconnect = () => {
    if (state.socket && (state.socket.OPEN || state.socket.CONNECTING)) {
      unsubscribeTopics()
      console.warn('socket主动断开连接')
      status.value = SocketStatus.Disconnecting
      state.socket.onmessage = null
      // 发送关闭帧给服务端
      state.socket.close(SocketCloseCode, 'normal closure')
      status.value = SocketStatus.Disconnected
      state.socket.onerror = null
      state.socket.onclose = null // 设null后无法收到此次onclose事件
      state.socket = null
    }
    stopHeartBeat()
    stopReconnect()
  }

  // 重连
  const reconnect = () => {
    if (status.value === SocketStatus.Connected || status.value === SocketStatus.Connecting) {
      return
    }
    stopHeartBeat()
    if (state.reconnectAttempts < state.options.maxReconnectAttempts) {
      console.warn(`socket重连: 第 ${state.reconnectAttempts + 1} 次`)

      // 重连间隔，5秒起步，下次递增1秒
      const interval = Math.max(state.options.reconnectInterval, state.reconnectAttempts * 1000)
      state.reconnectTimer = setTimeout(() => {
        if (status.value !== SocketStatus.Connected && status.value !== SocketStatus.Connecting) {
          connect()
        }
      }, interval)
      state.reconnectAttempts += 1
    } else {
      status.value = SocketStatus.Disconnected
      stopReconnect()
      window.$dialog?.error({
        title: $t('common.error'),
        content: $t('request.wsDisconnected'),
      })
    }
  }
  // 连接
  function connect() {
    disconnect()

    status.value = SocketStatus.Connecting
    if (!window.navigator.onLine) {
      setTimeout(() => {
        status.value = SocketStatus.Disconnected
      }, 500)
      return
    }

    if (!state.options.url) {
      status.value = SocketStatus.Disconnected
      return
    }

    state.socket = new WebSocket(state.options.url)

    state.socket.onopen = openEvent => {
      console.warn('socket onopen:', openEvent)
      state.reconnectAttempts = 0
      status.value = SocketStatus.Connected
      error.value = null
      // 连接建立，开始心跳
      startHeartBeat()
      // 订阅topic
      subscribeTopics()
    }

    state.socket.onmessage = msgEvent => {
      //console.warn('socket onmessage:', msgEvent)

      // 收到任何数据，重新开始心跳
      startHeartBeat()

      const { data } = msgEvent
      const msg = JSON.parse(data)

      // TODO，服务端接收到心跳时应返回固定数据，否则心跳机制不生效，应关闭
      if (+msg.msg_id === 0) {
        return
      }
      message.value = msg
    }

    state.socket.onclose = closeEvent => {
      console.warn('socket onclose:', closeEvent)
      status.value = SocketStatus.Disconnected
      // 非正常关闭,尝试重连
      if (closeEvent.code !== SocketCloseCode) {
        reconnect()
      }
    }

    state.socket.onerror = errEvent => {
      console.warn('socket onerror:', errEvent)
      status.value = SocketStatus.Disconnected
      error.value = errEvent
      // 连接失败，尝试重连
      reconnect()
    }
  }

  const send = (data: string): boolean => {
    if (status.value === SocketStatus.Connected) {
      state.socket!.send(data)
      console.warn('socket发送消息:', data)
      return true
    }
    return false
  }

  function subscribeTopics() {
    for (const topic of state.options.rosTopics) {
      state.socket!.send(JSON.stringify({ op: 'subscribe', ...topic }))
    }
  }
  function unsubscribeTopics() {
    for (const topic of state.options.rosTopics) {
      console.warn('unsubscribe topic', JSON.stringify({ op: 'subscribe', topic: topic.topic }))
      state.socket!.send(JSON.stringify({ op: 'unsubscribe', topic: topic.topic }))
    }
  }

  return {
    status,
    message,
    error,
    connect,
    disconnect,
    send,
  }
}
