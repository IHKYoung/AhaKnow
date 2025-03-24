import { Theme, Config, Settings, ModelProvider, Session, Message } from './types'
import { v4 as uuidv4 } from 'uuid'
import i18next from 'i18next';

export function settings(): Settings {
    return {
        aiProvider: ModelProvider.OpenAI,
        openaiKey: '',
        apiHost: 'https://api.openai.com',

        azureApikey: '',
        azureDeploymentName: '',
        azureDalleDeploymentName: 'dall-e-3',
        azureEndpoint: '',
        chatglm6bUrl: '',
        model: 'gpt-3.5-turbo',
        temperature: 0.7,
        topP: 1,
        // openaiMaxTokens: 0,
        // openaiMaxContextTokens: 4000,
        openaiMaxContextMessageCount: 10,
        // maxContextSize: "4000",
        // maxTokens: "2048",

        claudeApiKey: '',
        claudeApiHost: 'https://api.anthropic.com',
        claudeModel: 'claude-3-5-sonnet-20241022',

        ollamaHost: 'http://127.0.0.1:11434',
        ollamaModel: '',

        lmStudioHost: 'http://127.0.0.1:1234',
        lmStudioModel: '',

        showWordCount: true,
        showTokenCount: false,
        showTokenUsed: true,
        showModelName: true,
        showMessageTimestamp: false,
        userAvatarKey: '',
        theme: Theme.FollowSystem,
        language: 'en',
        fontSize: 12,
        spellCheck: true,

        defaultPrompt: getDefaultPrompt(),

        allowReportingAndTracking: true,

        enableMarkdownRendering: true,
        enableLatexRendering: true,

        siliconCloudHost: 'https://api.siliconflow.cn',
        siliconCloudKey: '',
        siliconCloudModel: 'THUDM/glm-4-9b-chat',

        ppioHost: 'https://api.ppinfra.com/v3/openai',
        ppioKey: '',
        ppioModel: 'deepseek/deepseek-r1/community',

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
