<script setup lang="tsx">
  import { onMounted, ref } from 'vue'
  import { useRouterPush } from '@/hooks/common/router'
  import { useTable } from '@/hooks/common/table'
  import { $t } from '@/locales'
  import { fetchGetTaskList } from '@/service/api'
  import { useMachineStore } from '@/store/modules/machine'
  import { logger } from '@/utils/logger'
  import '@vueup/vue-quill/dist/vue-quill.snow.css'

  const machineStore = useMachineStore()
  const { columns, data, getData, loading, mobilePagination, updateSearchParams } = useTable({
    apiFn: fetchGetTaskList,
    showTotal: true,
    immediate: false,
    apiParams: {
      pageNum: 1,
      pageSize: 10,
      deviceTypeId: machineStore.deviceInfo?.id,
    },
    columns: () => [
      {
        key: 'id',
        title: $t('page.taskCenter.id'),
        align: 'center',
        width: 70,
      },
      {
        key: 'title',
        title: $t('page.taskCenter.name'),
        align: 'left',
        titleAlign: 'center',
        width: 200,
      },
      {
        key: 'taskPurposeName',
        title: $t('page.taskCenter.taskStage'),
        align: 'center',
        width: 110,
      },
      {
        key: 'deviceTypeName',
        title: $t('page.taskCenter.deviceTypeName'),
        align: 'center',
        width: 110,
      },
      {
        key: 'collectSchemeName',
        title: $t('page.taskCenter.collectSchemeName'),
        align: 'center',
        width: 110,
      },
      {
        key: 'description',
        title: $t('page.taskCenter.content'),
        align: 'center',
        width: 100,
        render: (row: any) => (
          <n-button text tag='a' type='primary' onClick={() => viewContent(row)}>
            {$t('page.taskCenter.view')}
          </n-button>
        ),
      },
      {
        key: 'operate',
        title: $t('common.operate'),
        align: 'center',
        width: 80,
        render: (row: any) => (
          <n-button tag='a' ghost round type='success' onClick={() => goToJobs(row.id)}>
            {$t('page.taskCenter.enter')}
          </n-button>
        ),
      },
    ],
  })

  const { routerPushByKey } = useRouterPush()

  const showContentDrawer = ref(false)
  let drawerData: App.TaskCenter.Task | null
  function viewContent(task: Api.TaskCenter.Task) {
    showContentDrawer.value = true
    drawerData = task
  }

  function goToJobs(id: string) {
    routerPushByKey('data_job', { params: { taskid: id } })
  }

  onMounted(async () => {
    loading.value = true
    if (!machineStore.deviceInfo?.id) {
      logger.debug('【Task Center】device type is not set, get device type info')
      await machineStore.getDeviceTypeInfo()
    }
    updateSearchParams({ deviceTypeId: machineStore.deviceInfo?.id })
    await getData()
    loading.value = false
  })
</script>

<template>
  <div class="main-content task-center-box">
    <div class="main-content-header fixed top-10px left-200px">
      <div>{{ $t('page.taskCenter.title') }}</div>
      <button-icon class="text-icon-large p-8px" @click="getData">
        <icon-mdi-refresh :class="{ 'animate-spin': loading }" />
      </button-icon>
    </div>
    <div class="main-content-wrap p-1px">
      <div class="text-primary-color size-full flex pb-16px">
        <n-data-table
          :columns="columns"
          :data="data"
          :striped="true"
          :scroll-x="600"
          :loading="loading"
          :flex-height="true"
          remote
          :row-key="row => row.id"
          :pagination="mobilePagination"
          :bordered="false"
          class="flex-1" />
      </div>
      <n-drawer v-model:show="showContentDrawer" class="global-custom-drawer" :width="600">
        <n-drawer-content :title="`${drawerData?.title}_${$t('page.taskCenter.content')}`" closable>
          <div class="ql-snow">
            <div class="ql-editor" v-html="drawerData?.description"></div>
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .task-center-box {
    :deep(.n-data-table-base-table-header) {
      .n-data-table-table {
        background-color: transparent;

        .n-data-table-thead,
        .n-data-table-th,
        .n-data-table-tr:not(.n-data-table-tr--summary):hover {
          background-color: transparent;
        }
      }
    }
  }
</style>
