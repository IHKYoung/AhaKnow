import { Alert, FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { ModelSettings } from '../../../shared/types'
import { Trans, useTranslation } from 'react-i18next'
import TextFieldReset from '@/components/TextFieldReset'
import { useEffect, useState } from 'react'
import Ollama from '@/packages/models/ollama'
import platform from '@/packages/platform'
import { useAtomValue } from 'jotai'
import { languageAtom } from '@/stores/atoms'
import devLog from '../../../shared/utils/logger'

export function OllamaHostInput(props: {
    ollamaHost: string
    setOllamaHost: (host: string) => void
    className?: string
}) {
    const { t } = useTranslation()
    const language = useAtomValue(languageAtom)
    return (
        <>
            <TextFieldReset
                label={t('api host')}
                value={props.ollamaHost}
                resetValue='http://localhost:11434'
                onChange={props.setOllamaHost}
                fullWidth
                className={props.className}
            />
            {
                props.ollamaHost
                && props.ollamaHost.length > 16
                && !props.ollamaHost.includes('localhost')
                && !props.ollamaHost.includes('127.0.0.1') && (
                    <Alert icon={false} severity='info' className='my-4'>
                        <Trans i18nKey='Please ensure that the Remote Ollama Service is able to connect remotely. For more details, refer to <a>this tutorial</a>.'
                            components={{
                                a: <a className='cursor-pointer font-bold' onClick={() => {
                                    platform.openLink(`https://ahaknow.com/redirect_app/ollama_guide/${language}`)
                                }}></a>,
                            }}
                        />
                    </Alert>
                )
            }
        </>
    )
}

export function OllamaModelSelect(props: {
    ollamaModel: ModelSettings['ollamaModel']
    setOlamaModel: (model: ModelSettings['ollamaModel']) => void
    ollamaHost: string
    className?: string
}) {
    const { t } = useTranslation()
    const [models, setModels] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!props.ollamaHost) {
            setLoading(false)
            setError(t('Please enter a valid Ollama host address'))
            return
        }

        setLoading(true)
        setError(null)

        const model = new Ollama({
            ollamaHost: props.ollamaHost,
            ollamaModel: props.ollamaModel,
            temperature: 0.5
        })

        model.listModels().then((models) => {
            setModels(models)
            if (models.length > 0 && props.ollamaModel && !models.includes(props.ollamaModel)) {
                props.setOlamaModel(models[0])
            }
            setLoading(false)
        }).catch(err => {
            devLog.error('Failed to fetch Ollama models:', err)
            setError(t('Cannot connect to Ollama. Make sure the service is running at the specified address.'))
            setLoading(false)
        })
    }, [props.ollamaHost, t])

    return (
        <div className={props.className}>
            {error && (
                <Alert severity="warning" className="mb-2">
                    {error}
                </Alert>
            )}
            <FormControl fullWidth variant="outlined" margin="dense">
                <InputLabel htmlFor="ollama-model-select">{t('model')}</InputLabel>
                <Select
                    label={t('model')}
                    id="ollama-model-select"
                    value={props.ollamaModel || ''}
                    onChange={(e) =>
                        props.setOlamaModel(e.target.value)
                    }
                    disabled={loading || !!error}
                >
                    {loading && (
                        <MenuItem value="">
                            <em>{t('Loading...')}</em>
                        </MenuItem>
                    )}
                    {!loading && error && (
                        <MenuItem value="">
                            <em>{t('No models available - Service not running')}</em>
                        </MenuItem>
                    )}
                    {!loading && !error && models.length === 0 && (
                        <MenuItem value="">
                            <em>{t('No models found')}</em>
                        </MenuItem>
                    )}
                    {models.map((model) => (
                        <MenuItem key={model} value={model}>
                            {model}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </div>
    )
}
