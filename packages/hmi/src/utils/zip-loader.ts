/* zip文件解压，需安装three和jszip */
import JSZip from 'jszip'
import * as THREE from 'three'

class ZipLoader {
  manager: THREE.LoadingManager

  zip: JSZip | null

  fileCache: {
    [key: string]: {
      url: string
      buffer: any
    }
  }

  constructor(manager = THREE.DefaultLoadingManager) {
    this.manager = manager
    this.zip = null
    this.fileCache = {}
  }

  async load(zipUrl: string) {
    const response = await fetch(zipUrl)
    const buffer = await response.arrayBuffer()
    this.zip = await JSZip.loadAsync(buffer)
    this.manager.itemEnd(zipUrl)
    await this.preloadFiles()
  }

  async clearCache() {
    Object.values(this.fileCache).forEach(fileInfo => {
      if (fileInfo.url) {
        URL.revokeObjectURL(fileInfo.url)
      }
    })

    this.zip = null
    this.fileCache = {}
  }

  // 辅助函数：将 File/Blob 转换为 ArrayBuffer
  readFileAsArrayBuffer(file: File | Blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsArrayBuffer(file)
    })
  }

  /**
   * 解压 ZIP 文件（支持 File、Blob、ArrayBuffer、URL 字符串）
   * @param {File|Blob|ArrayBuffer|string} input - 输入源（文件对象、URL 或二进制数据）
   * @param {object} [options] - 选项
   * @param {Function} [options.onProgress] - 进度回调
   * @param {boolean} [options.ignoreDirectories] - 是否忽略目录
   * @returns {Promise<Array<{path: string, name: string, content: *, size: number}>>} - 返回解压后的文件列表
   */
  async unzip(input: File | Blob | ArrayBuffer | string, options = {}) {
    const {
      onProgress: _onProgress,
      ignoreDirectories: _ignoreDirectories = true,
      fileFilter: _fileFilter = () => true,
    } = options

    try {
      // 1. 统一获取 ZIP 数据
      let zipData
      if (typeof input === 'string') {
        // 处理 URL 情况
        const response = await fetch(input)
        if (!response.ok) throw new Error(`HTTP ${response.status} - ${response.statusText}`)
        zipData = await response.arrayBuffer()
      } else if (input instanceof File || input instanceof Blob) {
        // 处理 File/Blob 对象
        zipData = await this.readFileAsArrayBuffer(input)
      } else if (input instanceof ArrayBuffer || ArrayBuffer.isView(input)) {
        // 已经是二进制数据
        zipData = input
      } else {
        throw new TypeError('不支持的输入类型')
      }

      this.zip = await JSZip.loadAsync(zipData)

      await this.preloadFiles()
    } catch (error) {
      console.error('解压失败:', error)
      throw error
    }
  }

  async preloadFiles() {
    if (!this.zip) {
      throw new Error('ZIP file not loaded yet.')
    }

    for (const [path, file] of Object.entries(this.zip.files)) {
      console.warn('files in zip: ', path, file)
      const data = await file.async('arraybuffer')
      const blob = new Blob([data])
      this.fileCache[path.toLowerCase()] = {
        url: URL.createObjectURL(blob),
        buffer: data,
      }
    }
  }

  get(url: string) {
    if (!this.zip) {
      throw new Error('ZIP file not loaded yet.')
    }
    url = url.toLowerCase()
    if (!this.fileCache[url]) {
      throw new Error(`File ${url} not found in ZIP or not preloaded.`)
    }

    return this.fileCache[url]
  }

  getFileName(name?: string) {
    name = name?.toLowerCase()
    const fileNames = Object.keys(this.fileCache)

    if (name) {
      return fileNames.filter(fileName => fileName.includes(name))
    } else {
      return fileNames
    }
  }
}

export { ZipLoader }
