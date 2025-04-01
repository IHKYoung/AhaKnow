import { Theme, Config, Settings, ModelProvider, Session, Message } from './types'
import { v4 as uuidv4 } from 'uuid'
import i18next from 'i18next';

//* 默认设置
export function settings(): Settings {
    return {
        aiProvider: ModelProvider.OpenAI,
        openaiKey: '',
        apiHost: 'https://api.openai.com',

        model: 'gpt-4o-mini',
        temperature: 0.7,
        topP: 1,
        openaiMaxContextMessageCount: 10,

        showWordCount: true,
        showTokenCount: false,
        showTokenUsed: true,
        showModelName: true,
        showMessageTimestamp: false,
        
        theme: Theme.FollowSystem,
        language: 'en',
        fontSize: 12,
        spellCheck: true,

        defaultPrompt: getDefaultPrompt(),

        allowReportingAndTracking: true,

        enableMarkdownRendering: true,
        enableLatexRendering: true,

        // 用户信息配置
        userAvatar: '',
        userName: '',
        userDescription: '',
        userPreferences: '',

        autoGenerateTitle: true,
    }
}

export function newConfigs(): Config {
    return { uuid: uuidv4() }
}


export function getDefaultPrompt() {
    return i18next.t(
        'You are Aha, my mindful AI companion, here to deeply explore ideas, spark insights, and empower me to grow wiser and more creative every day.'
    );
}

export function sessions(): Session[] {
    const welcomeMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: i18next.t(
            "Hi there! I'm Aha, your mindful AI companion. Ask me anything — from sparking wild ideas to exploring deep questions. Let's grow wiser together! 🌱"
        ),
    };

    return [
        {
            id: uuidv4(),
            name: 'Aha',
            messages: [welcomeMessage],
            type: 'chat'
        }
    ];
}
