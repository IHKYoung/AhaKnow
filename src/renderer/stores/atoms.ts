import { atom, SetStateAction } from 'jotai'
import { Session, Toast, Settings, PersonaDetail, Message, SettingWindowTab
} from '../../shared/types'
import { selectAtom, atomWithStorage } from 'jotai/utils'
import { focusAtom } from 'jotai-optics'
import * as defaults from '../../shared/defaults'
import storage, { StorageKey } from '../storage'
import platform from '../packages/platform'
import devLog from 'src/shared/utils/logger'


const _settingsAtom = atomWithStorage<Settings>(StorageKey.Settings, defaults.settings(), storage)
export const settingsAtom = atom(
    (get) => {
        const settings = get(_settingsAtom)
        devLog.debug('[Settings Debug] Reading settings:', settings);
        return Object.assign({}, defaults.settings(), settings)
    },
    (get, set, update: SetStateAction<Settings>) => {
        const settings = get(_settingsAtom)
        let newSettings = typeof update === 'function' ? update(settings) : update
        devLog.debug('[Settings Debug] Writing settings:', newSettings);
        if (newSettings.proxy !== settings.proxy) {
            platform.ensureProxyConfig({ proxy: newSettings.proxy })
        }
        set(_settingsAtom, newSettings)
    }
)

export const languageAtom = focusAtom(settingsAtom, (optic) => optic.prop('language'))
export const showWordCountAtom = focusAtom(settingsAtom, (optic) => optic.prop('showWordCount'))
export const showTokenCountAtom = focusAtom(settingsAtom, (optic) => optic.prop('showTokenCount'))
export const showTokenUsedAtom = focusAtom(settingsAtom, (optic) => optic.prop('showTokenUsed'))
export const showModelNameAtom = focusAtom(settingsAtom, (optic) => optic.prop('showModelName'))
export const showMessageTimestampAtom = focusAtom(settingsAtom, (optic) => optic.prop('showMessageTimestamp'))
export const themeAtom = focusAtom(settingsAtom, (optic) => optic.prop('theme'))
export const fontSizeAtom = focusAtom(settingsAtom, (optic) => optic.prop('fontSize'))
export const spellCheckAtom = focusAtom(settingsAtom, (optic) => optic.prop('spellCheck'))
export const allowReportingAndTrackingAtom = focusAtom(settingsAtom, (optic) => optic.prop('allowReportingAndTracking'))
export const enableMarkdownRenderingAtom = focusAtom(settingsAtom, (optic) => optic.prop('enableMarkdownRendering'))
export const enableLatexRenderingAtom = focusAtom(settingsAtom, (optic) => optic.prop('enableLatexRendering'))
export const temporaryDisableLatexAtom = atom<boolean>(false) // 临时禁用LaTeX渲染，用于选择文本时
export const autoGenerateTitleAtom = focusAtom(settingsAtom, (optic) => optic.prop('autoGenerateTitle'))

export const licenseDetailAtom = focusAtom(settingsAtom, (optic) => optic.prop('licenseDetail'))

// myPersonas
export const myPersonasAtom = atomWithStorage<PersonaDetail[]>(StorageKey.MyPersonas, [], storage)

// sessions
const _sessionsAtom = atomWithStorage<Session[]>(StorageKey.ChatSessions, [], storage)
export const sessionsAtom = atom(
    (get) => {
        let sessions = get(_sessionsAtom)
        if (sessions.length === 0) {
            sessions = defaults.sessions()
        }
        return sessions
    },
    (get, set, update: SetStateAction<Session[]>) => {
        const sessions = get(_sessionsAtom)
        let newSessions = typeof update === 'function' ? update(sessions) : update
        if (newSessions.length === 0) {
            newSessions = defaults.sessions()
        }
        set(_sessionsAtom, newSessions)
    }
)
export const sortedSessionsAtom = atom((get) => {
    return sortSessions(get(sessionsAtom))
})

export function sortSessions(sessions: Session[]): Session[] {
    return [...sessions].reverse()
}

