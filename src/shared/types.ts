import { v4 as uuidv4 } from 'uuid'
import { Model } from '../renderer/packages/models/openai'
import * as siliconflow from '../renderer/packages/models/siliconflow'
import { ClaudeModel } from '../renderer/packages/models/claude'

export const MessageRoleEnum = {
    System: 'system',
    User: 'user',
    Assistant: 'assistant',
} as const

export type MessageRole = (typeof MessageRoleEnum)[keyof typeof MessageRoleEnum]

export interface Message {
    id: string

    role: MessageRole
    content: string
    prompt?: string
    name?: string

    cancel?: () => void
    generating?: boolean

    aiProvider?: ModelProvider
    model?: string

    errorCode?: number
    error?: string
    errorExtra?: {
        [key: string]: any
    }

    wordCount?: number
    tokenCount?: number
    tokensUsed?: number
    timestamp?: number
}

export type SettingWindowTab = 'ai' | 'display' | 'chat' | 'profile' | 'other'

export type SessionType = 'chat' | 'seed' | 'vault'

//* 暂时没使用
export function isChatSession(session: Session) {
    return session.type === 'chat' || !session.type
}

export interface Session {
    id: string
    type?: SessionType
    name: string
    picUrl?: string
    messages: Message[]
    personaId?: string
}

export function createMessage(role: MessageRole = MessageRoleEnum.User, content: string = ''): Message {
    return {
        id: uuidv4(),
        content: content,
        role: role,
        timestamp: new Date().getTime(),
    }
}

//* 这里暂时只考虑AhaAI和OpenAI
export enum ModelProvider {
    AhaKnow = 'ahaai',
    OpenAI = 'openai'
}

export interface ModelSettings {
    aiProvider: ModelProvider
    // ahaai
    licenseKey?: string
    ahaknowModel?: AhaKnowModel
    licenseInstances?: {
        [key: string]: string
    }
    licenseDetail?: AhaKnowLicenseDetail
    
    // openai
    openaiKey: string
    apiHost: string
    model: Model | 'custom-model'
    openaiCustomModel?: string

    temperature: number
    topP: number
    openaiMaxContextMessageCount: number
}

export interface Settings extends ModelSettings {
    //TODO 这里的设计有点丑
    showWordCount?: boolean
    showTokenCount?: boolean
    showTokenUsed?: boolean
    showModelName?: boolean
    showMessageTimestamp?: boolean

    theme: Theme
    language: Language
    languageInited?: boolean
    fontSize: number
    spellCheck: boolean

    defaultPrompt?: string

    proxy?: string

    allowReportingAndTracking: boolean
    
    userAvatar?: string // 用户头像数据（base64格式）
    userName?: string // 用户名称
    userDescription?: string // 用户自我介绍
    userPreferences?: string // 用户偏好设置

    assistantAvatar?: string // 助手头像数据（base64格式）
    
    enableMarkdownRendering: boolean
    enableLatexRendering: boolean

    autoGenerateTitle: boolean
}

//TODO 优先考虑en和zh-Hans
export type Language = 'en' | 'zh-Hans' | 'zh-Hant' | 'ja' | 'ko' | 'ru' | 'de' | 'fr'

export interface Config {
    uuid: string
}

// 广告位？
export interface SponsorAd {
    text: string
    url: string
}

export interface SponsorAboutBanner {
    type: 'picture' | 'picture-text'
    name: string
    pictureUrl: string
    link: string
    title: string
    description: string
}

export interface PersonaDetail {
    id: string
    name: string
    picUrl?: string
    prompt: string
    demoQuestion?: string
    demoAnswer?: string
    starred?: boolean
    usedCount: number
    shared?: boolean
    language?: string
}

export interface Toast {
    id: string
    content: string
}

export enum Theme {
    DarkMode,
    LightMode,
    FollowSystem,
}

export interface RemoteConfig {
    setting_ahaknow_first: boolean
    product_ids: number[]
}

//TODO 收费设计
export interface AhaKnowLicenseDetail {
    type: AhaKnowModel
    name: string
    defaultModel: AhaKnowModel
    remaining_quota_aha_mini: number
    remaining_quota_aha: number
    remaining_quota_image: number
    image_used_count: number
    image_total_quota: number
    token_refreshed_time: string
    token_expire_time: string | null | undefined
}

//* aha-mini == gpt-4o-mini | aha == gpt-4o
export type AhaKnowModel = 'aha-mini' | 'aha'
