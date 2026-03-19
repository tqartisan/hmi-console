import { NTag } from 'naive-ui'
import { h } from 'vue'
import { i18nMap } from '@/constants/business'
import { $t } from '@/locales'

/**
 * Transform record to option
 *
 * @example
 *   ```ts
 *   const record = {
 *     key1: 'label1',
 *     key2: 'label2'
 *   };
 *   const options = transformRecordToOption(record);
 *   // [
 *   //   { value: 'key1', label: 'label1' },
 *   //   { value: 'key2', label: 'label2' }
 *   // ]
 *   ```;
 *
 * @param record
 */
export function transformRecordToOption<T extends Record<string, string>>(record: T) {
  return Object.entries(record).map(([value, label]) => ({
    value,
    label,
  })) as CommonType.Option<keyof T>[]
}

/**
 * Translate options
 *
 * @param options
 */
export function translateOptions(options: CommonType.Option<string>[]) {
  return options.map(option => ({
    ...option,
    label: $t(option.label as App.I18n.I18nKey),
  }))
}

/**
 * Toggle html class
 *
 * @param className
 */
export function toggleHtmlClass(className: string) {
  function add() {
    document.documentElement.classList.add(className)
  }

  function remove() {
    document.documentElement.classList.remove(className)
  }

  return {
    add,
    remove,
  }
}

//地址转换
export function convertComAddress(address: string) {
  const { VITE_SERVICE_BASE_URL } = import.meta.env
  const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y'
  return isHttpProxy && !address?.includes('http') ? `${VITE_SERVICE_BASE_URL}${address}` : address
}

export function throttle<T extends any[]>(fn: (...args: T) => void, delay: number) {
  let lastTime = 0
  let timer: ReturnType<typeof setTimeout> | null = null

  return (...args: T) => {
    const now = Date.now()
    if (now - lastTime >= delay) {
      fn(...args)
      lastTime = now
    } else if (!timer) {
      timer = setTimeout(() => {
        fn(...args)
        lastTime = Date.now()
        timer = null
      }, delay)
    }
  }
}

export function debounce<T extends any[]>(fn: (...args: T) => void, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: T) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn(...args)
    }, delay)
  }
}

// 从字符串中找出满足条件的内容并生成唯一值
export function extractCommonBracedContent(params: { input?: string | null; regex?: RegExp }): {
  [key: string]: Api.TaskCenter.TaskVariable
} {
  const { input, regex = /\{(\s*(?:[^\s}]|(?:[^\s}][^}]*)?\})[^}]*)\}/g } = params
  const result: { [key: string]: any } = {}
  let match
  if (input) {
    // eslint-disable-next-line no-cond-assign
    while ((match = regex.exec(input)) !== null) {
      result[match[1]] = {
        name: Math.random().toString(36).slice(2),
        type: 1,
        displayName: match[1],
      }
    }
  }

  return result
}

// 将满足条件的字符处理
// 将满足条件的字符处理
export function renderCommonDesc(params: {
  desc?: string | null
  // 正则表达式
  regex?: RegExp
  // 渲染函数
  render?: (item: any) => any
  // 是否渲染标签
  isRenderTag?: boolean
  // 任务变量集合
  taskVariable?: App.Job.JobVariable[]
  // 是否任务模版模块
  isTemplate?: boolean
}): any {
  const {
    desc,
    regex = /\{(\s*(?:[^\s}]|(?:[^\s}][^}]*)?\})[^}]*)\}/g,
    render,
    isRenderTag,
    taskVariable,
    isTemplate = true,
  } = params
  // 找出 desc 中符合 {} 包裹的内容，将其用 NTag 包裹，其他内容直接返回
  if (!desc) {
    return ''
  }
  let result = []
  let lastIndex = 0
  let match

  while (true) {
    match = regex.exec(desc)
    if (match === null) break
    if (match.index > lastIndex) {
      result.push({ isTag: false, content: desc.slice(lastIndex, match.index) })
    }
    result.push({ isTag: true, content: match[1] })
    lastIndex = regex.lastIndex
  }

  if (lastIndex < desc.length) {
    result.push({ isTag: false, content: desc.slice(lastIndex) })
  }
  result = result.map((item, key) => {
    let content = item.content
    if (item.isTag) {
      if (taskVariable?.length) {
        const variableItem = taskVariable?.find((variable: App.Job.JobVariable) => {
          return `${variable.displayName}` === item.content
        }) as App.Job.JobVariable | undefined
        if (variableItem?.name) {
          content = isTemplate ? variableItem?.displayName : (variableItem?.valueName as string)
        }
      }
      content = (render && render(content)) || content
    }
    if (item.isTag && isRenderTag) {
      return h(NTag, { key, type: 'success' }, { default: () => content })
    } else {
      return content
    }
  })
  if (isRenderTag) {
    return result
  } else {
    return result.join('')
  }
}

export function translateCommonError(errorMessage: string) {
  // 1. 首先尝试精确匹配
  if (i18nMap[errorMessage]) {
    return i18nMap[errorMessage]
  }

  // 2. 如果精确匹配失败，尝试使用正则表达式匹配带动态部分的错误信息
  // 遍历所有映射键，寻找可能匹配的模式
  for (const [key, value] of Object.entries(i18nMap)) {
    if (key.includes('%s')) {
      // 转义正则特殊字符，但保留 %s 用于替换
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      // 将 %s 替换为捕获组，使用更宽松的匹配模式
      const regexPattern = `^${escapedKey.replace('%s', '(.+)')}$`
      const regex = new RegExp(regexPattern)
      const match = errorMessage.match(regex)

      if (match) {
        return value.replace('%s', match[1])
      }
    }
  }

  // 3. 如果都未匹配，返回原信息或一个默认错误信息
  return errorMessage
}
