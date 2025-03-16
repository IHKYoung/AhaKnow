/**
 * Base webpack config used across other specific configs
 */

import webpack from 'webpack'
import TsconfigPathsPlugins from 'tsconfig-paths-webpack-plugin'
import webpackPaths from './webpack.paths'
import { dependencies as externals } from '../../release/app/package.json'

// 添加 Sentry Webpack 插件
const { sentryWebpackPlugin } = require("@sentry/webpack-plugin");

const configuration: webpack.Configuration = {
    externals: [...Object.keys(externals || {})],

    stats: 'errors-only',

    // 启用源码映射生成
    devtool: "source-map",

    module: {
        rules: [
            {
                test: /\.[jt]sx?$/,
                exclude: /node_modules/,
                use: {
                    loader: 'ts-loader',
                    options: {
                        // Remove this line to enable type checking in webpack builds
                        transpileOnly: true,
                        compilerOptions: {
                            module: 'esnext',
                        },
                    },
                },
            },
        ],
    },

    output: {
        path: webpackPaths.srcPath,
        library: {
            type: 'commonjs2',
        },
    },

    resolve: {
        extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
        modules: [webpackPaths.srcPath, 'node_modules'],
        plugins: [new TsconfigPathsPlugins()],
    },

    plugins: [
        new webpack.EnvironmentPlugin({
            NODE_ENV: 'production',
            AHAKNOW_BUILD_TARGET: 'unknown',
            AHAKNOW_BUILD_PLATFORM: 'unknown',
            USE_LOCAL_API: '',
        }),
        // 添加 Sentry Webpack 插件
        sentryWebpackPlugin({
            authToken: process.env.SENTRY_AUTH_TOKEN,
            org: "ahaknow",
            project: "javascript-react",
        }),
    ],
}

export default configuration
