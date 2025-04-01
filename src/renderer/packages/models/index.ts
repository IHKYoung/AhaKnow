import { Settings, Config, ModelProvider, SessionType } from '../../../shared/types'
import AhaKnow from './ahaknow'
import OpenAI from './openai'

export function getModel(setting: Settings, config: Config) {
    switch (setting.aiProvider) {
        case ModelProvider.AhaKnow:
            return new AhaKnow(setting, config)
        case ModelProvider.OpenAI:
            return new OpenAI(setting)
        default:
            throw new Error('Cannot find model with provider: ' + setting.aiProvider)
    }
}

export const aiProviderNameHash = {
    [ModelProvider.AhaKnow]: 'AhaKnow AI',
    [ModelProvider.OpenAI]: 'OpenAI API'
}

//* 这里是设置里下拉的候选项
export const AIModelProviderMenuOptionList = [
    {
        value: ModelProvider.AhaKnow,
        label: aiProviderNameHash[ModelProvider.AhaKnow],
        featured: true,
        disabled: false,
    },
    {
        value: ModelProvider.OpenAI,
        label: aiProviderNameHash[ModelProvider.OpenAI],
        disabled: false,
    },
]

export function getModelDisplayName(settings: Settings, sessionType: SessionType): string {
    if (!settings) {
        return 'unknown'
    }
    switch (settings.aiProvider) {
        case ModelProvider.OpenAI:
            if (settings.model === 'custom-model') {
                let name = settings.openaiCustomModel || ''
                if (name.length >= 10) {
                    name = name.slice(0, 10) + '...'
                }
                return `OpenAI Custom Model (${name})`
            }
            return settings.model || 'unknown'
        case ModelProvider.AhaKnow:
            const model = settings.ahaknowModel || 'aha-mini'
            return model.replace('ahaknow-', 'AhaKnow AI ')
        default:
            return 'unknown'
    }
}
