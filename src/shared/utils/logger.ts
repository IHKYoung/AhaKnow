/**
 * 日志工具
 * 提供在开发环境中输出日志，在生产环境中不输出的功能
 */

// 判断是否为开发环境
const isDevelopment = 
    // 检查 NODE_ENV 环境变量
    process.env.NODE_ENV === 'development' || 
    // 检查是否为 localhost
    (typeof window !== 'undefined' && window.location.hostname === 'localhost') ||
    // 检查是否为 IP 地址
    (typeof window !== 'undefined' && /^(192\.168|127\.0\.0\.1|10\.|172\.(1[6-9]|2[0-9]|3[0-1]))/.test(window.location.hostname))

/**
 * 日志级别枚举
 */
export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3,
    NONE = 4
}

// 当前日志级别
const currentLogLevel = isDevelopment ? LogLevel.DEBUG : LogLevel.ERROR

/**
 * 开发环境日志工具
 * 只在开发环境中输出日志，生产环境中不输出
 */
export const devLog = {
    /**
     * 调试日志，仅在开发环境中输出
     */
    debug: (...args: any[]) => {
        if (currentLogLevel <= LogLevel.DEBUG) {
            console.debug('[DEBUG]', ...args)
        }
    },
    
    /**
     * 普通日志，仅在开发环境中输出
     */
    log: (...args: any[]) => {
        if (currentLogLevel <= LogLevel.INFO) {
            console.log('[INFO]', ...args)
        }
    },
    
    /**
     * 信息日志，仅在开发环境中输出
     */
    info: (...args: any[]) => {
        if (currentLogLevel <= LogLevel.INFO) {
            console.info('[INFO]', ...args)
        }
    },
    
    /**
     * 警告日志，在开发环境和生产环境中输出
     */
    warn: (...args: any[]) => {
        if (currentLogLevel <= LogLevel.WARN) {
            console.warn('[WARN]', ...args)
        }
    },
    
    /**
     * 错误日志，在开发环境和生产环境中输出
     */
    error: (...args: any[]) => {
        if (currentLogLevel <= LogLevel.ERROR) {
            console.error('[ERROR]', ...args)
        }
    },
    
    /**
     * 始终输出的日志方法，无论是开发还是生产环境
     */
    always: {
        log: (...args: any[]) => console.log('[ALWAYS]', ...args),
        info: (...args: any[]) => console.info('[ALWAYS]', ...args),
        warn: (...args: any[]) => console.warn('[ALWAYS]', ...args),
        error: (...args: any[]) => console.error('[ALWAYS]', ...args),
        debug: (...args: any[]) => console.debug('[ALWAYS]', ...args)
    },
    
    /**
     * 设置日志级别
     * @param level 日志级别
     */
    setLogLevel: (level: LogLevel) => {
        (currentLogLevel as any) = level
    },
    
    /**
     * 获取当前日志级别
     */
    getLogLevel: () => currentLogLevel,
    
    /**
     * 判断是否为开发环境
     */
    isDevelopment: () => isDevelopment
}

// 导出默认对象
export default devLog
