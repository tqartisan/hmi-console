<script setup lang="tsx">
  import { onUnmounted } from 'vue'
  import { episodeStatusRecord, uploadStatusRecord } from '@/constants/business'
  import { UploadStatus } from '@/enum'
  import { useTable } from '@/hooks/common/table'
  import { $t } from '@/locales'
  import { fetchCollectHistory } from '@/service/api'

  defineOptions({
    name: 'CollectHistory',
  })

  const props = defineProps<Props>()

  interface Props {
    params: App.Episode.EpisodeSearchParams
  }

  const { columns, data, loading, mobilePagination, stopPolling } = useTable({
    apiFn: fetchCollectHistory,
    showTotal: true,
    apiParams: {
      pageNum: 1,
      pageSize: 10,
      ...props.params,
    },
    polling: {
      enabled: true,
      interval: 1000,
    },
    columns: () => [
      {
        key: 'id',
        title: $t('page.taskCollect.id'),
        align: 'left',
        width: 80,
      },
      {
        key: 'uploadAt',
        title: $t('page.taskCollect.uploadTime'),
        align: 'left',
        width: 140,
      },
      {
        key: 'size',
        title: $t('page.taskCollect.size'),
        align: 'left',
        width: 100,
        render: (row: any) => `${(row.size / 1024 / 1024).toFixed(1)}MB`,
      },
      {
        key: 'status',
        title: $t('page.taskCollect.status'),
        align: 'left',
        width: 100,
        render: (row: any) => {
          if (row.status in episodeStatusRecord) {
            return $t(episodeStatusRecord[row.status])
          } else {
            return `${$t('page.taskCollect.episodeStatus.notfound')}'${row.status}'`
          }
        },
      },
      {
        key: 'uploadProgress',
        title: $t('page.taskCollect.progress'),
        align: 'left',
        width: 100,
        render: (row: any) => {
          const uploadStatus = Number(row.uploadStatus)
          if (uploadStatus === UploadStatus.Uploading) {
            return `${Number.parseFloat(row.uploadProgress || 0).toFixed(1)}%`
          } else if (uploadStatus in uploadStatusRecord) {
            return $t(uploadStatusRecord[uploadStatus])
          } else {
            return `${$t('page.taskCollect.uploadStatus.notfound')}'${uploadStatus}'`
          }
        },
      },
    ],
  })

  // // 获取进度数据的函数
  // const fetchProgress = () => {
  //   if (data.value?.length) {
  //     // 清除之前的定时器
  //     if (progressInterval.value) {
  //       clearTimeout(progressInterval.value)
  //     }
  //     const params: Api.TaskCenter.EpsiodeProgressData = {
  //       episodeIds: [],
  //     }
  //     data.value?.forEach(item => {
  //       params.episodeIds.push(item.id)
  //     })
  //     fetchEpisodeProgress(params).then((res: any) => {
  //       progress.value = res.data?.progressList || []

  //       progressInterval.value = window.setTimeout(fetchProgress, 5000)
  //     })
  //   }
  // }

  // watch(
  //   () => data,
  //   _newVal => {
  //     if (data.value?.length) {
  //       // 立即获取一次进度
  //       fetchProgress()
  //     }
  //   },
  //   { deep: true, immediate: true }
  // )

  // 组件卸载时清除定时器
  // onUnmounted(() => {
  //   if (progressInterval.value) {
  //     clearTimeout(progressInterval.value)
  //   }
  // })

  onUnmounted(() => {
    stopPolling()
  })
</script>

<template>
  <div class="size-full flex p-8px">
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
</template>
