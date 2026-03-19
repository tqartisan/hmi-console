<script setup lang="ts">
  import { $t } from '@/locales'

  defineOptions({
    name: 'TableHeaderOperation',
  })

  defineProps<Props>()

  const emit = defineEmits<Emits>()

  interface Props {
    itemAlign?: NaiveUI.Align
    disabledDelete?: boolean
    loading?: boolean
  }

  interface Emits {
    (e: 'add'): void
    (e: 'delete'): void
    (e: 'refresh'): void
  }

  const columns = defineModel<NaiveUI.TableColumnCheck[]>('columns', {
    default: () => [],
  })

  function add() {
    emit('add')
  }

  function batchDelete() {
    emit('delete')
  }

  function refresh() {
    emit('refresh')
  }
</script>

<template>
  <n-space :align="itemAlign" wrap justify="end" class="lt-sm:w-200px">
    <slot name="prefix"></slot>
    <slot name="default">
      <n-button size="small" ghost type="primary" @click="add">
        <template #icon>
          <icon-ic-round-plus class="text-icon" />
        </template>
        {{ $t('common.add') }}
      </n-button>
      <n-popconfirm @positive-click="batchDelete">
        <template #trigger>
          <n-button size="small" ghost type="error" :disabled="disabledDelete">
            <template #icon>
              <icon-ic-round-delete class="text-icon" />
            </template>
            {{ $t('common.batchDelete') }}
          </n-button>
        </template>
        {{ $t('common.confirmDelete') }}
      </n-popconfirm>
    </slot>
    <n-button size="small" @click="refresh">
      <template #icon>
        <icon-mdi-refresh class="text-icon" :class="{ 'animate-spin': loading }" />
      </template>
      {{ $t('common.refresh') }}
    </n-button>
    <table-column-setting v-model:columns="columns" />
    <slot name="suffix"></slot>
  </n-space>
</template>
