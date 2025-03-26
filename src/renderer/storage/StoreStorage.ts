import BaseStorage from './BaseStorage'
import { defaultSessionsForEN, defaultSessionsForCN } from '../packages/initial_data'
import platform from '@/packages/platform'

export enum StorageKey {
    ChatSessions = 'chat-sessions',
    Configs = 'configs',
    Settings = 'settings',
    MyPersonas = 'myPersonas',
    ConfigVersion = 'configVersion',
    RemoteConfig = 'remoteConfig',
    References = 'references',
    ReferencePanelOpen = 'reference-panel-open',
    SidebarExpanded = 'sidebar-expanded',
    WritingMode = 'writing-mode',
    WritingDirectory = 'writing-directory',
    WritingFiles = 'writing-files'
}

export default class StoreStorage extends BaseStorage {
    constructor() {
        super()
    }
    public async getItem<T>(key: string, initialValue: T): Promise<T> {
        let value: T = await super.getItem(key, initialValue)

        if (key === StorageKey.ChatSessions) {
            // 检查是否为空数组或只有一个默认会话
            const isEmptyOrDefault = value === initialValue || 
                (Array.isArray(value) && ((value as any).length === 0 || 
                ((value as any).length === 1 && ((value as any)[0].name === 'Aha' || (value as any)[0].name === 'Aha!'))));
            
            if (isEmptyOrDefault) {
                const lang = await platform.getLocale().catch(e => 'en')
                if (lang.startsWith('zh')) {
                    value = defaultSessionsForCN as T
                } else {
                    value = defaultSessionsForEN as T
                }
                await super.setItem(key, value)
            }
        }
        if (key === StorageKey.Configs && value === initialValue) {
            await super.setItem(key, initialValue)
        }

        return value
    }
}
