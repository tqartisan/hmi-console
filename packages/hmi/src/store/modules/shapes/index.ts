import { defineStore } from 'pinia'
import { ref } from 'vue'
import { SetupStoreId } from '@/enum'

export const useShapesStore = defineStore(SetupStoreId.Shapes, () => {
  const shapesInfo = ref<{
    [key: string]: App.Store.Shape[]
  }>({})

  const initShapes = (key: string, shapes: App.Store.Shape[]) => {
    shapesInfo.value[key] = shapes
  }

  const addShape = (key: string, shape: App.Store.Shape) => {
    if (!shapesInfo.value[key]) {
      shapesInfo.value[key] = [shape]
      return
    }

    shapesInfo.value[key].push(shape)
  }

  const clearShape = (key: string) => {
    if (!shapesInfo.value[key]) return
    shapesInfo.value[key].splice(0, shapesInfo.value[key].length)
  }
  const resetShapes = () => {
    shapesInfo.value = {}
  }

  return {
    shapesInfo,
    addShape,
    clearShape,
    initShapes,
    resetShapes,
  }
})
