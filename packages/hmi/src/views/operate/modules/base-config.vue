<script setup lang="ts">
  import { storeToRefs } from 'pinia'
  import { MathUtils } from 'three'
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useNaiveForm } from '@/hooks/common/form'
  import { $t } from '@/locales'
  import { fetchPostJointParams } from '@/service/api'
  import { useMachineStore } from '@/store/modules/machine'

  defineOptions({
    name: 'BaseConfigDrawer',
  })

  const machineStore = useMachineStore()
  const { deviceStatus, capabilityModules } = storeToRefs(machineStore)
  const { formRef, validate, restoreValidation } = useNaiveForm()

  const visible = defineModel<boolean>('visible', {
    default: false,
  })

  const loading = ref(false)
  const refreshLoading = ref(false)

  // 控制参数配置列表（来自 capabilityModules.control.config）
  const controlConfigs = computed<Api.Robot.CapModuleConfig[]>(() => {
    return (capabilityModules.value as Api.Robot.CapModules | undefined)?.control?.config || []
  })

  // 转换后的配置（rad -> deg 显示）
  const transformControlConfigs = ref<Api.Robot.CapModuleConfig[]>([])

  // 记录哪些字段是 rad 单位（提交时需要转回）
  const radFields = ref<Set<string>>(new Set())

  // 控制参数当前值（来自 deviceStatus.control）
  const controlValues = computed(() => {
    const values: Record<string, any> = {}
    const controls = deviceStatus.value?.control || []
    controls.forEach(item => {
      values[item.name] = item.value
    })
    return values
  })

  // 表单模型
  const model = ref<Record<string, any>>({})

  // 初始化表单模型（使用当前值）
  function initModel() {
    const newModel: Record<string, any> = {}
    const newRadFields = new Set<string>()

    // 创建转换后的配置副本，不修改原始 controlConfigs
    transformControlConfigs.value = controlConfigs.value.map(config => {
      const currentValue = controlValues.value[config.name]
      const transformedConfig = { ...config }

      // int float 类型需要转换为数字
      if (['float', 'int'].includes(config.valueType || '') && currentValue !== undefined) {
        newModel[config.name] = Number(currentValue)
        // rad 转 deg 显示
        if (config.valueUnit === 'rad') {
          newRadFields.add(config.name)
          newModel[config.name] = MathUtils.radToDeg(newModel[config.name])
          transformedConfig.min = config.min !== undefined ? MathUtils.radToDeg(config.min) : undefined
          transformedConfig.max = config.max !== undefined ? MathUtils.radToDeg(config.max) : undefined
          transformedConfig.valueUnit = '°'
        }
      } else {
        newModel[config.name] = currentValue
      }
      return transformedConfig
    })

    radFields.value = newRadFields
    model.value = newModel
  }

  // 监听 visible 变化，打开时初始化模型
  watch(visible, async val => {
    if (val) {
      await nextTick()
      initModel()
    }
  })

  // 监听 controlValues 变化，有数据时初始化（解决首次打开无数据问题）
  watch(
    controlValues,
    val => {
      if (visible.value && Object.keys(val).length > 0 && Object.keys(model.value).length === 0) {
        initModel()
      }
    },
    { immediate: true }
  )

  function _closeDrawer() {
    visible.value = false
    restoreValidation()
  }

  async function refresh() {
    refreshLoading.value = true
    await machineStore.getDeviceStatus()
    initModel()
    refreshLoading.value = false
  }

  function handleReset() {
    initModel()
  }

  async function handleSubmit() {
    await validate()
    loading.value = true
    try {
      // 构建提交数据：只包含可编辑的参数
      const data: Api.Robot.ControlParam[] = []
      controlConfigs.value.forEach(config => {
        if (!config.readonly) {
          let value = model.value[config.name]
          // deg 转回 rad 提交
          if (radFields.value.has(config.name) && value !== undefined) {
            value = MathUtils.degToRad(value)
          }
          data.push({
            name: config.name,
            value,
          })
        }
      })
      const { error } = await fetchPostJointParams({ control: data })
      if (!error) {
        window.$message?.success('控制参数设置成功！')
      }
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    machineStore.getDeviceStatus()
  })
</script>

<template>
  <n-drawer v-model:show="visible" class="global-custom-drawer" display-directive="show" :width="620">
    <n-drawer-content :title="$t('page.operate.robotConfig')" :native-scrollbar="false" closable>
      <n-form ref="formRef" :model="model" class="mt-24px" label-placement="left" label-width="120px">
        <n-grid responsive="screen" item-responsive :cols="24" :x-gap="24">
          <n-form-item-gi
            v-for="config in transformControlConfigs"
            :key="config.name"
            span="24"
            :label="config.name"
            :path="config.name">
            <div class="flex flex-col w-full">
              <div class="flex items-center w-full">
                <!-- 只读：直接显示值 -->
                <template v-if="config.readonly">
                  <div class="py-8px">{{ controlValues[config.name] ?? '--' }}</div>
                  <span v-if="config.valueUnit" class="text-gray text-left ml-16px">{{ config.valueUnit }}</span>
                </template>
                <!-- 有 options：使用 select -->
                <template v-else-if="config.options">
                  <n-select
                    v-model:value="model[config.name]"
                    class="flex-1"
                    :options="config.options!.map(opt => ({ label: String(opt), value: opt }))" />
                  <span v-if="config.valueUnit" class="param-unit text-gray text-left">
                    {{ config.valueUnit }}
                  </span>
                  <span v-else class="param-unit"></span>
                </template>
                <!-- int/float 类型：使用 input-number 并带 min/max -->
                <template v-else-if="['float', 'int'].includes(config.valueType || '')">
                  <n-input-number
                    v-model:value="model[config.name]"
                    class="flex-1"
                    :min="config.min"
                    :max="config.max" />
                  <span v-if="config.valueUnit" class="param-unit text-gray text-left">
                    {{ config.valueUnit }}
                  </span>
                  <span v-else class="param-unit"></span>
                </template>
                <!-- 其他可编辑类型：使用 input -->
                <template v-else>
                  <n-input v-model:value="model[config.name]" class="flex-1" />
                  <span v-if="config.valueUnit" class="param-unit text-gray text-left">
                    {{ config.valueUnit }}
                  </span>
                  <span v-else class="param-unit"></span>
                </template>
              </div>
              <div v-if="config.min !== undefined || config.max !== undefined" class="mt-4px text-gray">
                范围: {{ config.min }}{{ config.valueUnit }} ~ {{ config.max }}{{ config.valueUnit }}
              </div>
            </div>
          </n-form-item-gi>
        </n-grid>
      </n-form>
      <template #footer>
        <n-space :size="16">
          <n-button @click="_closeDrawer">{{ $t('common.cancel') }}</n-button>
          <n-button :loading="refreshLoading" @click="refresh">{{ $t('common.refresh') }}</n-button>
          <n-button @click="handleReset">{{ $t('common.reset') }}</n-button>
          <n-button type="primary" :loading="loading" @click="handleSubmit">
            {{ $t('common.adhibition') }}
          </n-button>
        </n-space>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<style lang="scss" scoped>
  .param-unit {
    width: 80px;
    margin-left: 8px;
  }
</style>
