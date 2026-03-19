// src/utils/upload-db-accessor.ts
class UploadDBAccessor {
  private db: IDBDatabase | null = null

  private readonly DB_NAME: string

  private readonly VERSION: number

  private readonly STORE_NAME: string

  private keyPath: string

  private initializing: Promise<void> | null = null

  constructor(options?: { dbName?: string; storeName?: string; version?: number; keyPath?: string }) {
    this.DB_NAME = options?.dbName || 'ChunkUploadDB'
    this.STORE_NAME = options?.storeName || 'uploadStates'
    this.VERSION = options?.version || 1
    this.keyPath = options?.keyPath || 'fileMd5'
  }

  async init(): Promise<void> {
    if (this.initializing) {
      return this.initializing
    }

    if (this.db) {
      return Promise.resolve()
    }

    this.initializing = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.VERSION)

      request.onerror = event => {
        console.warn('数据库打开失败:', request.error, event)
        this.initializing = null
        reject(request.error)
      }

      request.onsuccess = _event => {
        this.db = request.result
        this.initializing = null
        resolve()
      }

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result

        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: this.keyPath })
          store.createIndex('timestamp', 'timestamp', { unique: false })
          store.createIndex('uploadId', 'uploadInfo.uploadId', { unique: false })
        }
      }
    })

    return this.initializing
  }

  async saveState(record: any): Promise<void> {
    if (!this.db) {
      await this.init()
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite')
        const store = transaction.objectStore(this.STORE_NAME)
        const request = store.put(record)

        request.onsuccess = () => {
          resolve()
        }

        request.onerror = event => {
          console.warn('保存失败:', request.error, event)
          reject(request.error)
        }
      } catch (error) {
        console.warn('保存过程中发生异常:', error)
        reject(error)
      }
    })
  }

  // 获取指定记录
  async getState(fileMd5: string): Promise<any | null> {
    if (!this.db) {
      await this.init()
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction([this.STORE_NAME], 'readonly')
        const store = transaction.objectStore(this.STORE_NAME)
        const request = store.get(fileMd5)

        request.onsuccess = () => {
          resolve(request.result || null)
        }

        request.onerror = event => {
          console.warn('获取失败:', request.error, event)
          reject(request.error)
        }
      } catch (error) {
        console.warn('获取过程中发生异常:', error)
        reject(error)
      }
    })
  }

  // 删除指定记录
  async removeState(fileMd5: string): Promise<void> {
    if (!fileMd5) {
      const error = new Error('fileMd5 不能为空')
      console.warn('删除失败:', error.message)
      throw error
    }

    if (!this.db) {
      await this.init()
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite')
        const store = transaction.objectStore(this.STORE_NAME)
        const request = store.delete(fileMd5)

        request.onsuccess = _event => {
          resolve()
        }

        request.onerror = _event => {
          console.warn('删除失败:', request.error, _event)
          reject(request.error)
        }
      } catch (error) {
        console.warn('删除过程中发生异常:', error)
        reject(error)
      }
    })
  }

  // 获取所有记录
  async getAllStates(): Promise<any[]> {
    if (!this.db) {
      await this.init()
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction([this.STORE_NAME], 'readonly')
        const store = transaction.objectStore(this.STORE_NAME)
        const request = store.getAll()

        request.onsuccess = _event => {
          resolve(request.result || [])
        }

        request.onerror = _event => {
          console.warn('获取所有状态失败:', request.error, _event)
          reject(request.error)
        }
      } catch (error) {
        console.warn('获取所有状态过程中发生异常:', error)
        reject(error)
      }
    })
  }

  // 清空所有记录
  async clearAllStates(): Promise<void> {
    if (!this.db) {
      await this.init()
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction([this.STORE_NAME], 'readwrite')
        const store = transaction.objectStore(this.STORE_NAME)
        const request = store.clear()

        request.onsuccess = () => {
          console.warn('所有上传状态已清空')
          resolve()
        }

        request.onerror = event => {
          console.warn('清空所有状态失败:', request.error, event)
          reject(request.error)
        }
      } catch (error) {
        console.warn('清空所有状态过程中发生异常:', error)
        reject(error)
      }
    })
  }
}
export default UploadDBAccessor
