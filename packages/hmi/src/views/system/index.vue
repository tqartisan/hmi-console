<script setup lang="ts">
  import type { Api } from '@/typings/api'
  import { onUnmounted, reactive, ref, watch } from 'vue'
  import { useNaiveForm } from '@/hooks/common/form'
  import { $t } from '@/locales'
  import { fetchPostServiceControl } from '@/service/api'
  import { useRouteStore } from '@/store/modules/route'
  import { useSystemStore } from '@/store/modules/system'
  import { logger } from '@/utils/logger'

  defineOptions({
    name: 'System',
  })

  enum MonitorType {
    DataCollectionServer = 'dataCollectionServer', // 数据采集服务
    Storage = 'storage', // 存储服务
  }

  const routeStore = useRouteStore()
  const systemStore = useSystemStore()
  const serviceTimer: NodeJS.Timeout | null = null
  const { formRef: dataCollectFormRef, validate: dataCollectValidate } = useNaiveForm()
  const { formRef: storageFormRef, validate: storageValidate } = useNaiveForm()
  const model = ref(createDefaultModel())
  const loading = reactive({
    dataCollectionTest: false, // 数采平台测试连接
    dataCollectionApply: false, // 数采平台应用
    storageTest: false, // 存储服务测试连接
    storageApply: false, // 存储服务应用
    hmiRestart: false, // 重启HMI服务
  })

  // 验证方法
  const validateIp = (ip: string): boolean => {
    const ipRegex =
      /^(?:25[0-5]|2[0-4]\d|[01]?\d{1,2})\.(?:25[0-5]|2[0-4]\d|[01]?\d{1,2})\.(?:25[0-5]|2[0-4]\d|[01]?\d{1,2})\.(?:25[0-5]|2[0-4]\d|[01]?\d{1,2})$/
    return ip !== '' && !ipRegex.test(ip)
  }

  const validatePort = (port: string): boolean => {
    if (port === '') {
      return true
    }
    const portNum = Number.parseInt(port)
    if (Number.isNaN(portNum)) return false
    return true
  }

  function createDefaultModel() {
    const obj = {
      dataCollectionServer: {
        ip: systemStore.systemConfig.dataCollectionServer?.ip || '',
        port: systemStore.systemConfig.dataCollectionServer?.port || '',
      },
      storage: {
        ...systemStore.systemConfig.storage,
        useSsl: systemStore.systemConfig.storage?.useSsl?.toLowerCase() === 'true',
      },
    }
    return obj
  }

  async function handleSubmit(type: MonitorType, bool?: boolean) {
    // 根据类型构建对应的 SystemConfig 参数，只包含需要的配置
    const params: Api.SystemInfo.SystemConfig = {}

    if (type === MonitorType.DataCollectionServer) {
      await dataCollectValidate()
      // 数采平台测试或应用时只传 dataCollectServer
      params.dataCollectionServer = {
        ip: model.value.dataCollectionServer.ip,
        port: model.value.dataCollectionServer.port,
      }
    } else if (type === MonitorType.Storage) {
      await storageValidate()
      // 存储测试或应用时只传 storage
      params.storage = {
        ...model.value.storage,
        useSsl: model.value.storage.useSsl?.toString() || 'false',
      }
    }

    // 测试连接
    if (!bool) {
      const loadingKey = type === MonitorType.DataCollectionServer ? 'dataCollectionTest' : 'storageTest'
      loading[loadingKey] = true
      const { error } = await systemStore.testSystemConfig(params)
      loading[loadingKey] = false
      if (error) {
        return
      }
      window.$message?.success('测试连接成功')
      return
    }

    // 记录配置前的状态
    const wasNotConfigured = systemStore.isDataServerNotConfigured()

    // 应用配置
    const loadingKey = type === MonitorType.DataCollectionServer ? 'dataCollectionApply' : 'storageApply'
    loading[loadingKey] = true
    const { error } = await systemStore.putSystemConfig(params)
    loading[loadingKey] = false
    if (error) {
      return
    }
    window.$message?.success('应用配置成功！')

    // 只有数采平台地址从未配置到已配置时才刷新路由
    if (type === MonitorType.DataCollectionServer && wasNotConfigured) {
      await routeStore.initAuthRoute()
    }
  }

  async function handleRestartHMI() {
    window.$dialog?.info({
      title: $t('common.tip'),
      content: '确定要重启HMI服务吗？可能会导致部分功能短时间内不可用。',
      positiveText: $t('common.confirm'),
      negativeText: $t('common.cancel'),
      onPositiveClick: () => {
        restartHMI()
      },
    })
  }

  async function restartHMI() {
    loading.hmiRestart = true
    const { error } = await fetchPostServiceControl({ action: 'restart', serviceType: 'hmi' })
    if (error) {
      window.$message?.warning(`HMI服务重启下发失败！错误：${error.message}`)
    } else {
      window.$message?.success('HMI服务开始重启，部分功能将短时间内不可用，请稍后刷新页面！')
    }
    loading.hmiRestart = false
  }

  watch(
    () => systemStore.systemConfig,
    newValue => {
      if (!newValue) return
      model.value = createDefaultModel()
      logger.warn('System Setting Page receive system config', newValue, systemStore.isDataServerNotConfigured())
      if (systemStore.isDataServerNotConfigured()) {
        window.$dialog?.warning({
          title: '提示',
          content: '请先配置数采平台地址!',
          positiveText: '确定',
          maskClosable: false,
          closeOnEsc: false,
        })
      }
    },
    { immediate: true, deep: true }
  )

  onUnmounted(() => {
    if (serviceTimer) {
      clearTimeout(serviceTimer)
    }
  })
