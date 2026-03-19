<script setup lang="tsx">
  import { useDialog } from 'naive-ui'
  import { computed, onMounted, onUnmounted, ref } from 'vue'
  import LineMdLoadingLoop from '~icons/line-md/loading-loop'
  import { cameraPreviewOptions } from '@/constants/business'
  import {
    CameraConfig,
    CameraOperation,
    CollectValidateStatus,
    EpisodeStatus,
    SystemCapability,
    VarietyConfigType,
  } from '@/enum'
  import { useCameraWebSocket } from '@/hooks/business/use-camera-websocket'
  import { useCollectStatusPolling } from '@/hooks/business/use-collect-status-polling'
  import { useVoiceFeedback } from '@/hooks/business/use-voice-feedback'
  import { $t } from '@/locales'
  import {
    discardBackendCollect,
    fetchGetTaskJobs,
    startBackendCollect,
    stopBackendCollect,
    submitBackendCollect,
  } from '@/service/api'
  import { useAppStore } from '@/store/modules/app'
  import { useAuthStore } from '@/store/modules/auth'
  import { useMachineStore } from '@/store/modules/machine'
  import { renderCommonDesc } from '@/utils/common'
  import ActionStep from './action-step.vue'
  import CameraVideo from './camera-video.vue'
  import CollectHistory from './collect-history.vue'
  import TimeCounter from './time-counter.vue'

  defineOptions({
    name: 'CollectWindow',
  })
  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()
  // const shapesStore = useShapesStore()
  // const jobConfigOptions = [
  //   {
  //     label: `${$t('page.taskJob.varietyConfig.initPosition')}${$t('common.index')}`,
  //     key: VarietyConfigType.InitPosition,
  //   },
  //   {
  //     label: `${$t('page.taskJob.varietyConfig.targetPosition')}${$t('common.index')}`,
  //     key: VarietyConfigType.TargetPosition,
  //   },
  //   {
  //     label: $t('page.taskJob.varietyConfig.height'),
  //     key: VarietyConfigType.Height,
  //   },
  //   {
  //     label: $t('page.taskJob.varietyConfig.view'),
  //     key: VarietyConfigType.View,
  //   },
  //   {
  //     label: $t('page.taskJob.varietyConfig.location'),
  //     key: VarietyConfigType.Location,
  //   },
  // ]
  const { hasCapability, robotInfo } = useMachineStore()
  interface Props {
    task?: Partial<App.TaskCenter.Task>
    job?: Partial<App.Job.Job>
    refreshData?: () => void
  }

  interface Emits {
    (e: 'exit'): void
  }

  enum Status {
    Prepare,
    Countdown,
    Collect,
    Validate,
    Success,
  }

  enum Loading {
    Start,
    Stop,
    Drop,
    Submit,
    Fetch,
  }

  const rosDetails = ref<Record<string, any>>({}) // 多样性相关，暂不处理

  const appStore = useAppStore()
  const dialog = useDialog()
  const authStore = useAuthStore()
  const { sendCollectTaskEndVoice, sendCountdownVoice } = useVoiceFeedback()

  const status = ref<Status>(Status.Prepare)
  const loading = ref<Loading | null>(null)
  const cameraVideoRefs = ref<HTMLVideoElement[]>([])
  const isManualFinishAllowed = ref(false)
  const isPrepare = computed(() => status.value === Status.Prepare)
  const isCountdown = computed(() => status.value === Status.Countdown)
  const isCollect = computed(() => status.value === Status.Collect)
  const isValidate = computed(() => status.value === Status.Validate)
  const cameraOptions = computed(() => {
    const cameraNum = robotInfo.cameraInfo.cameraNames.length || 0
    return cameraPreviewOptions[`${cameraNum}Camera` as CameraConfig] || cameraPreviewOptions[CameraConfig.Common] || []
  })

  const progress = ref(
    props.job?.progress ?? { normalCollect: 0, abnormalCollect: 0, normalCollectTotal: 0, abnormalCollectTotal: 0 }
  )
  // const jobConfigs = ref<any>(props.job?.jobConfigs ?? [])
  const isFinishNormal = computed(() => progress.value?.normalCollect >= progress.value?.normalCollectTotal)
  const isFinishAbnormal = computed(() => progress.value?.abnormalCollect >= progress.value?.abnormalCollectTotal)

  const collectUuid = ref<string>('')
  const collectInfo = ref<any>({})
  const collectValidateStatus = ref<CollectValidateStatus>(CollectValidateStatus.Inprogress)
  const collectDataType = ref<Api.TaskCenter.CollectDataType>(isFinishNormal.value ? 2 : 1)
  const showHistoryDrawer = ref(false)
  const showStagesDrawer = ref(false)
  const currentStage = ref<Api.TaskCenter.CurrentPhaseInfo>({})
  const collectSearchParams = computed(() => ({
    taskId: props.task?.id,
    jobId: props.job?.id,
    collectorId: authStore.userInfo.userId,
  }))
  const drawStatus = computed(() => {
    const bool = !!props.job?.collectConfigStatus
    const initPosition = props.job?.jobConfigs?.find(item => {
      return item.name === VarietyConfigType.InitPosition
    })
    const targetPosition = props.job?.jobConfigs?.find(item => {
      return item.name === VarietyConfigType.TargetPosition
    })
    return {
      currentPoints: currentStage.value.items || [],
      // 已经编辑过或者采集了禁用按钮
      isDisabled: progress.value.normalCollect || progress.value.abnormalCollect,
      // ||
      // jobConfigs.value?.some((item: Api.TaskCenter.JobConfigFormData) => {
      //   return (
      //     [VarietyConfigType.InitPosition, VarietyConfigType.TargetPosition].includes(
      //       item.name as VarietyConfigType
      //     ) && JSON.parse(item.value || '{}')?.list?.length
      //   )
      // }),
      isInit: !(bool && initPosition?.isChecked),
      isTarget: !(bool && targetPosition?.isChecked),
    }
  })

  const { startPolling } = useCollectStatusPolling()

  // 相机预览 WebSocket 管理
  const { cameraImages, startPreview, stopPreview, isConnected: isCameraPreviewOn } = useCameraWebSocket()
  const cameraLoading = ref(false)

  // 切换相机预览开关
  async function toggleCameraPreview(enabled: boolean) {
    if (enabled) {
      cameraLoading.value = true
      await startPreview()
      cameraLoading.value = false
    } else {
      await stopPreview()
    }
  }

  function viewCollectHistory() {
    showHistoryDrawer.value = true
  }

  function closeCollectHistory() {
    showHistoryDrawer.value = false
  }
  function viewCollectStages() {
    showStagesDrawer.value = true
  }

  function startLoading(val: Loading) {
    loading.value = val
  }

  function endLoading() {
    loading.value = null
  }

  function resetToInitialState() {
    status.value = Status.Prepare
    isManualFinishAllowed.value = false
  }

  // 调API告知后台开始采集，成功后开始倒计时
  const startCollect = async () => {
    await cameraVideoRefs.value[0]?.drawFun(false)
    startLoading(Loading.Start)
    const { error, data } = await startBackendCollect({
      taskInfo: {
        taskId: props.task!.id!,
        jobId: props.job!.id!,
        text: { description: props.task?.initialState ?? '', extra: [] },
        duration: props.task?.duration ?? 0,
        countdown: props.task?.countdownSeconds ?? 0,
        videoQuality: props.task?.videoQuality ?? 0,
      },
    })
    if (!error) {
      collectUuid.value = data.episodeId
      const result = await startPolling({
        uuid: collectUuid.value,
        currentStatus: EpisodeStatus.Preparing,
        expectedStatus: EpisodeStatus.Collecting,
        interval: 100,
        timeout: 30000,
      })
      endLoading()
      if (result.success) {
        status.value = Status.Countdown
      } else {
        dialog.error({
          title: $t('common.error'),
          content: `${$t('page.taskCollect.startCollectFailed')}Error: ${result.error}`,
        })
      }
    } else {
      endLoading()
      const {
        response: { data: responseData },
      } = error

      if (responseData.code === 508) {
        // 内存即将不足提示可继续采集
        collectUuid.value = responseData?.data?.episodeId
        status.value = Status.Countdown
        return
      }
      dialog.error({
        title: $t('common.error'),
        content: `${$t('page.taskCollect.startCollectFailed')}Error: ${error}`,
      })
      resetToInitialState()
    }
  }

  // 倒计时结束，开始播放视频、采集计时
  const onCountDownFinished = async (): Promise<void> => {
    status.value = Status.Collect
  }

  // 采集时间达到最小时长要求，enable完成采集按钮
  const onReachMinDuration = (): void => {
    isManualFinishAllowed.value = true
  }

  // 轮询采集记录的预处理结果，间隔1s，超时10s
  const fetchCollectResult = async () => {
    // collectValidateStatus 用来确定页面的显示
    collectValidateStatus.value = CollectValidateStatus.Inprogress
    const result = await startPolling({
      uuid: collectUuid.value,
      currentStatus: [EpisodeStatus.Preprocessing, EpisodeStatus.CollectingEnded],
      expectedStatus: [EpisodeStatus.PreprocessFailed, EpisodeStatus.PreprocessSuccess],
      interval: 1000,
      timeout: 10000,
    })

    endLoading()

    if (result.success) {
      collectValidateStatus.value = CollectValidateStatus.Succeed
      collectInfo.value = {
        fileValidateResult: !!result.data?.metaInfo.integrity,
        cameraValidateResult: !!result.data?.metaInfo.fps,
        duration: Math.round(result.data?.metaInfo?.duration ?? 0),
        fileSize: ((result.data?.metaInfo?.fileSize ?? 0) / 1024 / 1024).toFixed(1),
      }
      const isSuccess = !!collectInfo.value.fileValidateResult && !!collectInfo.value.cameraValidateResult
      sendCollectTaskEndVoice(isSuccess)
    } else {
      switch (result.errorType) {
        case 'timeout':
          collectValidateStatus.value = CollectValidateStatus.Timeout
          break
        case 'api_error':
          collectValidateStatus.value = CollectValidateStatus.FetchFailed
          break
        case 'status_error':
          collectValidateStatus.value = CollectValidateStatus.Failed
          break
        case 'destroyed':
          break
      }
    }
  }

  // 采集计时结束，停止播放视频,获取初级校验结果
  const onCollectFinished = async (): Promise<void> => {
    status.value = Status.Validate
    await fetchCollectResult()
  }

  // 丢弃采集，重置页面
  const discardCollect = async () => {
    startLoading(Loading.Drop)
    const { error } = await discardBackendCollect(collectUuid.value)

    if (!error) {
      // 轮询确认丢弃完成
      const result = await startPolling({
        uuid: collectUuid.value,
        currentStatus: EpisodeStatus.Discarding,
        expectedStatus: EpisodeStatus.Discarded,
        interval: 100,
        timeout: 30000,
      })

      endLoading()

      if (result.success) {
        resetToInitialState()
      } else {
        // 即使轮询失败也重置页面
        resetToInitialState()
        dialog.warning({
          title: $t('common.warning'),
          content: `丢弃状态确认失败: ${result.error}，页面已重置`,
        })
      }
    } else {
      endLoading()
      dialog.error({
        title: $t('common.error'),
        content: `丢弃采集失败: ${error}`,
      })
    }
  }

  // 到达最小时长后，手动点击完成采集
  const manualFinishCollect = async () => {
    status.value = Status.Validate
    startLoading(Loading.Stop)
    const { error } = await stopBackendCollect(collectUuid.value)

    if (!error) {
      // 轮询确认采集结束完成
      const result = await startPolling({
        uuid: collectUuid.value,
        currentStatus: EpisodeStatus.CollectingEnding,
        expectedStatus: [
          EpisodeStatus.CollectingEnded,
          EpisodeStatus.Preprocessing,
          EpisodeStatus.PreprocessFailed,
          EpisodeStatus.PreprocessSuccess,
        ],
        interval: 100,
        timeout: 30000,
      })

      endLoading()

      if (result.success) {
        await onCollectFinished()
      } else {
        dialog.error({
          title: $t('common.error'),
          content: `停止采集状态确认失败: ${result.error}`,
        })
      }
    } else {
      endLoading()
      dialog.error({
        title: $t('common.error'),
        content: `停止采集失败: ${error}`,
      })
    }
  }

  // 上传提交采集
  const submitCollect = async () => {
    startLoading(Loading.Submit)
    const { error } = await submitBackendCollect(collectUuid.value, collectDataType.value, {
      combo: currentStage.value?.combo?.map(item => {
        return {
          name: item.name,
          values: item.values,
        }
      }),
      rosDetails: rosDetails.value, // 多样性相关，暂不处理
    })
    endLoading()
    if (!error) {
      resetToInitialState()
      // 更新个人采集进度
      if (collectDataType.value === 1) {
        progress.value.normalCollect++
      } else if (collectDataType.value === 2) {
        progress.value.abnormalCollect++
      }
      collectDataType.value = isFinishNormal.value ? 2 : 1
      //getCurrentStageDetails()
    }
  }

  const exitCollectPage = () => {
    emit('exit')
  }
  const enterFullContent = () => {
    if (!appStore.fullContent) {
      appStore.toggleFullContent()
    }
  }

  const exitFullContent = () => {
    if (appStore.fullContent) {
      appStore.toggleFullContent()
    }
  }

  // 获取百分比
  const getPercentage = (num?: number, total?: number) => {
    let percentage = (((num || 0) / (total || 0)) * 100 || 1).toFixed(0)

    if (Number(percentage) > 100) {
      percentage = '100'
    }

    return `${percentage}%`
  }

  function startStopDraw(action: CameraOperation, callback?: () => void) {
    startStopCamera(action)

    if (action === CameraOperation.Stop) {
      // updateVarietyConfig() 多样性相关，暂不处理
    }
    if (callback) {
      callback()
    }
  }
  // 开启关闭摄像头（用于绘制模式）
  async function startStopCamera(action: CameraOperation) {
    if (props.job?.collectConfigStatus === 1) {
      if (action === CameraOperation.Start) {
        await startPreview()
      } else {
        await stopPreview()
      }
    }
  }
  // 获取当前阶段详情
  // async function getCurrentStageDetails() {
  //   if (props.job?.collectConfigStatus === 1) {
  //     shapesStore.resetShapes()
  //     const { error, data } = await fetchGetCurrentPhaseInfo({
  //       taskId: props.task?.id,
  //       jobId: props.job?.id,
  //       rosDetails: rosDetails.value,
  //     })
  //     if (!error && data) {
  //       let str = ''
  //       currentStage.value = {
  //         ...data,
  //         combo: data?.combo?.map(item => {
  //           const tempOption = jobConfigOptions.find(option => {
  //             return option.key === item.name
  //           })
  //           str += `${tempOption?.label || ''}: ${item.values},`
  //           return {
  //             ...item,
  //             label: tempOption?.label,
  //           }
  //         }),
  //       }
  //       // 提示阶段信息并覆盖点位
  //       if (str) {
  //         window.$message.success(`${$t('page.taskJob.varietyConfig.title')}:${str}`)
  //       }
  //       shapesStore.initShapes(cameraOptions.value[0].value[0]?.value, data?.allPoints || [])
  //     }
  //   }
  // }
  // 更新多样性配置点位
  // async function updateVarietyConfig() {
  //   const jobs = props?.job || {}
  //   const initPosition: App.Store.Shape[] = []
  //   const targetPosition: App.Store.Shape[] = []
  //   const initPositionSource = jobs?.jobConfigs?.find(item => {
  //     return item.name === VarietyConfigType.InitPosition
  //   })
  //   const targetPositionSource = jobs?.jobConfigs?.find(item => {
  //     return item.name === VarietyConfigType.TargetPosition
  //   })
  //   Object.keys(shapesStore.shapesInfo).forEach(key => {
  //     shapesStore.shapesInfo[key].forEach((shape: App.Store.Shape) => {
  //       if (shape.locationType === VarietyConfigType.InitPosition) {
  //         initPosition.push(shape)
  //       } else if (shape.locationType === VarietyConfigType.TargetPosition) {
  //         targetPosition.push(shape)
  //       }
  //     })
  //   })
  //   if (
  //     drawStatus.value.isDisabled ||
  //     !(targetPositionSource?.isChecked || initPositionSource?.isChecked) ||
  //     !cameraVideoRefs.value[0]?.imgDetails?.width ||
  //     !cameraVideoRefs.value[0]?.imgDetails?.height
  //   ) {
  //     console.error('initPosition:', initPosition)
  //     console.error('targetPosition:', targetPosition)
  //     return
  //   }

  //   jobConfigs.value =
  //     jobs?.jobConfigs?.map((item: Api.TaskCenter.JobConfigFormData) => {
  //       if (
  //         [VarietyConfigType.InitPosition, VarietyConfigType.TargetPosition].includes(item.name as VarietyConfigType)
  //       ) {
  //         return {
  //           ...item,
  //           value: JSON.stringify({
  //             list: VarietyConfigType.InitPosition === item.name ? initPosition : targetPosition,
  //             rosDetails: { ...rosDetails.value, ...cameraVideoRefs.value[0]?.imgDetails },
  //           }),
  //         }
  //       }
  //       return item
  //     }) || []
  //   let requiredRepeat = jobs.requiredRepeat || 1
  //   if (initPositionSource?.isChecked) {
  //     requiredRepeat =
  //       (requiredRepeat / (JSON.parse(initPositionSource.value || '{}')?.list?.length || 1)) *
  //       (initPosition.length || 1)
  //   }

  //   if (targetPositionSource?.isChecked) {
  //     requiredRepeat =
  //       (requiredRepeat / (JSON.parse(targetPositionSource.value || '{}')?.list?.length || 1)) *
  //       (targetPosition.length || 1)
  //   }

  //   await fetchUpdateJob({
  //     id: jobs.id,
  //     taskId: jobs.taskId,
  //     requiredMember: jobs.requiredMember,
  //     requiredRepeat,
  //     collectConfigStatus: jobs.collectConfigStatus,
  //     jobConfigs: jobConfigs.value,
  //     variables: jobs.variables,
  //   })
  //   if (initPosition.length && !currentStage.value?.items.length) {
  //     currentStage.value?.combo.push({
  //       name: VarietyConfigType.InitPosition,
  //       values: String(initPosition[0].number),
  //       label: jobConfigOptions[0].label,
  //     })

  //     currentStage.value?.items.push(initPosition[0])
  //   }
  //   if (targetPosition.length && !currentStage.value?.items.length) {
  //     currentStage.value?.combo.push({
  //       name: VarietyConfigType.TargetPosition,
  //       values: String(targetPosition[0].number),
  //       label: jobConfigOptions[1].label,
  //     })

  //     currentStage.value?.items.push(targetPosition[0])
  //   }
  //   await props.refreshData?.()
  //   progress.value = props.job?.progress ?? {
  //     normalCollect: 0,
  //     abnormalCollect: 0,
  //     normalCollectTotal: 0,
  //     abnormalCollectTotal: 0,
  //   }
  // }
  function handleVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      // 页面变为隐藏状态（用户切换标签页、最小化浏览器，或者即将关闭页面）
    } else {
      // 页面变为可见状态
      getJobById()
    }
  }
  async function getJobById() {
    const { error, data } = await fetchGetTaskJobs({ taskId: props.task?.id, id: props.job?.id })

    if (!error && data) {
      progress.value = data?.results[0]?.progress
    }
  }
  onMounted(() => {
    enterFullContent()
    //getCurrentStageDetails()
    document.addEventListener('visibilitychange', handleVisibilityChange)
  })

  onUnmounted(() => {
    exitFullContent()
    startStopCamera(CameraOperation.Stop)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })
