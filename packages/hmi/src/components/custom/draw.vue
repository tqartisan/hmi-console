<script setup lang="ts">
  import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
  import { VarietyConfigType } from '@/enum'
  import { $t } from '@/locales'
  import { useShapesStore } from '@/store/modules/shapes'
  import { throttle } from '@/utils/common'

  const props = defineProps<{
    cameraId: string
    // 是否可选初始点位
    isInit?: boolean
    // 是否可选目标点位
    isTarget?: boolean
    // 禁止绘制
    isDisabled?: boolean
    currentPoints?: App.Store.Shape[]
    imgDetails?: {
      width: number
      height: number
    }
  }>()

  // 工具类型
  enum Tool {
    Circle = 'circle',
    Rectangle = 'rectangle',
    Eraser = 'eraser',
  }
  // 绘制类型
  enum DrawType {
    // 当前点位
    Current = 'current',
    All = 'all',
  }

  let startX = 0
  let startY = 0
  const ToolsOptions = [
    {
      label: $t('common.circle'),
      value: Tool.Circle,
      icon: 'fa-circle',
    },
    {
      label: $t('common.rectangle'),
      value: Tool.Rectangle,
      icon: 'fa-square',
    },
    // {
    //   label: $t('common.eraser'),
    //   value: Tool.Eraser,
    //   icon: 'fa-eraser',
    // },
  ]
  const shapesStore = useShapesStore()
  const showModal = ref(false)
  const container = ref<HTMLElement | null>(null)
  // 引用Canvas元素
  const canvas = ref<HTMLCanvasElement | null>(null)
  const ctx = ref<CanvasRenderingContext2D | null>(null)
  const drawType = ref(DrawType.All)
  let resizeObserver = null
  const currentOperate = ref({
    status: false,
    type: Tool.Circle,
    color: '#3498db',
    eraserSize: 20,
    locationType: VarietyConfigType.InitPosition,
  })
  const labelDetails = reactive<{
    show: boolean
    text: string | number
    position?: {
      x: number
      y: number
    }
  }>({
    show: false,
    text: '1',
    position: {
      x: 100,
      y: 106,
    },
  })
  // 预设颜色
  const _presetColors = ref(['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#d35400', '#34495e'])
  // 画布尺寸
  const canvasWidth = ref(0)
  const canvasHeight = ref(0)
  const JobConfigOptions = computed(() => {
    return [
      {
        label: $t('page.taskJob.varietyConfig.initPosition'),
        value: VarietyConfigType.InitPosition,
        color: '#3498db',
        selectedColor: '#3498db',
        disabled: props.isInit,
      },
      {
        label: $t('page.taskJob.varietyConfig.targetPosition'),
        value: VarietyConfigType.TargetPosition,
        color: '#f39c12',
        selectedColor: '#f39c12',
        disabled: props.isTarget,
      },
    ]
  })

  const radioChange = (value: string | number | boolean) => {
    currentOperate.value.color = JobConfigOptions.value.find(item => item.value === value)?.color as string
    currentOperate.value.locationType = value as VarietyConfigType
  }
  // 更新画布尺寸
  const updateCanvasSize = () => {
    if (canvas.value) {
      ctx.value = canvas.value.getContext('2d')
      if (!ctx.value) return
      ctx.value.lineWidth = 1
      if (container.value) {
        canvasWidth.value = container.value.clientWidth
        canvasHeight.value = container.value.clientHeight
        redrawShapes()
      }
    }
  }
  const _throttledResizeHandler = throttle(updateCanvasSize, 500)

  function initResizeObserver() {
    // 如果观察器已存在，先断开
    if (resizeObserver) {
      resizeObserver.disconnect()
    }

    // 创建新的ResizeObserver
    resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        canvasWidth.value = Math.round(width)
        canvasHeight.value = Math.round(height)
        nextTick(() => {
          redrawShapes()
        })
      }
    })

    // 开始观察目标元素
    if (container.value) {
      resizeObserver.observe(container.value)
    }
  }
  function checkIsDraw() {
    return !ctx.value || !canvasWidth.value || !canvasHeight.value
  }
  // 开始绘图
  function startDrawing(e: MouseEvent) {
    currentOperate.value.status = true
    startX = e.offsetX
    startY = e.offsetY
  }

  // 绘图过程
  function draw(e: MouseEvent) {
    if (props.isDisabled) {
      return
    }
    if (!currentOperate.value.status || checkIsDraw()) return
    const currentX = e.offsetX
    const currentY = e.offsetY

    if (currentOperate.value.type === Tool.Eraser) {
      drawGraphic({
        x1: currentX,
        y1: currentY,
        eraserSize: currentOperate.value.eraserSize,
        color: currentOperate.value.color,
        x2: startX,
        y2: startY,
        type: currentOperate.value.type,
      })
      saveShape(currentX, currentY, startX, startY)
    } else {
      // 绘制所有已保存的图形
      redrawShapes()
      drawGraphic({
        x1: startX,
        y1: startY,
        x2: currentX,
        y2: currentY,
        color: currentOperate.value.color,
        type: currentOperate.value.type,
      })
    }
  }
  // 绘制图形
  function drawGraphic(shape: App.Store.Shape) {
    if (!ctx.value) return
    if (shape.type === Tool.Eraser) {
      // 橡皮擦功能
      ctx.value.globalCompositeOperation = 'destination-out'
      ctx.value.beginPath()
      ctx.value.arc(shape.x1, shape.y1, shape?.eraserSize || currentOperate.value.eraserSize, 0, Math.PI * 2)
      ctx.value.fill()
      ctx.value.globalCompositeOperation = 'source-over'
    } else {
      ctx.value.strokeStyle = shape.color
      ctx.value.fillStyle = `${shape.color}80`
      if (shape.type === Tool.Circle) {
        const radius = Math.sqrt((shape.x2 - shape.x1) ** 2 + (shape.y2 - shape.y1) ** 2)
        ctx.value.beginPath()
        ctx.value.arc(shape.x1, shape.y1, radius, 0, Math.PI * 2)
        ctx.value.stroke()
        ctx.value.fill()
        // 在圆心位置绘制编号
        // drawCounter(shape.x1, shape.y1, shape.number || (shapesStore.shapesInfo[props.cameraId]?.length || 0) + 1)
      } else {
        ctx.value.beginPath()
        ctx.value.rect(shape.x1, shape.y1, shape.x2 - shape.x1, shape.y2 - shape.y1)
        ctx.value.stroke()
        ctx.value.fill()
        // 在矩形中心位置绘制编号
        const _centerX = shape.x1 + (shape.x2 - shape.x1) / 2
        const _centerY = shape.y1 + (shape.y2 - shape.y1) / 2
        // drawCounter(centerX, centerY, shape.number || (shapesStore.shapesInfo[props.cameraId]?.length || 0) + 1)
      }
    }
  }
  // 停止绘图
  function stopDrawing(e: MouseEvent) {
    if (props.isDisabled) {
      return
    }
    if (!currentOperate.value.status) return
    const number = (shapesStore.shapesInfo[props.cameraId]?.length || 0) + 1
    currentOperate.value.status = false

    if (currentOperate.value.type !== Tool.Eraser) {
      const currentX = e.offsetX
      const currentY = e.offsetY

      // 保存当前图形
      saveShape(startX, startY, currentX, currentY, number)
    }
  }

  // 保存图形
  function saveShape(x1: number, y1: number, x2: number, y2: number, number?: number) {
    shapesStore.addShape(props.cameraId, {
      type: currentOperate.value.type,
      color: currentOperate.value.color,
      x1,
      y1,
      x2,
      y2,
      eraserSize: currentOperate.value.eraserSize,
      locationType: currentOperate.value.locationType,
      number,
    })
  }
  //  绘制编号
  function _drawCounter(x: number, y: number, text: any) {
    if (!ctx.value) return
    ctx.value.save()
    ctx.value.font = 'bold 24px Arial'
    ctx.value.textAlign = 'center'
    ctx.value.textBaseline = 'middle'

    // 添加文字阴影增强可读性
    ctx.value.shadowColor = 'rgba(0, 0, 0, 0.7)'
    ctx.value.shadowBlur = 3
    ctx.value.shadowOffsetX = 2
    ctx.value.shadowOffsetY = 2

    // 绘制文字
    ctx.value.fillStyle = 'white'
    ctx.value.fillText(text, x, y)

    ctx.value.restore()
  }

  // 重绘所有图形
  function redrawShapes(data?: App.Store.Shape[]) {
    if (checkIsDraw()) return
    const shapes =
      data || drawType.value === DrawType.All ? shapesStore.shapesInfo[props.cameraId] : props.currentPoints
    // 清除画布
    ctx.value?.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
    shapes?.forEach((shape: App.Store.Shape) => {
      // if (shape.x1 < 0 || shape.y1 < 0 || shape.x2 > canvasWidth.value || shape.y2 > canvasHeight.value) {
      //   console.warn('Shape out of bounds', shape)
      //   return
      // }
      let color = shape.color

      if (props.currentPoints?.length) {
        const temp = props.currentPoints.find(
          point => point.number === shape.number && point.locationType === shape.locationType
        )

        if (temp) {
          color = JobConfigOptions.value.find(item => item.value === shape.locationType)?.selectedColor || shape.color
        }
      }
      drawGraphic({ ...shape, color })
    })
  }

  // 清除画布
  function clearCanvas() {
    if (!ctx.value) return

    ctx.value.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
    ctx.value.strokeStyle = '#000000'
    ctx.value.fillStyle = '#000000'

    shapesStore.clearShape(props.cameraId)
  }

  function mouseEvent(e: MouseEvent) {
    handleHover(e)
    draw(e)
  }
  function drawTypeChange() {
    const bool = drawType.value === DrawType.All
    drawType.value = bool ? DrawType.Current : DrawType.All
    redrawShapes()
  }
  // 检查点是否在图形内
  function isPointInShape(shape: App.Store.Shape, x: number, y: number) {
    if (shape.type === Tool.Circle) {
      // 计算圆心到点的距离
      const dx = x - shape.x1
      const dy = y - shape.y1
      const distance = Math.sqrt(dx * dx + dy * dy)

      // 计算半径
      const radius = Math.sqrt((shape.x2 - shape.x1) ** 2 + (shape.y2 - shape.y1) ** 2)

      return distance <= radius
    } else if (shape.type === Tool.Rectangle) {
      // 矩形
      const minX = Math.min(shape.x1, shape.x2)
      const maxX = Math.max(shape.x1, shape.x2)
      const minY = Math.min(shape.y1, shape.y2)
      const maxY = Math.max(shape.y1, shape.y2)

      return x >= minX && x <= maxX && y >= minY && y <= maxY
    }
    return false
  }
  // 处理鼠标悬停
  function handleHover(e: MouseEvent) {
    const mouseX = e.offsetX
    const mouseY = e.offsetY
    const shapes: App.Store.Shape[] =
      drawType.value === DrawType.All ? shapesStore.shapesInfo[props.cameraId] : props.currentPoints

    // 检查是否悬停在某个图形上
    let hoveredShape: App.Store.Shape | null = null
    for (let i = shapes.length - 1; i >= 0; i--) {
      const shape = shapes[i]
      if (isPointInShape(shape, mouseX, mouseY)) {
        hoveredShape = shape
        break
      }
    }
    if (hoveredShape) {
      labelDetails.show = true
      labelDetails.text = hoveredShape?.number
      labelDetails.position = {
        x: hoveredShape?.x1,
        y: hoveredShape?.y1,
      }
    } else {
      labelDetails.show = false
    }
  }
  // 初始化Canvas
  onMounted(() => {
    const canvasEl = canvas.value
    if (!props.isInit) {
      radioChange(JobConfigOptions.value[0].value)
    } else if (!props.isTarget) {
      radioChange(JobConfigOptions.value[1].value)
    }
    if (canvasEl) {
      ctx.value = canvasEl.getContext('2d')
      if (!ctx.value) return
      ctx.value.lineWidth = 1
      // clearCanvas()

      // 更新画布尺寸
      // nextTick(() => {
      // throttledResizeHandler()
      // })
      initResizeObserver()
    }

    // 监听窗口变化
    // window.addEventListener('resize', throttledResizeHandler)
  })
  onUnmounted(() => {
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    // window.removeEventListener('resize', throttledResizeHandler)
  })
  defineExpose({
    updateCanvasSize,
  })
