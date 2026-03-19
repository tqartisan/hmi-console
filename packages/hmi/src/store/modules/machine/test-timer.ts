// 测试machine store定时器功能
import { useMachineStore } from './index'

// 模拟测试
async function testMachineStoreTimer() {
  const store = useMachineStore()

  console.warn('初始化store...')
  await store.init()

  console.warn('设备状态定时器已启动，每分钟查询一次')

  // 等待2分钟观察定时器工作
  setTimeout(() => {
    console.warn('停止定时器...')
    store.stopDeviceStatusPolling()
    console.warn('定时器已停止')
  }, 120000) // 2分钟后停止

  // 或者手动销毁store
  setTimeout(() => {
    console.warn('销毁store...')
    store.destroy()
    console.warn('store已销毁，定时器已清理')
  }, 180000) // 3分钟后销毁
}

// 导出测试函数
export { testMachineStoreTimer }
