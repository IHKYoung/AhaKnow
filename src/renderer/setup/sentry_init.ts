import * as Sentry from '@sentry/react'
import platform from '../packages/platform'

;(async () => {
    const settings = await platform.getSettings()

    // ONLY enable Sentry when reporting and tracking is allowed by the user
    if (! settings.allowReportingAndTracking) {
        return
    }

    const version = await platform.getVersion().catch(() => 'unknown')
    Sentry.init({
        dsn: 'https://6647a4eb9816053505ae8d35e514e4bb@o4508985597427712.ingest.us.sentry.io/4508985599787008',
        integrations: [
            new Sentry.BrowserTracing({
                // Set `tracePropagationTargets` to control for which URLs distributed tracing should be enabled
                tracePropagationTargets: ['localhost', /^https:\/\/ahaknow\.com/],
            }),
            new Sentry.Replay(),
        ],
        // Performance Monitoring
        sampleRate: 0.1,
        tracesSampleRate: 0.1, // Capture 100% of the transactions, reduce in production!
        // Session Replay
        replaysSessionSampleRate: 0.05, // This sets the sample rate at 10%. You may want to change it to 100% while in development and then sample at a lower rate in production.
        replaysOnErrorSampleRate: 0.05, // If you're not already sampling the entire session, change the sample rate to 100% when sampling sessions where errors occur.
        release: version,
    })
})()
