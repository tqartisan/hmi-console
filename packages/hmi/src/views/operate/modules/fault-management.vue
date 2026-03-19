<script setup lang="tsx">
  import { computed, onMounted, ref } from 'vue'
  import { faultLevelRecord } from '@/constants/business'
  import { FaultLevel } from '@/enum'
  import { $t } from '@/locales'
  import { fetchGetFaultList } from '@/service/api/robot'

  defineOptions({
    name: 'FaultManagement',
  })

  const props = defineProps<{
    disabled?: boolean
  }>()

  const faultList = ref<Api.Robot.FaultInfo[]>([])
  const loading = ref(false)

  const sortedFaultList = computed(() => {
    return [...faultList.value].sort((a, b) => {
      // 按时间倒序
      return new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    })
  })

  const loadFaultList = async () => {
    if (props.disabled) return

    loading.value = true
    try {
      const { data, error } = await fetchGetFaultList()
      if (!error && data) {
        faultList.value = data.faultInfo || []
      }
    } catch (err) {
      console.error('获取故障列表失败:', err)
      // 可以添加错误提示
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    loadFaultList()
  })

  defineExpose({
    refresh: loadFaultList,
  })
</script>

<template>
  <div class="fault-management-component">
    <div class="panel-header">
      <div class="panel-title">{{ $t('page.operate.faultManagement') }}</div>
      <n-tooltip v-if="!disabled" trigger="hover" placement="top">
        <template #trigger>
          <div class="refresh-btn" :class="{ spinning: loading }" @click="loadFaultList">
            <icon-material-symbols-refresh />
          </div>
        </template>
        刷新
      </n-tooltip>
    </div>

    <div v-if="disabled" class="fault-card-item no-capability-text">设备不支持</div>

    <div v-else-if="loading" class="loading-container">
      <n-spin size="small" />
      <span class="loading-text">加载中...</span>
    </div>

    <div v-else-if="sortedFaultList.length" class="fault-card-box">
      <div v-for="(fault, key) in sortedFaultList" :key="key" class="fault-card-item">
        <!-- 顶部：等级标签 + 时间 -->
        <div class="fault-meta">
          <div :class="`fault-level-tag level-${fault.faultLevel}`">
            <icon-bxs-error v-if="fault.faultLevel === FaultLevel.Serious" />
            <icon-material-symbols-error-rounded v-else-if="fault.faultLevel === FaultLevel.General" />
            <icon-material-symbols-error-rounded v-else-if="fault.faultLevel === FaultLevel.Tip" />
            <span>
              {{ faultLevelRecord[fault.faultLevel] ? $t(faultLevelRecord[fault.faultLevel]) : fault.faultLevel }}
            </span>
          </div>
          <div class="fault-time">
            <icon-weui-time-filled />
            <span>{{ fault.startTime }}</span>
          </div>
        </div>

        <!-- 标题 + 代码 -->
        <div class="fault-title-row">
          <h3 class="fault-title" :title="fault.faultTitle">{{ fault.faultTitle }}</h3>
          <div class="fault-codes">
            <span class="fault-type-code">{{ fault.faultTypeName }}</span>
            <span :class="`fault-code level-${fault.faultLevel}`">{{ fault.faultCode }}</span>
          </div>
        </div>

        <!-- 描述 -->
        <div class="fault-description">{{ fault.faultDescription }}</div>

        <!-- 处理建议 -->
        <div class="fault-suggestion">
          <div class="suggestion-label">
            <icon-material-symbols-lightbulb />
            <span>{{ $t('page.operate.suggest') }}</span>
          </div>
          <div class="suggestion-content">{{ fault.faultHandle }}</div>
        </div>
      </div>
    </div>

    <n-empty v-else description="暂无故障信息" />
  </div>
</template>

