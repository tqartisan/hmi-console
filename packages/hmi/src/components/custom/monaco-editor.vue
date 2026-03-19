<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue'

  export interface CodeEditorProps {
    modelValue: string
    language?: string
    placeholder?: string
    readonly?: boolean
    height?: string
    theme?: 'light' | 'dark' | 'auto'
  }

  const props = withDefaults(defineProps<CodeEditorProps>(), {
    language: 'json',
    placeholder: '请输入代码...',
    readonly: false,
    height: '300px',
    theme: 'dark',
  })

  const emit = defineEmits<{
    'update:modelValue': [value: string]
    change: [value: string]
    validate: [result: { valid: boolean; error?: string }]
    format: []
  }>()

  // Refs
  const editorTextarea = ref<HTMLTextAreaElement>()
  const localValue = ref(props.modelValue)
  const errorMessage = ref('')
  const lastValidated = ref('')
  const isDarkTheme = ref(props.theme === 'dark')

  // 计算属性
  const lineCount = computed(() => {
    if (!localValue.value) return 1
    return localValue.value.split('\n').length
  })

  // JSON 格式化函数
  const formatJson = (jsonString: string): string => {
    try {
      const jsonObj = JSON.parse(jsonString)
      return JSON.stringify(jsonObj, null, 2)
    } catch (error) {
      throw new Error(`JSON格式化失败: ${(error as Error).message}`)
    }
  }

  // JSON 验证函数
  const validateJson = (jsonString: string): { valid: boolean; error?: string } => {
    try {
      if (!jsonString.trim()) {
        return { valid: false, error: 'JSON不能为空' }
      }
      JSON.parse(jsonString)
      return { valid: true }
    } catch (error) {
      return { valid: false, error: (error as Error).message }
    }
  }

  // 清除错误
  const clearError = () => {
    errorMessage.value = ''
  }
  // 显示错误
  const showError = (message: string) => {
    errorMessage.value = message
  }

  // 显示成功
  const _showSuccess = (_message: string) => {
    errorMessage.value = ''
    // 可以添加成功的提示逻辑
  }

  // 处理输入
  const handleInput = () => {
    emit('update:modelValue', localValue.value)
    emit('change', localValue.value)
    clearError()
  }

  // 格式化代码
  const formatCode = () => {
    try {
      const formatted = formatJson(localValue.value)
      localValue.value = formatted
      emit('update:modelValue', formatted)
      emit('format')
    } catch (error) {
      showError((error as Error).message)
    }
  }

  // 验证代码
  const validateCode = () => {
    const result = validateJson(localValue.value)
    if (result.valid) {
      lastValidated.value = new Date().toLocaleTimeString()
      emit('validate', result)
    } else {
      showError(result.error || '未知错误')
      emit('validate', result)
    }
    return result.valid
  }

  // 切换主题
  const _toggleTheme = () => {
    isDarkTheme.value = !isDarkTheme.value
  }

  // 处理键盘快捷键
  const handleKeydown = (event: KeyboardEvent) => {
    // Tab 键处理
    if (event.key === 'Tab') {
      event.preventDefault()
      const textarea = editorTextarea.value
      if (!textarea) return

      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const spaces = '  ' // 使用2个空格缩进

      // 插入制表符
      localValue.value = localValue.value.substring(0, start) + spaces + localValue.value.substring(end)

      // 设置光标位置
      nextTick(() => {
        if (textarea) {
          textarea.selectionStart = textarea.selectionEnd = start + spaces.length
        }
      })
    }

    // Ctrl + Shift + F 格式化
    if (event.ctrlKey && event.shiftKey && event.key === 'F') {
      event.preventDefault()
      formatCode()
    }

    // Ctrl + Shift + V 验证
    if (event.ctrlKey && event.shiftKey && event.key === 'V') {
      event.preventDefault()
      validateCode()
    }
  }

  // 同步滚动
  const syncScroll = (event: Event) => {
    const textarea = event.target as HTMLTextAreaElement
    const container = textarea.parentElement
    if (container) {
      const lineNumbers = container.querySelector('.line-numbers')
      if (lineNumbers) {
        lineNumbers.scrollTop = textarea.scrollTop
      }
    }
  }

  // 暴露方法
  defineExpose({
    formatCode,
    validateCode,
    getValue: () => localValue.value,
    setValue: (value: string) => {
      localValue.value = value
      emit('update:modelValue', value)
    },
  })

  // 监听 modelValue 变化
  watch(
    () => props.modelValue,
    newValue => {
      if (newValue !== localValue.value) {
        localValue.value = newValue
        formatCode()
      }
    }
  )

  // 监听主题变化
  watch(
    () => props.theme,
    newTheme => {
      isDarkTheme.value = newTheme === 'dark'
    }
  )

  onMounted(() => {
    // 初始验证
    if (localValue.value) {
      formatCode()
    }
  })
