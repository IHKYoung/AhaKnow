import {
    Config,
    PersonaDetail,
    SponsorAboutBanner,
    SponsorAd,
    RemoteConfig,
    AhaKnowLicenseDetail,
    Settings,
} from '../../shared/types'
import { ofetch } from 'ofetch'
import devLog from '../../shared/utils/logger'

//* Aha AI的api地址
export const API_ORIGIN = 'https://api.ahaknow.com'

/**
 * 检查是否需要更新
 * TODO 目前api测试正常，但更新下载的逻辑在程序里还没有打通
 * @param version 当前版本
 * @param os 操作系统
 * @param config 配置
 * @param settings 设置
 * @returns 是否需要更新
 */
export async function checkNeedUpdate(version: string, os: string, config: Config, settings: Settings) {
    type Response = {
        need_update?: boolean
    }
    const res = await ofetch<Response>(`${API_ORIGIN}/api/update?version=${version}`, {
        method: 'POST',
        retry: 3,
        body: {
            uuid: config.uuid,
            os: os,
            allowReportingAndTracking: settings.allowReportingAndTracking ? 1 : 0,
        },
    })
    return !!res['need_update']
}

/**
 * 获取 personas 列表
 * 
 * 根据指定的语言代码获取适合的 personas 列表
 * API 响应会同时返回实际使用的语言代码，以便前端进行适配
 * @param lang 请求的语言代码
 * @returns 返回 personas 详情数组
 */
export async function listPersonas(lang: string) {
    type Response = {
        data: PersonaDetail[],
        lang: string
    }
    try {
        devLog.log('请求 personas 列表，语言:', lang)
        const res = await ofetch<Response>(`${API_ORIGIN}/api/personas/list`, {
            method: 'POST',
            retry: 3,
            body: { lang },
        })
        
        devLog.log('API 返回数据:', JSON.stringify(res))
        
        // 确保返回的数据是数组
        if (res && res.data && Array.isArray(res.data)) {
            return res.data
        } else {
            devLog.error('API 返回的数据结构不符合预期:', res)
            throw new Error('API 返回的数据结构不符合预期')
        }
    } catch (error) {
        devLog.error('获取 personas 列表失败:', error)
        throw error
    }
}

/**
 * 记录角色分享
 * @param detail 角色详情
 */
export async function recordPersonaShare(detail: PersonaDetail) {
    devLog.log('recordPersonaShare 函数被调用！！！！')
    
    try {
        devLog.log('分享角色详情:', JSON.stringify(detail, null, 2))
        devLog.log('开始发送请求到:', `${API_ORIGIN}/api/personas/share-record`)
        
        const response = await ofetch(`${API_ORIGIN}/api/personas/share-record`, {
            method: 'POST',
            body: { detail: detail },  // 封装数据
            signal: AbortSignal.timeout(10000), // 10秒超时
        })
        
        devLog.log('分享角色成功，响应:', response)
        return response
    } catch (error) {
        // 记录详细错误信息
        devLog.log('分享角色失败:', error)
        if (error instanceof Error) {
            devLog.log('错误详情:', error.message)
            if ('cause' in error) {
                devLog.log('错误原因:', error.cause)
            }
        }
        throw error // 重新抛出错误，让调用者知道发生了错误
    }
}

export async function getRemoteConfig(config: keyof RemoteConfig) {
    type Response = {
        data: Pick<RemoteConfig, typeof config>
    }
    const res = await ofetch<Response>(`${API_ORIGIN}/api/remote_config/${config}`, {
        retry: 3,
    })
    return res['data']
}

export interface DialogConfig {
    markdown: string
    buttons: { label: string; url: string }[]
}

export async function getDialogConfig(params: { uuid: string; language: string; version: string }) {
    type Response = {
        data: null | DialogConfig
    }
    const res = await ofetch<Response>(`${API_ORIGIN}/api/dialog_config`, {
        method: 'POST',
        retry: 3,
        body: params,
    })
    return res['data'] || null
}

export async function getLicenseDetail(params: { licenseKey: string }) {
    type Response = {
        data: AhaKnowLicenseDetail | null
    }
    const res = await ofetch<Response>(`${API_ORIGIN}/api/license/detail`, {
        retry: 3,
        headers: {
            Authorization: params.licenseKey,
        },
    })
    return res['data'] || null
}

export async function getLicenseDetailRealtime(params: { licenseKey: string }) {
    type Response = {
        data: AhaKnowLicenseDetail | null
    }
    const res = await ofetch<Response>(`${API_ORIGIN}/api/license/detail/realtime`, {
        retry: 3,
        headers: {
            Authorization: params.licenseKey,
        },
    })
    return res['data'] || null
}

export async function activateLicense(params: {
    licenseKey: string,
    instanceName: string
}) {
    type Response = {
        data: {
            valid: boolean
            instanceId: string
            error: string
        }
    }
    const res = await ofetch(`${API_ORIGIN}/api/license/activate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
    })
    const json: Response = await res.json()
    return json['data']
}

export async function deactivateLicense(params: {
    licenseKey: string,
    instanceId: string
}) {
    await ofetch(`${API_ORIGIN}/api/license/deactivate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
    })
}

export async function validateLicense(params: {
    licenseKey: string,
    instanceId: string
}) {
    type Response = {
        data: {
            valid: boolean
        }
    }
    const res = await ofetch(`${API_ORIGIN}/api/license/validate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
    })
    const json: Response = await res.json()
    return json['data']
}