<style lang="scss" scoped>
  .fault-management-component {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    .panel-title {
      margin-bottom: 0;
    }
  }

  .refresh-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    font-size: 20px;
    color: var(--primary-color);
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;

    &:hover {
      background: rgb(255 255 255 / 8%);
    }

    &.spinning {
      pointer-events: none;
      animation: spin 0.8s linear infinite;
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }

  .panel-title {
    margin-bottom: 12px;
    font-size: 20px;
    font-weight: 600;
    color: var(--primary-color);
  }

  .panel-title::before {
    position: relative;
    top: 2px;
    display: inline-block;
    width: 4px;
    height: 20px;
    margin-right: 8px;
    content: '';
    background: rgb(var(--primary-color));
  }

  .loading-container {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 12px;
    align-items: center;
    justify-content: center;
    color: var(--text-color);
  }

  .loading-text {
    font-size: 14px;
  }

  .fault-card-box {
    flex: 1;
    overflow-y: auto;
    background: transparent;
    border-radius: 8px;
    @include scrollbar;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: rgb(255 255 255 / 5%);
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: rgb(255 255 255 / 15%);
      border-radius: 4px;
      transition: background 0.2s;

      &:hover {
        background: rgb(255 255 255 / 25%);
      }
    }
  }

  .fault-card-item {
    position: relative;
    padding: 18px 20px;
    margin-bottom: 16px;
    background: rgb(255 255 255 / 5%);
    border: 1px solid rgb(255 255 255 / 8%);
    border-radius: 8px;
    transition: all 0.2s ease;

    &:hover {
      background: rgb(255 255 255 / 8%);
      border-color: var(--primary-color);
      box-shadow: 0 2px 8px rgb(0 0 0 / 15%);
    }

    &:last-child {
      margin-bottom: 0;
    }

    // 顶部元信息：等级 + 时间
    .fault-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;

      .fault-level-tag {
        display: inline-flex;
        gap: 8px;
        align-items: center;
        padding: 6px 14px;
        font-size: 14px;
        font-weight: 600;
        text-transform: uppercase;
        border-radius: 14px;

        svg {
          font-size: 18px;
        }

        &.level-2 {
          color: #ef4444;
          background: rgb(239 68 68 / 15%);
        }

        &.level-0 {
          color: #f59e0b;
          background: rgb(245 158 11 / 15%);
        }

        &.level-1 {
          color: #f161df;
          background: rgb(241 97 223 / 15%);
        }
      }

      .fault-time {
        display: flex;
        gap: 8px;
        align-items: center;
        font-size: 14px;
        color: var(--text-shallow-color);

        svg {
          font-size: 16px;
        }
      }
    }

    // 标题行
    .fault-title-row {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 12px;

      .fault-title {
        flex: 1;
        margin: 0;
        font-size: 17px;
        font-weight: 600;
        line-height: 1.4;
        color: var(--primary-color);
      }

      .fault-codes {
        display: flex;
        flex-shrink: 0;
        gap: 8px;

        .fault-type-code {
          padding: 4px 12px;
          font-size: 14px;
          font-weight: 500;
          color: #60a5fa;
          background: rgb(96 165 250 / 15%);
          border-radius: 4px;
        }

        .fault-code {
          padding: 4px 12px;
          font-family: 'Courier New', monospace;
          font-size: 14px;
          font-weight: 600;
          border-radius: 4px;

          &.level-2 {
            color: #ef4444;
            background: rgb(239 68 68 / 15%);
          }

          &.level-0 {
            color: #f59e0b;
            background: rgb(245 158 11 / 15%);
          }

          &.level-1 {
            color: #f161df;
            background: rgb(241 97 223 / 15%);
          }
        }
      }
    }

    // 故障描述
    .fault-description {
      padding: 12px;
      margin-bottom: 12px;
      font-size: 14px;
      line-height: 1.6;
      color: var(--text-color);
      background: rgb(0 0 0 / 15%);
      border-left: 3px solid var(--primary-color);
      border-radius: 4px;
    }

    // 处理建议
    .fault-suggestion {
      padding: 12px;
      background: rgb(16 185 129 / 8%);
      border-left: 3px solid #10b981;
      border-radius: 4px;

      .suggestion-label {
        display: flex;
        gap: 8px;
        align-items: center;
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 600;
        color: #10b981;

        svg {
          font-size: 18px;
        }
      }

      .suggestion-content {
        font-size: 14px;
        line-height: 1.6;
        color: var(--text-color);
        white-space: pre-line;
      }
    }
  }

  .no-capability-text {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    color: var(--text-shallow-color);
  }
</style>
