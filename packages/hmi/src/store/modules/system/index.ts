import { defineStore } from 'pinia'
import { ref } from 'vue'
import { SetupStoreId } from '@/enum'
import { fetchGetSystemConfig, fetchPutSystemConfig, fetchTestSystemConfig } from '@/service/api/setting'

export const useSystemStore = defineStore(SetupStoreId.System, () => {
  const loading = ref(false)
  const isInitialized = ref(false)

  const systemConfig = ref<Api.SystemInfo.SystemConfig>({
    hmiVersion: '',
    dataCollectionServer: {
      ip: '',
      port: '',
    },
    storage: {
      awsAccessKeyId: '',
      awsSecretAccessKey: '',
      bucketName: '',
      endpointUrl: '',
      regionName: '',
      useSsl: 'false',
    },
  })

  /**
   * 获取系统配置信息
   */
  const getSystemConfig = async () => {
    loading.value = true
    try {
      const { data, error } = await fetchGetSystemConfig()
      if (!error && data) {
        systemConfig.value = data
      }
      return { data, error }
    } finally {
      loading.value = false
    }
  }

  /**
   * 测试系统配置
   */
  const testSystemConfig = async (config: Api.SystemInfo.SystemConfig) => {
    loading.value = true
    try {
      const { data, error } = await fetchTestSystemConfig(config)
      return { data, error }
    } finally {
      loading.value = false
    }
  }

  /**
   * 保存系统配置
   */
  const putSystemConfig = async (config: Api.SystemInfo.SystemConfig) => {
    loading.value = true
    try {
      const { data, error } = await fetchPutSystemConfig(config)
      if (!error) {
        //systemConfig.value = config
      }
      return { data, error }
    } finally {
      loading.value = false
    }
  }

  /**
   * 检查是否已配置数采平台，查询到数据且显示没有配置才返回true
   */
  const isDataServerNotConfigured = () => {
    return (
      !!systemConfig.value.hmiVersion &&
      !systemConfig.value.dataCollectionServer?.ip &&
      !systemConfig.value.dataCollectionServer?.port
    )
  }

  /**
   * 重置系统配置
   */
  const resetSystemConfig = () => {
    systemConfig.value = {
      hmiVersion: '',
      dataCollectionServer: {
        ip: '',
        port: '',
      },
      storage: {
        awsAccessKeyId: '',
        awsSecretAccessKey: '',
        bucketName: '',
        endpointUrl: '',
        regionName: '',
        useSsl: 'false',
      },
    }
  }

  const init = async () => {
    if (isInitialized.value) return
    await getSystemConfig()
    isInitialized.value = true
  }

  return {
    loading,
    systemConfig,
    getSystemConfig,
    testSystemConfig,
    putSystemConfig,
    isDataServerNotConfigured,
    resetSystemConfig,
    init,
  }
})
