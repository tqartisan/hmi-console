<script setup lang="tsx">
  import { onMounted, ref, watch } from 'vue'
  import { renderCommonDesc } from '@/utils/common'
  import { logger } from '@/utils/logger'

  defineOptions({
    name: 'ActionStep',
  })

  const props = defineProps<Props>()

  interface Props {
    data?: App.TaskCenter.ActionStep[]
    variables?: App.Job.JobVariable[]
    isTemplate: boolean
    start?: boolean
  }

  interface StepData {
    duration: number
    action: string
    startTime: number
    type: 'success' | 'info'
  }

  const steps = ref<StepData[]>([])
  const currentTime = ref(0)
  const intervalId = ref<NodeJS.Timeout | null>(null)

  function startMove() {
    if (steps.value.length > 0) {
      steps.value[0].type = 'success'
      intervalId.value = setInterval(() => {
        currentTime.value++
        steps.value = steps.value.map(step => ({
          ...step,
          type: step.startTime <= currentTime.value ? 'success' : 'info',
        }))
        if (currentTime.value >= steps.value[steps.value.length - 1].startTime) {
          if (intervalId.value) {
            clearInterval(intervalId.value)
          }
        }
      }, 1000)
    } else {
      if (intervalId.value) {
        clearInterval(intervalId.value)
      }
      steps.value = steps.value.map(step => ({
        ...step,
        type: 'info',
      }))
    }
  }

  watch(
    () => props.start,
    val => {
      if (val) {
        startMove()
      }
    }
  )

  onMounted(() => {
    logger.debug('ActionStep mounted', props.data, props.variables)
    steps.value = [...(props.data ?? [])]
      ?.sort((a, b) => (a.stepOrder ?? 0) - (b.stepOrder ?? 0))
      .map(step => ({
        duration: step.duration,
        action: renderCommonDesc({
          desc: step.actionText,
          taskVariable: props.variables,
          isRenderTag: true,
          isTemplate: props.isTemplate,
        }),
      }))
      .reduce((acc, step, index, arr) => {
        const startTime = acc.length > 0 ? acc[acc.length - 1].startTime + acc[acc.length - 1].duration : 0
        acc.push({
          ...step,
          startTime,
          type: 'info',
        })
        if (index === arr.length - 1) {
          acc.push({
            startTime: acc[acc.length - 1].startTime + acc[acc.length - 1].duration,
            action: '',
            duration: 0,
            type: 'info',
          })
        }
        return acc
      }, [] as StepData[])
    logger.debug('ActionStep calculated', steps.value)
    if (props.start) {
      startMove()
    }
  })
</script>

<template>
  <n-timeline>
    <n-timeline-item
      v-for="step of steps"
      :key="step.startTime"
      :type="step.type"
      :title="`${step.startTime}s`"
      line-type="dashed"
      size="large">
      <template v-if="Array.isArray(step.action)">
        <template v-for="(item, index) of step.action" :key="index">
          <component :is="item" v-if="typeof item === 'object' && item !== null" />
          <span v-else>{{ item }}</span>
        </template>
      </template>
      <template v-else>
        {{ step.action }}
      </template>
    </n-timeline-item>
  </n-timeline>
</template>
