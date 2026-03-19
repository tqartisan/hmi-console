import { onUnmounted, ref, watch } from 'vue'

interface Size {
  width: number
  height: number
}

export function useResizeObserver(target: HTMLElement | HTMLElement[] | null) {
  const size = ref<Size | Size[] | null>(null)

  // 处理单个元素
  const observeSingle = (element: HTMLElement) => {
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        size.value = { width, height }
      }
    })

    observer.observe(element)
    return observer
  }

  // 处理多个元素
  const observeMultiple = (elements: HTMLElement[]) => {
    const observer = new ResizeObserver(entries => {
      const newSizes: Size[] = []

      for (const entry of entries) {
        const { width, height } = entry.contentRect
        newSizes.push({ width, height })
      }

      size.value = newSizes
    })

    elements.forEach(el => observer.observe(el))
    return observer
  }

  let observer: ResizeObserver | null = null

  const initObserver = () => {
    // 清理之前的观察者
    if (observer) {
      observer.disconnect()
      observer = null
    }

    if (!target) return

    if (Array.isArray(target)) {
      observer = observeMultiple(target)
    } else {
      observer = observeSingle(target)
    }
  }

  // 初始化观察
  initObserver()

  // 当目标变化时重新初始化
  if (typeof target !== 'string') {
    watch(() => target, initObserver, { deep: true })
  }

  // 组件卸载时清理
  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
    }
  })

  return { size, initObserver }
}