</script>

<template>
  <div class="collect-window-wrapper">
    <div class="flex content">
      <div class="flex-1 content-left flex-center">
        <div v-if="hasCapability(SystemCapability.Camera)" class="flex flex-col h-100%">
          <div v-for="(item, index) in cameraOptions" :key="index" class="flex gap-17px" :style="item.style">
            <div v-for="(camera, key) in item.value" :key="key" class="flex-1">
              <camera-video
                ref="cameraVideoRefs"
                :camera-name="$t(camera.label as App.I18n.I18nKey)"
                :camera-id="camera.value"
                :is-head="camera.isHead"
                :is-draw="camera.isDraw && !isValidate"
                :draw-status="drawStatus"
                :start-stop-draw="startStopDraw"
                :is-playing="isCameraPreviewOn"
                :image-data="cameraImages[camera.value]"></camera-video>
            </div>
          </div>
        </div>
        <div v-else class="flex flex-center flex-col">
          <img src="@/assets/imgs/no_data.png" style="filter: grayscale(100%)" />
          设备暂不支持相机预览
        </div>
      </div>
      <div class="flex-1 content-right flex flex-col">
        <div class="content-right-content flex-1 flex flex-col">
          <div v-if="isPrepare" class="flex flex-col gap-12px mt-8px">
            <div class="flex gap-20px">
              <div class="content-right-label w-100px">{{ `${$t('page.taskCenter.initialScene')} ` }}</div>
              <div class="flex-1">
                <component :is="() => renderCommonDesc({ desc: props.task?.initialState, isRenderTag: true })" />
              </div>
            </div>
            <div class="flex gap-20px">
              <div class="content-right-label w-100px">{{ `${$t('page.taskCenter.duration')} ` }}</div>
              <div class="flex-1">
                {{ `${props.task?.minDuration}s - ${props.task?.duration}s` }}
              </div>
            </div>
            <div class="flex gap-20px">
              <div class="content-right-label w-100px">
                {{ `${$t('page.taskJob.progress')} ` }}
              </div>
              <div class="flex flex-1 gap-20px">
                <div class="flex-center flex-1">
                  <div class="content-right-label">
                    {{ $t('page.taskJob.dataTypeNormal') }}
                  </div>
                  <div class="content-progress-box flex-1">
                    <div
                      class="content-progress-content"
                      :style="{
                        width: `${getPercentage(progress?.normalCollect, progress?.normalCollectTotal)}`,
                      }"></div>
                  </div>
                  {{ progress?.normalCollect }} / {{ progress?.normalCollectTotal }}
                </div>
                <div class="flex-center flex-1">
                  <div class="content-right-label">
                    {{ $t('page.taskJob.dataTypeAbnormal') }}
                  </div>
                  <div class="content-progress-box flex-1">
                    <div
                      class="content-progress-content"
                      :style="{
                        width: `${getPercentage(progress?.abnormalCollect, progress?.abnormalCollectTotal)}`,
                      }"></div>
                  </div>
                  {{ progress?.abnormalCollect }} / {{ progress?.abnormalCollectTotal }}
                </div>
              </div>
            </div>
            <!-- 多样性相关，暂不处理 <div class="flex gap-20px">
            <div class="content-right-label w-100px">{{ $t('page.taskJob.varietyConfig.currentHeight') }}</div>
            <div class="flex-1">{{ rosDetails?.currentHeight || '--' }}</div>
          </div> -->
            <n-divider />
          </div>
          <div v-if="isCollect" class="flex-center">
            <time-counter
              type="countup"
              :duration="task?.duration ?? 0"
              :min-duration="task?.minDuration ?? 0"
              :active="isCollect"
              @reach-min-duration="onReachMinDuration"
              @finish="onCollectFinished"></time-counter>
          </div>
          <div v-if="isPrepare || isCollect" class="flex-1 flex flex-col overflow-y-auto">
            <div class="flex gap-12px items-center mb-24px font-size-large">
              <div class="title-tag"></div>
              {{ `${$t('page.taskCenter.actionSteps')}` }}
            </div>
            <div class="flex-1 overflow-y-auto">
              <action-step
                :data="props.task?.actionSteps"
                :variables="props.job?.items"
                :is-template="false"
                :start="isCollect"></action-step>
            </div>
          </div>
          <div v-if="isValidate">
            <div class="flex gap-12px items-center mb-20px font-size-large">
              <div class="title-tag"></div>
              {{ `${$t('page.taskJob.collectInfo')}` }}
            </div>
            <div v-if="collectValidateStatus === CollectValidateStatus.Inprogress">
              <n-icon size="36" :component="LineMdLoadingLoop" class="mr-8px"></n-icon>
              {{ $t('page.taskCollect.validateStatus.inprogress') }}
            </div>
            <div
              v-else-if="
                collectValidateStatus === CollectValidateStatus.FetchFailed ||
                collectValidateStatus === CollectValidateStatus.Timeout
              ">
              <n-alert
                :title="
                  collectValidateStatus === CollectValidateStatus.FetchFailed
                    ? $t('page.taskCollect.fetchFailed')
                    : $t('page.taskCollect.validateStatus.timeout')
                "
                type="error"
                :bordered="false">
                <n-button text class="text-theme-color" @click="onCollectFinished">
                  {{ $t('page.taskCollect.fetchAgain') }}
                </n-button>
              </n-alert>
            </div>
            <div v-else-if="collectValidateStatus === CollectValidateStatus.Failed">
              <n-alert :title="$t('page.taskCollect.validateStatus.failed')" type="error" :bordered="false"></n-alert>
            </div>
            <div v-else class="flex gap-36px">
              <div class="flex flex-col gap-16px content-right-label collect-info">
                <div>{{ `${$t('page.taskJob.fileValidate')}` }}</div>
                <div>{{ `${$t('page.taskJob.cameraValidate')}` }}</div>
                <div>{{ `${$t('page.taskJob.duration')}` }}</div>
                <div>{{ `${$t('page.taskJob.size')}` }}</div>
                <div>{{ `${$t('page.taskJob.dataType')}` }}</div>
              </div>
              <div class="flex flex-col gap-16px collect-info">
                <div>
                  <n-tag v-if="collectInfo.fileValidateResult" type="success">
                    {{ $t('page.taskJob.validateSuccess') }}
                  </n-tag>
                  <n-tag v-else type="error">
                    {{ $t('page.taskJob.validateFailed') }}
                  </n-tag>
                </div>
                <div>
                  <n-tag v-if="collectInfo.cameraValidateResult" type="success">
                    {{ $t('page.taskJob.validateSuccess') }}
                  </n-tag>
                  <n-tag v-else type="error">
                    {{ $t('page.taskJob.validateFailed') }}
                  </n-tag>
                </div>
                <div>{{ collectInfo.duration ? `${collectInfo.duration}s` : '-' }}</div>
                <div>{{ collectInfo.fileSize ? `${collectInfo.fileSize}MB` : '-' }}</div>
                <div>
                  <n-radio-group v-model:value="collectDataType" name="radiogroup">
                    <n-space>
                      <n-radio :key="1" :value="1" :disabled="isFinishNormal">
                        {{ $t('page.taskJob.dataTypeNormal') }}
                      </n-radio>
                      <n-radio :key="2" :value="2" :disabled="isFinishAbnormal">
                        {{ $t('page.taskJob.dataTypeAbnormal') }}
                      </n-radio>
                    </n-space>
                  </n-radio-group>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="flex-0 flex flex-items-end p-t-18px">
          <!-- 左侧：相机预览开关 -->
          <div class="w-150px">
            <div v-if="isPrepare && hasCapability(SystemCapability.Camera)" class="flex-col items-start gap-8px">
              <span class="font-size-large">{{ $t('page.taskJob.cameraPreview') }}</span>
              <n-switch
                size="large"
                :value="isCameraPreviewOn"
                :loading="cameraLoading"
                @update:value="toggleCameraPreview" />
            </div>
          </div>
          <!-- 中间：操作按钮 -->
          <div class="flex-1 flex-center gap-16px">
            <n-button
              v-if="isPrepare"
              :disabled="isFinishNormal && isFinishAbnormal"
              size="large"
              type="primary"
              class="action-btn text-base-text"
              :class="{ 'global-disabled-btn': isFinishNormal && isFinishAbnormal }"
              :loading="loading === Loading.Start"
              @click="startCollect">
              <template #icon>
                <img src="@/assets/imgs/internal_data.png" />
              </template>
              {{ $t('page.taskJob.startCollect') }}
            </n-button>
            <n-button
              v-if="isPrepare"
              :bordered="false"
              size="large"
              class="action-btn back-btn"
              @click="exitCollectPage">
              <template #icon>
                <img src="@/assets/imgs/back.png" />
              </template>
              {{ $t('page.taskJob.exitCollect') }}
            </n-button>
            <n-button
              v-if="isCollect"
              size="large"
              type="primary"
              class="action-btn text-base-text"
              :class="{ 'global-disabled-btn': !isManualFinishAllowed }"
              :disabled="!isManualFinishAllowed"
              :loading="loading === Loading.Stop"
              @click="manualFinishCollect">
              <template #icon>
                <img src="@/assets/imgs/internal_data.png" />
              </template>
              {{ $t('page.taskJob.finishCollect') }}
            </n-button>
            <n-button
              v-if="isValidate"
              size="large"
              type="primary"
              class="action-btn text-base-text"
              :loading="loading === Loading.Submit"
              :disabled="
                !(
                  collectValidateStatus === CollectValidateStatus.Succeed &&
                  collectInfo.fileValidateResult &&
                  collectInfo.cameraValidateResult
                ) ||
                (isFinishNormal && isFinishAbnormal)
              "
              :class="{
                'global-disabled-btn':
                  !(
                    collectValidateStatus === CollectValidateStatus.Succeed &&
                    collectInfo.fileValidateResult &&
                    collectInfo.cameraValidateResult
                  ) ||
                  (isFinishNormal && isFinishAbnormal),
              }"
              @click="submitCollect">
              <template #icon>
                <img src="@/assets/imgs/internal_data.png" />
              </template>
              {{ $t('page.taskJob.submitCollect') }}
            </n-button>
            <n-button
              v-if="isCollect || isValidate"
              size="large"
              :bordered="false"
              class="action-btn back-btn"
              :loading="loading === Loading.Drop"
              @click="discardCollect">
              <template #icon>
                <img src="@/assets/imgs/delete.png" />
              </template>
              {{ $t('page.taskJob.discardCollect') }}
            </n-button>
          </div>
          <!-- 右侧：占位，保证中间按钮居中 -->
          <div class="w-150px"></div>
        </div>
      </div>
      <div class="flex flex-col items-center gap-20px global-operate-btn-box">
        <!-- <n-button size="large" :bordered="false" text class="global-operate-stop-btn text-primary-color font-size-huge">
        {{ $t('page.operate.emergencyStop') }}
      </n-button> -->
        <!-- <div v-if="!isCollect" class="flex-center text-primary-color global-operate-action-btn global-disabled-btn">
        {{ $t('page.operate.robotConfig') }}
      </div>
      <div class="flex-center text-primary-color global-operate-action-btn global-disabled-btn">
        {{ $t('page.operate.oneClickReset') }}
      </div> -->
        <div
          v-if="isPrepare"
          class="flex-center text-primary-color global-operate-action-btn"
          @click="viewCollectHistory">
          {{ $t('page.taskJob.collectHistory') }}
        </div>
        <div
          v-if="job?.collectConfigStatus"
          class="flex-center text-primary-color global-operate-action-btn"
          @click="viewCollectStages">
          {{ $t('page.taskJob.varietyConfig.title') }}
        </div>
      </div>
      <n-drawer v-model:show="showHistoryDrawer" class="global-custom-drawer" :width="900" @close="closeCollectHistory">
        <n-drawer-content :title="$t('page.taskJob.collectHistory')" closable>
          <collect-history :params="collectSearchParams"></collect-history>
        </n-drawer-content>
      </n-drawer>
      <n-drawer v-model:show="showStagesDrawer" class="global-custom-drawer" :width="900">
        <n-drawer-content :title="$t('page.taskJob.varietyConfig.title')" closable>
          <div v-for="(item, key) in currentStage?.combo || []" :key="key" class="flex gap-20px">
            <div class="align-right w-100px">{{ item.label }}</div>
            <div class="flex-1">{{ item.values || '--' }}</div>
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
    <div v-if="isCountdown" class="flex-center content timecount-container">
      <div class="timecount-container-content">
        <time-counter
          type="countdown"
          :duration="task?.countdownSeconds ?? 0"
          :active="isCountdown"
          :count-down-fun="sendCountdownVoice"
          @finish="onCountDownFinished"></time-counter>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .collect-window-wrapper {
    height: 100%;
  }

  .content {
    width: calc(100% + 68px);
    height: 100%;
    padding: 0 !important;
    margin: 0 -34px;
    color: rgb(var(--base-text-color));
    word-break: break-all;

    .content-left {
      padding: 20px 17px;
    }

    .content-right {
      height: calc(100% - 40px);
      padding: 20px;
      background: #121212;
      border-top-left-radius: 20px;
      border-bottom-left-radius: 20px;

      .content-right-content {
        height: calc(100% - 110px);
      }

      .content-right-label {
        color: #aba9a9;
        text-align: right;
      }

      .collect-info {
        line-height: 28px;
        text-align: left;
      }

      .content-progress-box {
        height: 8px;
        margin: 0 10px;
        background: #636872;

        .content-progress-content {
          position: relative;
          height: 100%;
          background: rgb(var(--success-color));

          &::before {
            position: absolute;
            top: -1px;
            right: -5px;
            display: block;
            width: 10px;
            height: 10px;
            content: '';
            background: url('@/assets/imgs/progress.png') no-repeat center;
          }
        }
      }

      .action-btn {
        width: 200px;
        height: 60px;
        font-size: var(--font-size-huge);

        &.n-button--disabled {
          color: rgb(var(--text-base-text));
        }

        &:hover {
          opacity: 0.8;
        }
      }

      .back-btn {
        background: #525252;

        &:hover {
          background: #525252;
        }
      }
    }
  }

  :deep(.n-divider) {
    height: auto;

    .n-divider__line {
      background-color: rgb(255 255 255 / 30%);
    }
  }

  .timecount-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    background-color: rgb(0 0 0 / 70%);

    .timecount-container-content {
      width: 50%;
      background: #2c2c2c;
      border-radius: 10px;
    }
  }

  .title-tag {
    width: 4px;
    height: 17px;
    background-color: rgb(var(--primary-color));
    border-radius: 2px;
  }
</style>
