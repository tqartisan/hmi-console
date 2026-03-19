<script setup lang="tsx">
  import { NButton, useDialog } from 'naive-ui'
  import { computed, onMounted, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import LineMdLoadingLoop from '~icons/line-md/loading-loop'
  import { actionLevelTypeRecord } from '@/constants/business'
  import { TaskStatus } from '@/enum/index'
  import { useRouterPush } from '@/hooks/common/router'
  import { useTable } from '@/hooks/common/table'
  import { $t } from '@/locales'
  import { fetchGetTaskDetails, fetchGetTaskJobs, pickJob } from '@/service/api'
  import { renderCommonDesc } from '@/utils/common'
  import ActionStep from './modules/action-step.vue'
  import collectWindow from './modules/collect-window.vue'

  const dialog = useDialog()
  const uRoute = useRoute()
  const { routerPushByKey } = useRouterPush()

  const taskId = computed(() => Number.parseInt(uRoute.params.taskid as string))
  const task = ref<Partial<App.TaskCenter.Task>>()

  const loadingRows = ref<Set<number>>(new Set())

  const { columns, data, getData, loading, pagination } = useTable({
    apiFn: fetchGetTaskJobs,
    showTotal: true,
    apiParams: {
      pageNum: 1,
      pageSize: 10,
      id: taskId.value,
    },
    columns: () => [
      {
        key: 'id',
        title: $t('page.taskJob.id'),
        align: 'center',
        width: 100,
      },
      {
        key: 'items',
        title: $t('page.taskJob.objects'),
        align: 'center',
        titleAlign: 'center',
        width: 200,
        render: (row: App.Job.Job) => {
          return row.items?.map(v => v.valueName).join('/')
        },
      },
      {
        key: 'progress',
        title: $t('page.taskJob.progress'),
        align: 'center',
        titleAlign: 'center',
        width: 240,
        render: (row: Api.TaskCenter.Job) => {
          return `${$t('page.taskJob.dataTypeNormal')}: ${row.progress?.normalCollect}/${row.progress?.normalCollectTotal}   ${$t('page.taskJob.dataTypeAbnormal')}: ${row.progress?.abnormalCollect}/${row.progress?.abnormalCollectTotal}`
        },
      },
      {
        key: 'collectStatus',
        title: $t('page.taskJob.status'),
        align: 'center',
        width: 120,
        render: (row: Api.TaskCenter.Job) => (
          <div>
            {row.collectStatus === 2 ? (
              <div>
                <n-badge type='info' dot />
                <span class='ml-6px'>{$t('page.taskJob.inprogress')}</span>
              </div>
            ) : (
              <div>
                <n-badge type='error' dot />
                <span class='ml-6px'>{$t('page.taskJob.ready')}</span>
              </div>
            )}
          </div>
        ),
      },
      {
        key: 'operate',
        title: $t('common.operate'),
        align: 'center',
        width: 100,
        render: (row: App.Job.Job) => (
          <div>
            {row.collectStatus === 2 ? (
              <n-button
                disabled={task.value?.status === TaskStatus.Archived}
                tag='a'
                ghost
                round
                type='primary'
                onClick={() => enterCollect(row)}>
                {$t('page.taskJob.collect')}
              </n-button>
            ) : (
              <n-button
                tag='a'
                ghost
                round
                type='warning'
                loading={loadingRows.value?.has(row.id)}
                disabled={
                  loadingRows.value?.has(row.id) ||
                  row.collectStatus !== 1 ||
                  (row.receiveCount || 0) >= (row.requiredMember || 0) ||
                  task.value?.status === TaskStatus.Archived
                }
                onClick={() => pickConfirm(row.id)}>
                {$t('page.taskJob.pick')}
              </n-button>
            )}
          </div>
        ),
      },
    ],
  })

  const isCollecting = ref(false)
  const currentJob = ref<App.Job.Job>()
  function enterCollect(row: any) {
    isCollecting.value = true
    currentJob.value = { ...row }
  }

  function exitCollect() {
    isCollecting.value = false
    getData()
  }
  function goToTask() {
    routerPushByKey('data_task')
  }

  async function pickConfirm(id: number) {
    dialog.warning({
      title: $t('page.taskJob.pickConfirm'),
      positiveText: $t('common.confirm'),
      negativeText: $t('common.cancel'),
      onPositiveClick: () => {
        pick(id)
      },
    })
  }
  async function refreshData() {
    const { error, data } = await fetchGetTaskJobs({ id: taskId.value, jobId: currentJob.value?.id })

    if (!error && data?.results?.length) {
      currentJob.value = data.results[0]
    }
  }
  async function pick(id: number) {
    // 领取成功则更新picked状态
    const job = data.value.find(job => job.id === id)!
    loadingRows.value.add(id)
    const { error } = await pickJob(id)
    loadingRows.value.delete(id)
    if (!error) {
      job.collectStatus = 2
    }
  }

  const showContentDrawer = ref(false)
  function viewActionSteps() {
    showContentDrawer.value = true
  }

  onMounted(async () => {
    // 通过taskid获取task信息包括动作步骤等，table会自动根据taskid获取作业列表
    const { error, data } = await fetchGetTaskDetails(taskId.value)
    if (!error && data) {
      task.value = data
    }
  })
</script>

<template>
  <div v-if="!isCollecting" class="main-content">
    <div class="main-content-header fixed top-10px left-200px">
      <div class="flex gap-8px items-center">
        <n-button type="tertiary" text class="font-size-huge" @click="goToTask">
          {{ $t('page.taskCenter.title') }}
        </n-button>
        <div>/</div>
        <div>{{ task?.title }}</div>
        <button-icon class="text-icon-large p-8px" @click="getData">
          <icon-mdi-refresh :class="{ 'animate-spin': loading }" />
        </button-icon>
      </div>
    </div>
    <div class="main-content-wrap p-1px">
      <div class="size-full text-primary-color flex flex-col pb-16px">
        <div v-if="task?.title" class="flex gap-32px ml-37px p-16px font-size-medium">
          <div>
            {{ `${$t('page.taskCenter.actionLevel')}: ${$t(actionLevelTypeRecord[task?.difficulty ?? 1])}` }}
          </div>
          <div>
            {{ `${$t('page.taskCenter.duration')}: ${task?.minDuration}s-${task?.duration}s` }}
          </div>
          <div>{{ `${$t('page.taskCenter.countdown')}: ${task?.countdownSeconds}s` }}</div>
          <div class="flex gap-12px">
            {{ `${$t('page.taskCenter.actionSteps')}:` }}
            <div class="global-action-btn font-size-medium pt-2px pb-2px pr-12px pl-12px" @click="viewActionSteps">
              {{ $t('page.taskCenter.view') }}
            </div>
          </div>
        </div>
        <div v-else class="mb-16px ml-28px mt-12px p-16px">
          <n-icon size="32" :component="LineMdLoadingLoop"></n-icon>
        </div>
        <n-data-table
          :columns="columns"
          :data="data"
          :striped="true"
          :scroll-x="600"
          :loading="loading"
          :flex-height="true"
          remote
          :row-key="row => row.id"
          :pagination="pagination"
          :bordered="false"
          class="flex-1" />
      </div>
      <n-drawer v-model:show="showContentDrawer" class="global-custom-drawer" :width="600">
        <n-drawer-content closable>
          <template #header>
            <div class="font-size-large">{{ $t('page.taskCenter.actionSteps') }}</div>
          </template>
          <div>
            {{ `${$t('page.taskCenter.initialScene')}:` }}
            <component :is="() => renderCommonDesc({ desc: task?.initialState, isRenderTag: true })" />
          </div>
          <action-step :data="task?.actionSteps" :is-template="true" class="p-24px"></action-step>
        </n-drawer-content>
      </n-drawer>
    </div>
  </div>
  <collect-window
    v-else
    :task="task"
    :job="currentJob"
    :refresh-data="refreshData"
    @exit="exitCollect"></collect-window>
</template>