</script>

<template>
  <div class="draw-box">
    <!-- 主页面内容 -->
    <div
      ref="container"
      class="draw-container-box"
      :style="{
        width: `${imgDetails?.width}px`,
        height: `${imgDetails?.height}px`,
      }">
      <canvas
        ref="canvas"
        :width="canvasWidth"
        :height="canvasHeight"
        @mousedown="startDrawing"
        @mousemove="mouseEvent"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"></canvas>
      <div
        v-if="labelDetails.show"
        class="hover-label"
        :style="{ left: `${labelDetails.position.x}px`, top: `${labelDetails.position.y}px` }">
        {{ labelDetails.text }}
      </div>
    </div>
    <div class="draw-tools-box flex">
      <div v-if="!isDisabled" class="global-action-btn p-5px pl-10px pr-10px" @click="showModal = true">
        {{ $t('page.taskJob.drawing') }}{{ $t('common.config') }}
      </div>
      <div v-if="currentPoints?.length" class="global-action-btn ml-10px p-5px pl-10px pr-10px" @click="drawTypeChange">
        {{
          drawType === DrawType.All
            ? $t('page.taskJob.varietyConfig.currentLocation')
            : $t('page.taskJob.varietyConfig.allLocation')
        }}
      </div>
    </div>
    <n-modal v-model:show="showModal" preset="dialog" :title="$t('common.config')">
      <div class="draw-tools-modal">
        <div class="tool-panel">
          <div class="tool-section">
            <h3 class="tool-title">{{ $t('common.tool') }}</h3>
            <div class="tool-options">
              <div
                v-for="item in ToolsOptions"
                :key="item.value"
                class="tool-btn"
                :class="{ active: currentOperate.type === item.value }"
                @click="currentOperate.type = item.value">
                <svg-icon :icon="item.icon"></svg-icon>
                <span>{{ item.label }}</span>
              </div>
            </div>
          </div>
          <div class="tool-section">
            <h3 class="tool-title">{{ $t('page.taskJob.varietyConfig.locationType') }}</h3>
            <n-radio-group v-model:value="currentOperate.locationType" name="radiogroup" @update:value="radioChange">
              <n-space>
                <n-radio
                  v-for="song in JobConfigOptions"
                  :key="song.value"
                  :disabled="song.disabled"
                  :value="song.value">
                  {{ song.label }}
                </n-radio>
              </n-space>
            </n-radio-group>
          </div>
          <div v-if="currentOperate.type !== Tool.Eraser" class="tool-section">
            <h3 class="tool-title">{{ $t('common.color') }}</h3>
            <!-- <div class="color-picker">
              <div
                v-for="(color, index) in presetColors"
                :key="index"
                class="color-option"
                :class="{ active: currentOperate.color === color }"
                :style="{ backgroundColor: color }"
                @click="currentOperate.color = color"></div>
            </div> -->
            <div class="custom-color">
              <input v-model="currentOperate.color" disabled type="color" />
            </div>
          </div>

          <div v-else class="tool-section">
            <h3 class="tool-title">{{ $t('common.eraser') }}{{ $t('common.config') }}</h3>
            <div class="eraser-size">
              <span>{{ $t('common.eraser') }}{{ $t('common.size') }}: {{ currentOperate.eraserSize }}px</span>
              <input v-model="currentOperate.eraserSize" type="range" min="5" max="50" />
            </div>
          </div>

          <div class="tool-section">
            <n-button class="action-btn" size="large" :bordered="false" @click="clearCanvas">
              <template #icon>
                <img src="@/assets/imgs/delete.png" />
              </template>
              {{ $t('common.clearCanvas') }}
            </n-button>
          </div>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<style scoped lang="scss">
  .draw-box {
    position: relative;
    width: 100%;
    height: 100%;

    .draw-tools-box {
      position: absolute;
      top: 10px;
      left: 100px;
    }

    .draw-container-box {
      position: absolute;
      top: 50%;
      left: 50%;

      // width: 100%;
      // height: 100%;
      transform: translate(-50%, -50%);

      .hover-label {
        position: absolute;
        z-index: 100;
        font-weight: bold;
        color: white;
        pointer-events: none;
        transform: translate(-50%, -50%);
      }
    }
  }

  .draw-tools-modal {
    .tool-panel {
      width: 100%;
      padding: 20px;
      padding-top: 0;
      overflow-y: auto;
      font-size: var(--font-size-medium);
      color: var(--text-shallow-color);

      .tool-section {
        margin-bottom: 15px;

        .tool-options {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;

          .tool-btn {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 8px 12px;
            font-weight: 500;
            cursor: pointer;
            background: white;
            border: 2px solid #e0e0e0;
            border-radius: 10px;
            transition: all 0.3s ease;

            &.active {
              color: rgb(var(--primary-color));
              border-color: rgb(var(--primary-color));
            }
          }

          .tool-btn i {
            margin-bottom: 8px;
            font-size: 24px;
          }
        }
      }

      .tool-title {
        padding-bottom: 8px;
        margin-bottom: 12px;
        font-size: 1.2rem;
        font-weight: 600;
        border-bottom: 2px solid var(--border-base-color);
      }

      .color-picker {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        .color-option {
          width: 40px;
          height: 40px;
          cursor: pointer;
          border: 2px solid #eee;
          border-radius: 50%;
          transition: transform 0.2s ease;

          &.active {
            box-shadow:
              0 0 0 3px white,
              0 0 0 5px rgb(var(--primary-color));
            transform: scale(1.15);
          }
        }
      }

      .custom-color {
        width: 100%;
        margin-top: 15px;

        input {
          width: 100%;
          height: 40px;
          cursor: pointer;
          border: none;
          border-radius: var(--border-base-radius);
        }
      }

      .eraser-size {
        margin-top: 10px;

        input {
          width: 100%;
        }
      }

      .action-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 14px;
        margin-top: 10px;
        font-size: 1.1rem;
        font-weight: 600;
        color: rgb(var(--base-text-color));
        cursor: pointer;
        background: rgb(var(--primary-color));
        border: none;
        border-radius: var(--border-base-radius);
        transition: all 0.3s ease;
      }
    }
  }

  canvas {
    display: block;
    cursor: crosshair;
  }
</style>