</script>

<template>
  <div class="main-content text-primary-color">
    <div class="main-content-border">
      <div class="main-content-wrap p-40px">
        <!-- 本地IP配置 -->
        <!-- <div class="system-section">
          <div class="system-section-title">{{ $t('page.operate.localIpConfig.title') }}</div>
          <div class="system-section-content">
            <n-form ref="formRef" :model="model" class="mt-12px" label-placement="left" label-width="auto">
              <n-grid responsive="screen" item-responsive :cols="24">
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('page.operate.localIpConfig.localIpPlaceholder'),
                    },
                    {
                      message: $t('page.operate.localIpConfig.localIpInvalid'),
                      trigger: ['change'],
                      validator: (rule, value) => {
                        return !validateIp(value);
                      },
                    },
                  ]"
                  span="24"
                  :label="$t('page.operate.localIpConfig.localIp')"
                  path="localIp">
                  <n-select
                    v-model:value="model.localIp"
                    :placeholder="`${$t('common.example')}：192.168.1.100`"
                    filterable
                    tag
                    :options="options" />
                </n-form-item-gi>
              </n-grid>
            </n-form>
            <div class="system-section-footer">
              <n-button
                text-color="#fff"
                :loading="loading[MonitorType.LocalIp]"
                :disabled="loading[MonitorType.LocalIp]"
                type="primary"
                @click="handleSubmit(MonitorType.LocalIp, true)">
                {{ $t('common.adhibition') }}
              </n-button>
            </div>
          </div>
        </div> -->

        <!-- 数据采集平台配置 -->
        <div class="system-section">
          <div class="system-section-title">{{ $t('page.operate.dataAcquisitionPlatformConfig.title') }}</div>
          <div class="system-section-content">
            <n-form
              ref="dataCollectFormRef"
              :model="model"
              label-placement="left"
              label-width="auto"
              class="system-section-form">
              <n-grid responsive="screen" item-responsive :cols="24">
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('page.operate.localIpConfig.localIpPlaceholder'),
                    },
                    {
                      message: $t('page.operate.localIpConfig.localIpInvalid'),
                      trigger: ['change'],
                      validator: (rule, value) => {
                        return !validateIp(value)
                      },
                    },
                  ]"
                  span="15"
                  :label="$t('page.operate.localIpConfig.localIp')"
                  path="dataCollectionServer.ip">
                  <n-input
                    v-model:value="model.dataCollectionServer.ip"
                    :placeholder="`${$t('common.example')}：192.168.1.100`" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                    {
                      message: $t('page.operate.dataAcquisitionPlatformConfig.dataAcquisitionPlatformInvalid'),
                      trigger: ['change'],
                      validator: (rule, value) => {
                        return validatePort(value)
                      },
                    },
                  ]"
                  span="8"
                  :offset="1"
                  :label="$t('page.operate.dataAcquisitionPlatformConfig.port')"
                  path="dataCollectionServer.port">
                  <n-input
                    v-model:value="model.dataCollectionServer.port"
                    :placeholder="`${$t('common.example')}：8080`" />
                </n-form-item-gi>
              </n-grid>
            </n-form>
            <div class="system-section-footer">
              <n-button
                text-color="#fff"
                type="primary"
                :loading="loading.dataCollectionTest"
                :disabled="loading.dataCollectionTest || loading.dataCollectionApply"
                @click="handleSubmit(MonitorType.DataCollectionServer)">
                {{ $t('common.testConnection') }}
              </n-button>
              <n-button
                text-color="#fff"
                :loading="loading.dataCollectionApply"
                :disabled="loading.dataCollectionTest || loading.dataCollectionApply"
                type="primary"
                @click="handleSubmit(MonitorType.DataCollectionServer, true)">
                {{ $t('common.adhibition') }}
              </n-button>
            </div>
          </div>
        </div>

        <!-- 存储服务配置 -->
        <div class="system-section">
          <div class="system-section-title">{{ $t('page.operate.storage.title') }}</div>
          <div class="system-section-content">
            <n-form
              ref="storageFormRef"
              :model="model"
              label-placement="left"
              label-width="auto"
              class="system-section-form">
              <n-grid responsive="screen" item-responsive :cols="24">
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="15"
                  :label="$t('page.operate.storage.endpointUrl')"
                  path="storage.endpointUrl">
                  <n-input v-model:value="model.storage.endpointUrl" :placeholder="`${$t('common.placeEnter')}`" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="8"
                  :offset="1"
                  :label="$t('page.operate.storage.useSsl')"
                  path="storage.useSsl">
                  <n-switch v-model:value="model.storage.useSsl" size="large" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="15"
                  :label="$t('page.operate.storage.accessKeyId')"
                  path="storage.awsAccessKeyId">
                  <n-input v-model:value="model.storage.awsAccessKeyId" :placeholder="`${$t('common.placeEnter')}`" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="8"
                  :offset="1"
                  :label="$t('page.operate.storage.bucket')"
                  path="storage.bucketName">
                  <n-input v-model:value="model.storage.bucketName" :placeholder="`${$t('common.placeEnter')}`" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="15"
                  :label="$t('page.operate.storage.accessKey')"
                  path="storage.awsSecretAccessKey">
                  <n-input
                    v-model:value="model.storage.awsSecretAccessKey"
                    type="password"
                    show-password-on="click"
                    :placeholder="`${$t('common.placeEnter')}`" />
                </n-form-item-gi>
                <n-form-item-gi
                  :rule="[
                    {
                      required: true,
                      message: $t('common.placeEnter'),
                    },
                  ]"
                  span="8"
                  :offset="1"
                  :label="$t('page.operate.storage.regionName')"
                  path="storage.regionName">
                  <n-input v-model:value="model.storage.regionName" :placeholder="`${$t('common.placeEnter')}`" />
                </n-form-item-gi>
              </n-grid>
            </n-form>
            <div class="system-section-footer">
              <n-button
                text-color="#fff"
                type="primary"
                :loading="loading.storageTest"
                :disabled="loading.storageTest || loading.storageApply"
                @click="handleSubmit(MonitorType.Storage)">
                {{ $t('common.testConnection') }}
              </n-button>
              <n-button
                text-color="#fff"
                :loading="loading.storageApply"
                :disabled="loading.storageTest || loading.storageApply"
                type="primary"
                @click="handleSubmit(MonitorType.Storage, true)">
                {{ $t('common.adhibition') }}
              </n-button>
            </div>
          </div>
        </div>

        <!-- 系统信息 -->
        <div class="system-section">
          <div class="system-section-title">{{ $t('page.operate.system.infoTitle') }}</div>
          <div class="system-section-content">
            <div class="ml-24px mb-24px flex items-center gap-36px">
              <div class="system-info">
                {{ $t('page.operate.system.version') }}:
                <span class="ml-12px">{{ systemStore.systemConfig.hmiVersion ?? 'XX.XX.XX' }}</span>
              </div>
              <n-button
                text-color="#fff"
                type="error"
                :loading="loading.hmiRestart"
                :disabled="loading.hmiRestart"
                @click="handleRestartHMI">
                重启HMI服务
              </n-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
  .main-content {
    display: flex;
    flex-direction: column;
    height: 100%;
    color: rgb(var(--base-text-color));

    .main-content-border {
      display: flex;
      flex: 1;
      flex-direction: column;
      overflow: hidden;
    }

    .main-content-wrap {
      flex: 1;
      overflow-y: auto;
    }

    .system-section {
      padding: 12px 20px 0;
      margin-bottom: 16px;
      background: rgb(255 255 255 / 5%);
      border: 1px solid rgb(255 255 255 / 8%);
      border-radius: 8px;
      transition: all 0.2s ease;

      &:hover {
        background: rgb(255 255 255 / 6%);
      }

      .system-section-title {
        margin-bottom: 16px;
        font-size: 20px;
        font-weight: bold;
      }

      .system-section-title::before {
        position: relative;
        top: 2px;
        display: inline-block;
        width: 4px;
        height: 18px;
        margin-right: 8px;
        content: '';
        background: rgb(var(--primary-color));
      }

      .system-section-content {
        display: flex;
        gap: 32px;
        width: 100%;
      }

      .system-section-form {
        flex: 1;
      }

      .system-section-footer {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        margin-bottom: 24px;

        button {
          min-width: 60px;
        }
      }

      .system-info {
        color: rgb(255 255 255 / 90%);
      }

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  :deep(.n-form-item.n-form-item--left-labelled .n-form-item-label) {
    min-width: 100px;
  }
</style>