const _currentSessionIdCachedAtom = atomWithStorage<string | null>('_currentSessionIdCachedAtom', null)
export const currentSessionIdAtom = atom(
    (get) => {
        const idCached = get(_currentSessionIdCachedAtom)
        const sessions = get(sortedSessionsAtom)
        if (idCached && sessions.some((session) => session.id === idCached)) {
            return idCached
        }
        return sessions[0].id
    },
    (_get, set, update: string) => {
        set(_currentSessionIdCachedAtom, update)
    }
)

export const currentSessionAtom = atom((get) => {
    const id = get(currentSessionIdAtom)
    const sessions = get(sessionsAtom)
    let current = sessions.find((session) => session.id === id)
    if (!current) {
        return sessions[sessions.length - 1]    // fallback to the last session
    }
    return current
})

export const currentSessionNameAtom = selectAtom(currentSessionAtom, (s) => s.name)
export const currsentSessionPicUrlAtom = selectAtom(currentSessionAtom, (s) => s.picUrl)


export const currentMessageListAtom = selectAtom(currentSessionAtom, (s) => {
    let messageContext: Message[] = []
    if (s.messages) {
        messageContext = messageContext.concat(s.messages)
    }
    return messageContext
})

// toasts
export const toastsAtom = atom<Toast[]>([])

// theme
export const activeThemeAtom = atom<'light' | 'dark'>('light')

export const configVersionAtom = atomWithStorage<number>(StorageKey.ConfigVersion, 0, storage)

export const messageListRefAtom = atom<null | React.MutableRefObject<HTMLDivElement | null>>(null)

export const openSettingDialogAtom = atom<SettingWindowTab | null>(null)
export const sessionCleanDialogAtom = atom<Session | null>(null)
export const chatConfigDialogAtom = atom<Session | null>(null)

// 右侧栏引用面板相关状态
export interface ReferenceItem {
    id: string
    content: string
    source: string // 来源信息，例如 "AI回复 #3" 或 "用户问题 #2"
    context?: string // 引用的上下文信息
    userNote?: string // 用户对引用的补充说明
    sessionId?: string // 引用来源的会话ID
    messageId?: string // 引用来源的消息ID
    containsLatex?: boolean // 是否包含LaTeX标记，用于决定是否禁用LaTeX渲染
}

export const referencesAtom = atomWithStorage<ReferenceItem[]>(StorageKey.References, [], storage)
export const referencePanelOpenAtom = atomWithStorage<boolean>(StorageKey.ReferencePanelOpen, false, storage)

// 左侧栏展开/收缩状态
export const sidebarExpandedAtom = atomWithStorage<boolean>(StorageKey.SidebarExpanded, true, storage)

// 应用模式：聊天或写作
export const appModeAtom = atomWithStorage<'chat' | 'writing'>(StorageKey.WritingMode, 'chat', storage)

// 写作模式的本地目录
export const writingDirectoryAtom = atomWithStorage<string | null>(StorageKey.WritingDirectory, null, storage)

// 写作模式的文件列表
export interface WritingFile {
    id: string
    path: string
    name: string
    content: string
    lastModified: number
}

export const writingFilesAtom = atomWithStorage<WritingFile[]>(StorageKey.WritingFiles, [], storage)

// 当前编辑的文件
export const currentWritingFileIdAtom = atom<string | null>(null)

export const currentWritingFileAtom = atom(
    (get) => {
        const fileId = get(currentWritingFileIdAtom)
        const files = get(writingFilesAtom)
        return files.find(file => file.id === fileId) || null
    },
    (get, set, update: WritingFile | null) => {
        if (!update) {
            set(currentWritingFileIdAtom, null)
            return
        }
        
        const files = get(writingFilesAtom)
        const index = files.findIndex(file => file.id === update.id)
        
        if (index === -1) {
            // New file
            set(writingFilesAtom, [...files, update])
        } else {
            // Update existing file
            const newFiles = [...files]
            newFiles[index] = update
            set(writingFilesAtom, newFiles)
        }
        
        set(currentWritingFileIdAtom, update.id)
    }
)