</script>

<template>
  <div class="code-editor-wrapper">
    <div class="editor-toolbar">
      <div class="toolbar-right">
        <button class="toolbar-btn" title="格式化 (Ctrl+Shift+F)" @click="formatCode">
          <span class="icon">✨</span>
          {{ $t('common.formatting') }}
        </button>
        <!-- <button class="toolbar-btn" title="验证 (Ctrl+Shift+V)" @click="validateCode">
          <span class="icon">✓</span>
          验证
        </button> -->
      </div>
    </div>

    <div class="editor-container" :class="{ dark: isDarkTheme }">
      <div class="line-numbers">
        <span v-for="n in lineCount" :key="n" class="line-number">
          {{ n }}
        </span>
      </div>
      <textarea
        ref="editorTextarea"
        v-model="localValue"
        class="code-editor-textarea"
        :class="{ dark: isDarkTheme }"
        spellcheck="false"
        :placeholder="placeholder"
        @input="handleInput"
        @keydown="handleKeydown"
        @scroll="syncScroll"></textarea>
    </div>

    <div v-if="errorMessage" class="error-message">
      <span class="error-icon">❌</span>
      <span>{{ errorMessage }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .code-editor-wrapper {
    width: 100%;
    overflow: hidden;
    border: 1px solid #404040;
    border-radius: 4px;

    .editor-toolbar {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 8px 12px;
      background: #2d2d2d;
      border-bottom: 1px solid #404040;

      .toolbar-left {
        display: flex;
        gap: 8px;
      }

      .toolbar-right {
        display: flex;
        gap: 8px;

        .toolbar-btn {
          display: flex;
          gap: 4px;
          align-items: center;
          padding: 4px 12px;
          font-size: 12px;
          color: #fff;
          cursor: pointer;
          background: #635f5f;
          border: 1px solid #404040;
          border-radius: 4px;
          transition: all 0.3s;
        }

        .toolbar-btn:hover {
          opacity: 0.8;
        }

        .toolbar-btn .icon {
          font-size: 14px;
        }
      }
    }
  }

  .editor-container {
    position: relative;
    display: flex;
    height: v-bind(height);
    overflow: hidden;
    background: white;
    @include scrollbar;
  }

  .line-numbers {
    width: 50px;
    padding: 10px 0;
    overflow-y: hidden;
    font-size: 12px;
    line-height: 1.5;
    color: #999;
    text-align: right;
    user-select: none;
    background: #f5f5f5;
    border-right: 1px solid #e8e8e8;
  }

  .editor-container.dark {
    background: #1e1e1e;
  }

  .editor-container.dark .line-numbers {
    color: #858585;
    background: #2d2d2d;
    border-right-color: #404040;
  }

  .line-number {
    display: block;
    height: 18px;
    padding: 0 8px;
  }

  .code-editor-textarea {
    flex: 1;
    padding: 10px;
    overflow-x: auto;
    font-family: inherit;
    font-size: 13px;
    line-height: 1.5;
    color: #333;
    overflow-wrap: normal;
    tab-size: 2;
    white-space: pre;
    resize: none;
    outline: none;
    background: white;
    border: none;
  }

  .code-editor-textarea.dark {
    color: #d4d4d4;
    background: #1e1e1e;
  }

  .code-editor-textarea::placeholder {
    color: #999;
  }

  .code-editor-textarea.dark::placeholder {
    color: #858585;
  }

  .error-message {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 8px 12px;
    font-size: 12px;
    color: #f56c6c;
    background: #fef0f0;
    border-top: 1px solid #fde2e2;
  }
</style>
