<script setup lang="ts">
  import { onMounted, onUnmounted, ref, watch } from 'vue'

  // 定义 props
  const props = withDefaults(
    defineProps<{
      progress?: number // 当前进度 (0~100)
      radius?: number // 圆环半径
      lineWidth?: number // 进度条宽度
      colors?: string[] // 渐变色数组
    }>(),
    {
      progress: 0,
      radius: 132,
      lineWidth: 7,
      colors: () => ['#234CBE', '#2CB5E5'],
    }
  )

  const duration = 500
  // 刻度图
  const tickImage = new Image()
  tickImage.src = '/src/assets/imgs/time.png' // 替换为你自己的路径
  let animationFrameId: number | null = null
  let startTimestamp: number | null = null
  // 默认值
  const progress = ref(props.progress)
  const radius = ref(props.radius)
  const lineWidth = ref(props.lineWidth)
  const colors = ref<string[]>(props.colors)

  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const currentProgress = ref(0)
  const previousProgress = ref(0)
  const cachedCenter = ref({ x: 0, y: 0 })
  function smoothColors(colors: string[], steps = 100): string[] {
    const result: string[] = []
    for (let i = 0; i < colors.length - 1; i++) {
      const start = hexToRgb(colors[i])
      const end = hexToRgb(colors[i + 1])
      for (let j = 0; j < steps; j++) {
        const factor = j / steps
        const r = Math.round(start.r + factor * (end.r - start.r))
        const g = Math.round(start.g + factor * (end.g - start.g))
        const b = Math.round(start.b + factor * (end.b - start.b))
        result.push(rgbToHex(r, g, b))
      }
    }
    return result
  }

  // 辅助函数
  function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const bigint = Number.parseInt(hex.slice(1), 16)
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255,
    }
  }

  function rgbToHex(r: number, g: number, b: number): string {
    return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`
  }
  function draw() {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const centerX = cachedCenter.value.x / 2
    const centerY = cachedCenter.value.y / 2

    ctx.clearRect(0, 0, cachedCenter.value.x, cachedCenter.value.y)

    // 背景圆环
    // ctx.beginPath()
    // ctx.arc(centerX, centerY, radius.value, 0, Math.PI * 2)
    // ctx.strokeStyle = '#e6e6e6'
    // ctx.lineWidth = lineWidth.value
    // ctx.stroke()

    // 渐变色进度条
    const smoothedColors = smoothColors(colors.value, 2)

    const gradient = ctx.createConicGradient(0, centerX, centerY)
    smoothedColors.forEach((color, index) => {
      gradient.addColorStop(index / (smoothedColors.length - 1), color)
    })

    ctx.beginPath()
    const endAngle = (currentProgress.value / 100) * Math.PI * 2 - Math.PI / 2
    ctx.arc(centerX, centerY, radius.value, -Math.PI / 2, endAngle)
    ctx.strokeStyle = gradient
    ctx.lineWidth = lineWidth.value
    ctx.lineCap = 'round'
    ctx.stroke()
    // 绘制刻度图
    if (tickImage.complete) {
      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(endAngle)

      const imgSize = 12
      const imgHeight = 37
      ctx.translate(radius.value - imgSize, -imgHeight / 2)
      ctx.translate(imgSize / 2, imgHeight / 2) // 移动到图像中心
      ctx.rotate((102 * Math.PI) / 180) // 再旋转 135 度
      ctx.translate(-imgSize / 2, -imgHeight / 2) // 恢复图像绘制位置

      // 可选：再次绘制图像（或叠加动画效果）
      ctx.drawImage(tickImage, 0, 0, imgSize, imgHeight)
      ctx.restore()
    }
  }
  function easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
  }
  function animate(timestamp: number) {
    if (!startTimestamp) startTimestamp = timestamp
    const elapsed = timestamp - startTimestamp
    const progressRatio = Math.min(elapsed / duration, 1)

    // 使用缓动函数使动画更自然
    const easedProgress = easeInOutCubic(progressRatio)

    // 更新动画进度
    currentProgress.value = previousProgress.value + (props.progress - previousProgress.value) * easedProgress

    draw()

    if (progressRatio < 1) {
      animationFrameId = requestAnimationFrame(animate)
    } else {
      // 动画结束
      currentProgress.value = props.progress
      previousProgress.value = props.progress
      clearAnimation()
    }
  }
  function clearAnimation() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
    }
    animationFrameId = null
    startTimestamp = null
  }
  onMounted(() => {
    const canvas = canvasRef.value
    if (canvas) {
      cachedCenter.value = {
        x: canvas.width,
        y: canvas.height,
      }
    }
  })

  // 监听其他 props 变化时重新初始化并绘制
  watch(
    () => [props.progress, props.radius, props.lineWidth, props.colors],
    () => {
      progress.value = props.progress
      radius.value = props.radius
      lineWidth.value = props.lineWidth
      colors.value = props.colors
      clearAnimation()
      animationFrameId = requestAnimationFrame(animate)
    },
    { deep: true }
  )

  onUnmounted(() => {
    clearAnimation()
  })
</script>

<template>
  <canvas ref="canvasRef" width="294px" height="294x"></canvas>
</template>

<style scoped>
  canvas {
    display: block;

    /* width: 100%;
    height: 100%; */
    margin: auto;
  }
</style>
