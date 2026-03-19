<script setup lang="tsx">
  import { ref } from 'vue'
  import { useMachineStore } from '@/store/modules/machine'
  import urdf from './urdf.vue'

  defineOptions({
    name: 'PosConfig',
  })

  const _props = defineProps<Props>()
  const machineStore = useMachineStore()
  const urdfUrl = machineStore.deviceInfo?.urdf

  interface Props {
    value: 'left' | 'right'
  }

  const tabValue = ref('manualMode')
  // TODO 根据props.value确定关节列表。从ws获取关节名和对应角度进行赋值，会自动展示
  const manualJointState = ref([
    {
      name: '1',
      position: -50,
    },
    {
      name: '2',
      position: 80,
    },
    {
      name: '3',
      position: 100,
    },
    {
      name: '4',
      position: 20,
    },
    {
      name: '5',
      position: 60,
    },
    {
      name: '6',
      position: 170,
    },
    {
      name: '7',
      position: -30,
    },
    {
      name: '8',
      position: 60,
    },
    {
      name: '9',
      position: 170,
    },
    {
      name: '10',
      position: -30,
    },
  ])

  // TODO 根据props.value确定关节列表。在编辑模式下，手动修改关节角度，保存时写入ws
  const editJointState = ref([
    {
      name: '1',
      position: 0,
    },
    {
      name: '2',
      position: 0,
    },
    {
      name: '3',
      position: 0,
    },
    {
      name: '4',
      position: 0,
    },
    {
      name: '5',
      position: 0,
    },
    {
      name: '6',
      position: 0,
    },
    {
      name: '7',
      position: 0,
    },
    {
      name: '8',
      position: 0,
    },
    {
      name: '9',
      position: 0,
    },
    {
      name: '10',
      position: 0,
    },
  ])

  function jointChange(name: string, value: number) {
    const joint = editJointState.value.find(item => item.name === name)
    if (joint) {
      joint.position = value
    }
    editJointState.value = [...editJointState.value]
  }

  function parseDegree(input: string) {
    if (input === '') {
      return null
    }
    return Number.parseFloat(Number(input.replace('°', '')).toFixed(1))
  }

  function formatDegree(value: number | null) {
    if (value === null) return ''
    return `${value.toFixed(1)}°`
  }

  // TODO 调用api保存关节参数
  function saveJoint(_jointState: any) {}
</script>

<template>
  <div class="pos-config-box">
    <div class="pos-tab-box">
      <n-tabs v-model:value="tabValue" type="line" size="large" animated>
        <n-tab-pane name="manualMode">
          <template #tab>
            <div class="font-size-large">
              {{ $t('page.operate.manualMode') }}
            </div>
          </template>
          <div class="flex flex-col">
            <div class="h-400px">
              <urdf :url="urdfUrl" :pos="manualJointState"></urdf>
            </div>
            <div class="mt-20px flex flex-wrap">
              <n-grid x-gap="12" :cols="3">
                <n-gi
                  v-for="(item, index) in [...manualJointState, ...manualJointState]"
                  :key="item.name"
                  class="flex gap-12px mb-16px">
                  <div>{{ `${$t('page.operate.joint')}${index + 1}:` }}</div>
                  <div>{{ formatDegree(item.position) }}</div>
                </n-gi>
              </n-grid>
            </div>
          </div>
        </n-tab-pane>
        <n-tab-pane name="editMode">
          <template #tab>
            <div class="font-size-large">
              {{ $t('page.operate.editMode') }}
            </div>
          </template>
          <div class="flex flex-col">
            <div class="h-400px">
              <urdf :url="urdfUrl" :pos="editJointState"></urdf>
            </div>
            <div class="mt-20px flex flex-wrap gap-16px">
              <n-grid x-gap="30" :cols="3">
                <n-gi v-for="(item, index) in editJointState" :key="item.name" class="flex justify-between mb-16px">
                  <div>{{ `${$t('page.operate.joint')}${index + 1}:` }}</div>
                  <n-input-number
                    v-model:value="item.position"
                    :min="-180"
                    :max="180"
                    class="w-160px"
                    :default-value="0.0"
                    :parse="parseDegree"
                    :format="formatDegree"
                    @update:value="value => jointChange(item.name, value as number)" />
                </n-gi>
              </n-grid>
            </div>
          </div>
        </n-tab-pane>
      </n-tabs>
    </div>
    <div class="flex-col-center pos-config-footer">
      <n-button
        size="large"
        type="primary"
        class="save-btn"
        @click="saveJoint(tabValue === 'editMode' ? editJointState : manualJointState)">
        {{ $t('common.save') }}
      </n-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .pos-config-box {
    position: relative;
    height: 100%;

    .pos-tab-box {
      height: calc(100% - 60px);
      overflow: auto;
      @include scrollbar;
    }

    .pos-config-footer {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      padding-top: 15px;
      border-top: 1px solid #464646;

      .save-btn {
        width: 148px;
        height: 40px;
        padding: 9px 7px;
        color: rgb(var(--base-text-color));
      }
    }
  }
</style>
