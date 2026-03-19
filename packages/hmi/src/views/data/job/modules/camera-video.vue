<script setup lang="tsx">
  import type { CameraImageData } from '@/hooks/business/use-camera-websocket'
  import { computed, nextTick, ref, watch } from 'vue'
  import draw from '@/components/custom/draw.vue'
  import { CameraOperation } from '@/enum'
  import { $t } from '@/locales'

  defineOptions({
    name: 'CameraVideo',
  })

  const props = defineProps<Props>()

  interface Props {
    isPlaying: boolean
    cameraName: string
    cameraId: string
    isHead: boolean
    isDraw?: boolean
    startStopDraw?: (action: string, callback?: () => void) => void
    drawStatus: {
      currentPoints: App.Store.Shape[]
      isInit: boolean
      isTarget: boolean
      isDisabled: boolean
    }
    // WebSocket 传入的图片数据
    imageData?: CameraImageData
  }

  const element = ref<HTMLElement | null>(null)
  const isFull = ref(false)
  const isDrawing = ref(false)
  const drawRef = ref<HTMLCanvasElement | null>(null)

  const imgDetails = ref<{ width?: number; height?: number }>({})
  let prevoiusFullscreenElement: Element | null = null

  // 计算当前显示的图片 src
  const videoImgSrc = computed(() => {
    if (props.imageData?.data) {
      return `data:image/jpeg;base64,${props.imageData.data}`
    }
    return ''
  })

  // 监听 imageData 变化，更新图片尺寸
  watch(
    () => props.imageData,
    newData => {
      if (newData) {
        imgDetails.value = {
          width: newData.width,
          height: newData.height,
        }
      }
    },
    { immediate: true }
  )

  async function drawFun(bool: boolean) {
    isDrawing.value = bool
    if (props.startStopDraw) {
      if (isDrawing.value) {
        await props.startStopDraw(CameraOperation.Start)
      } else {
        await props.startStopDraw(CameraOperation.Stop)
      }
    }
    if (isDrawing.value) {
      nextTick(() => {
        drawRef.value?.updateCanvasSize()
      })
    }
  }

  function toggleFullContent() {
    if (!element.value) {
      console.error('Element not found')
      return
    }

    if (isFull.value) {
      isFull.value = false
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => {
          console.error(`Error exiting fullscreen: ${err.message}`)
        })
      }
      if (prevoiusFullscreenElement) {
        prevoiusFullscreenElement.requestFullscreen().catch(err => {
          console.error(`Error entering fullscreen: ${err.message}`)
        })
        prevoiusFullscreenElement = null
      }
    } else {
      if (document.fullscreenElement) {
        prevoiusFullscreenElement = document.fullscreenElement
      }
      element.value.requestFullscreen().catch(err => {
        console.error(`Error entering fullscreen: ${err.message}`)
      })
      isFull.value = true
    }
  }

  defineExpose({
    drawFun,
    imgDetails,
  })
</script>

<template>
  <div ref="element" class="camera-video">
    <div v-show="isDrawing || (isPlaying && isDraw)" class="camera-video-draw-box">
      <draw
        ref="drawRef"
        :is-disabled="drawStatus.isDisabled || isPlaying"
        :is-init="drawStatus?.isInit"
        :is-target="drawStatus?.isTarget"
        :current-points="drawStatus?.currentPoints"
        :camera-id="cameraId"
        :img-details="imgDetails"></draw>
    </div>
    <div class="camera-video-tag">{{ cameraName }}</div>
    <div class="camera-video-btn flex-center">
      <div
        v-if="isDraw && (!drawStatus.isInit || !drawStatus.isTarget) && !isPlaying"
        class="global-action-btn p-5px pl-10px pr-10px"
        @click="() => drawFun(!isDrawing)">
        {{ isDrawing ? $t('page.taskJob.close') : '' }}{{ $t('page.taskJob.drawing') }}
      </div>
      <full-screen :full="isFull" @click="toggleFullContent" />
    </div>
    <div v-if="!isPlaying && !isDrawing" class="flex-center flex-col camera-video-no-image">
      <img src="@/assets/imgs/no_data.png" />
      {{ $t('page.taskJob.noImage') }}
    </div>
    <img v-else :src="videoImgSrc" />
  </div>
</template>

<style lang="css" scoped>
  .camera-video {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-width: 300px;
    max-width: 100%;
    height: 100%;
    max-height: 100%;
    background-color: #2f3131;
    border-radius: 4px;
  }

  .camera-video-draw-box {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .camera-video-tag {
    position: absolute;
    top: 8px;
    left: 12px;
    padding: 6px 12px;
    user-select: none;
    background-color: black;
    border-radius: var(--border-base-radius);
  }

  .camera-video-btn {
    position: absolute;
    top: 0;
    right: 0;
    user-select: none;
  }

  .camera-video-no-image {
    width: 100%;
    height: 100%;
    user-select: none;
  }
</style>
