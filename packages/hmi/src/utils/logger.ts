/**
 * Logger 工具类
 * 根据环境自动控制日志输出级别，支持 localStorage 动态开关
 *
 * @example
 * import { logger } from '@/utils/logger'
 *
 * logger.info('User logged in', { userId: 123 })
 * logger.warn('API response slow', { duration: 3000 })
 * logger.error('Failed to load data', error)
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LoggerConfig {
  /** 当前环境 */
  env: string;
  /** 是否启用日志 */
  enabled: boolean;
  /** 允许的日志级别 */
  allowedLevels: LogLevel[];
  /** localStorage 开关的 key */
  storageKey: string;
}

class Logger {
  private config: LoggerConfig;

  private readonly LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
  };

  constructor() {
    this.config = this.initConfig();
    this.printWelcomeMessage();
  }

  /**
   * 初始化配置
   */
  private initConfig(): LoggerConfig {
    // 从环境变量获取当前环境
    const env = import.meta.env.MODE || "production";
    const isTest = env === "test";
    const isProd = env === "prod" || env === "production";

    // 默认配置：开发和测试环境显示所有日志，生产环境只显示 warn 和 error
    let allowedLevels: LogLevel[] = ["debug", "info", "warn", "error"];
    if (isProd || isTest) {
      allowedLevels = ["warn", "error"];
    }

    return {
      env,
      enabled: true,
      allowedLevels,
      storageKey: "__ENABLE_DEBUG_LOG__",
    };
  }

  /**
   * 打印欢迎信息
   */
  private printWelcomeMessage(): void {
    if (this.config.env === "production" || this.config.env === "prod") {
      return;
    }

    const styles = [
      "color: #409EFF",
      "background: #ecf5ff",
      "font-size: 14px",
      "padding: 4px 8px",
      "border-radius: 4px",
    ].join(";");

    console.log(
      `%c📝 Logger initialized | ENV: ${this.config.env} | Levels: ${this.config.allowedLevels.join(", ")}`,
      styles,
    );
    console.log(
      `%c💡 Tip: localStorage.setItem('${this.config.storageKey}', 'true') to enable all logs`,
      "color: #67C23A; font-size: 12px;",
    );
  }

  /**
   * 检查是否启用了调试模式
   */
  private isDebugEnabled(): boolean {
    try {
      return localStorage.getItem(this.config.storageKey) === "true";
    } catch {
      return false;
    }
  }

  /**
   * 检查是否应该输出日志
   */
  private shouldLog(level: LogLevel): boolean {
    if (!this.config.enabled) {
      return false;
    }

    // 如果 localStorage 开启了调试，输出所有日志
    if (this.isDebugEnabled()) {
      return true;
    }

    // 否则根据配置的级别判断
    return this.config.allowedLevels.includes(level);
  }

  /**
   * 格式化日志前缀
   */
  private formatPrefix(level: LogLevel): string {
    const timestamp = new Date().toLocaleTimeString("zh-CN", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 3,
    });

    const levelEmoji = {
      debug: "🔍",
      info: "📘",
      warn: "⚠️",
      error: "❌",
    };

    return `[${timestamp}] ${levelEmoji[level]} [${level.toUpperCase()}]`;
  }

  /**
   * 输出调试日志
   */
  debug(message: string, ...args: any[]): void {
    if (!this.shouldLog("debug")) return;

    const prefix = this.formatPrefix("debug");
    console.log(`%c${prefix}`, "color: #909399", message, ...args);
  }

  /**
   * 输出信息日志
   */
  info(message: string, ...args: any[]): void {
    if (!this.shouldLog("info")) return;

    const prefix = this.formatPrefix("info");
    console.log(`%c${prefix}`, "color: #409EFF", message, ...args);
  }

  /**
   * 输出警告日志
   */
  warn(message: string, ...args: any[]): void {
    if (!this.shouldLog("warn")) return;

    const prefix = this.formatPrefix("warn");
    console.warn(`%c${prefix}`, "color: #E6A23C", message, ...args);
  }

  /**
   * 输出错误日志
   */
  error(message: string, ...args: any[]): void {
    if (!this.shouldLog("error")) return;

    const prefix = this.formatPrefix("error");
    console.error(`%c${prefix}`, "color: #F56C6C", message, ...args);
  }

  /**
   * 分组日志开始
   */
  group(label: string): void {
    if (this.shouldLog("info")) {
      console.group(`📦 ${label}`);
    }
  }

  /**
   * 分组日志结束
   */
  groupEnd(): void {
    if (this.shouldLog("info")) {
      console.groupEnd();
    }
  }

  /**
   * 性能计时开始
   */
  time(label: string): void {
    if (this.shouldLog("debug")) {
      console.time(`⏱️ ${label}`);
    }
  }

  /**
   * 性能计时结束
   */
  timeEnd(label: string): void {
    if (this.shouldLog("debug")) {
      console.timeEnd(`⏱️ ${label}`);
    }
  }

  /**
   * 表格形式展示数据
   */
  table(data: any): void {
    if (this.shouldLog("debug")) {
      console.table(data);
    }
  }

  /**
   * 临时启用调试模式
   */
  enableDebug(): void {
    try {
      localStorage.setItem(this.config.storageKey, "true");
      console.log(
        "%c✅ Debug mode enabled",
        "color: #67C23A; font-size: 14px; font-weight: bold",
      );
      console.log(
        "%c💡 Call logger.disableDebug() to turn off",
        "color: #909399; font-size: 12px",
      );
    } catch (error) {
      console.error("Failed to enable debug mode", error);
    }
  }

  /**
   * 关闭调试模式
   */
  disableDebug(): void {
    try {
      localStorage.removeItem(this.config.storageKey);
      console.log(
        "%c🚫 Debug mode disabled",
        "color: #F56C6C; font-size: 14px; font-weight: bold",
      );
    } catch (error) {
      console.error("Failed to disable debug mode", error);
    }
  }

  /**
   * 获取当前配置
   */
  getConfig(): Readonly<LoggerConfig> {
    return { ...this.config };
  }
}

// 导出单例
export const logger = new Logger();

// 挂载到 window 便于调试
if (typeof window !== "undefined") {
  (window as any).__logger__ = logger;
}
