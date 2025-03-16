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
import { devLog } from '../../shared/utils/logger'

export const API_ORIGIN = 'https://api.ahaknow.com'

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

export async function recordPersonaShare(detail: PersonaDetail) {
    await ofetch(`${API_ORIGIN}/api/personas/share-record`, {
        method: 'POST',
        body: {
            detail: detail,
        },
    })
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
