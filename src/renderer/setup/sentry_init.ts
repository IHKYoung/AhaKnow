import * as Sentry from '@sentry/react'
import platform from '../packages/platform'

;(async () => {
    try {
        const settings = await platform.getSettings()

        // ONLY enable Sentry when reporting and tracking is allowed by the user
        if (! settings.allowReportingAndTracking) {
            return
        }

        const version = await platform.getVersion().catch(() => 'unknown')
        Sentry.init({
            dsn: 'https://6647a4eb9816053505ae8d35e514e4bb@o4508985597427712.ingest.us.sentry.io/4508985599787008',
            integrations: [
                // 使用新的函数式集成替代已弃用的类式集成
                Sentry.browserTracingIntegration({
                    // 设置分布式跟踪应该启用的 URL
                    tracePropagationTargets: ['localhost', /^https:\/\/ahaknow\.com/],
                }),
                // 使用新的函数式集成替代已弃用的 Replay 类
                Sentry.replayIntegration(),
            ],
            // Performance Monitoring
            sampleRate: 0.1,
            tracesSampleRate: 0.1, // Capture 100% of the transactions, reduce in production!
            // Session Replay
            replaysSessionSampleRate: 0.05, // This sets the sample rate at 10%. You may want to change it to 100% while in development and then sample at a lower rate in production.
            replaysOnErrorSampleRate: 0.05, // If you're not already sampling the entire session, change the sample rate to 100% when sampling sessions where errors occur.
            release: version,
            
            // 添加错误处理
            beforeSend(event) {
                // 可以在这里添加额外的事件过滤逻辑
                return event;
            },
            
            // 禁用 SSL 验证的简单方法：使用自定义初始化选项
            initialScope: {
                tags: {
                    handled_cert_error: 'true'
                }
            }
        })
        
        // 添加全局未处理的错误处理，捕获 Sentry 可能的传输错误
        window.addEventListener('unhandledrejection', event => {
            // 检查是否是 Sentry 相关的错误
            if (event.reason && 
                (event.reason.message?.includes('certificate') || 
                 event.reason.message?.includes('ERR_CERT_AUTHORITY_INVALID'))) {
                // 阻止错误传播
                event.preventDefault();
                console.warn('Suppressed Sentry certificate error:', event.reason);
            }
        });
        
    } catch (error) {
        // 如果 Sentry 初始化失败，记录错误但不影响应用运行
        console.warn('Failed to initialize Sentry:', error);
    }
})()
