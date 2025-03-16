import { Alert, FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { ModelSettings } from '../../../shared/types'
import { Trans, useTranslation } from 'react-i18next'
import TextFieldReset from '@/components/TextFieldReset'
import { useEffect, useState } from 'react'
import LMStudio from '@/packages/models/lmstudio'
import platform from '@/packages/platform'
import { useAtomValue } from 'jotai'
import { languageAtom } from '@/stores/atoms'
import devLog from '../../../shared/utils/logger'

export function LMStudioHostInput(props: {
    LMStudioHost: string
    setLMStudioHost: (host: string) => void
    className?: string
}) {
    const { t } = useTranslation()
    const language = useAtomValue(languageAtom)
    return (
        <>
            <TextFieldReset
                label={t('api host')}
                value={props.LMStudioHost}
                resetValue='http://localhost:1234'
                onChange={props.setLMStudioHost}
                fullWidth
                className={props.className}
            />
            {
                props.LMStudioHost
                && props.LMStudioHost.length > 16
                && !props.LMStudioHost.includes('localhost')
                && !props.LMStudioHost.includes('127.0.0.1') && (
                    <Alert icon={false} severity='info' className='my-4'>
                        <Trans i18nKey='Please ensure that the Remote LM Studio Service is able to connect remotely. For more details, refer to <a>this tutorial</a>.'
                            components={{
                                a: <a className='cursor-pointer font-bold' onClick={() => {
                                    platform.openLink(`https://ahaknow.com/redirect_app/lm_studio_guide/${language}`)
                                }}></a>,
                            }}
                        />
                    </Alert>
                )
            }
        </>
    )
}

export function LMStudioModelSelect(props: {
    LMStudioModel: ModelSettings['lmStudioModel']
    setLMStudioModel: (model: ModelSettings['lmStudioModel']) => void
    LMStudioHost: string
    className?: string
}) {
    const { t } = useTranslation()
    const [models, setModels] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!props.LMStudioHost) {
            setLoading(false)
            setError(t('Please enter a valid LM Studio host address'))
            return
        }

        setLoading(true)
        setError(null)

        const model = new LMStudio({
            lmStudioHost: props.LMStudioHost,
            lmStudioModel: props.LMStudioModel,
            temperature: 0.5
        })

        model.listModels().then((models) => {
            setModels(models)
            if (models.length > 0 && props.LMStudioModel && !models.includes(props.LMStudioModel)) {
                props.setLMStudioModel(models[0])
            }
            setLoading(false)
        }).catch(err => {
            devLog.error('Failed to fetch LM Studio models:', err)
            setError(t('Cannot connect to LM Studio. Make sure the service is running at the specified address.'))
            setLoading(false)
        })
    }, [props.LMStudioHost, t])

    return (
        <div className={props.className}>
            {error && (
                <Alert severity="warning" className="mb-2">
                    {error}
                </Alert>
            )}
            <FormControl fullWidth variant="outlined" margin="dense">
                <InputLabel htmlFor="LMStudio-model-select">{t('model')}</InputLabel>
                <Select
                    label={t('model')}
                    id="LMStudio-model-select"
                    value={props.LMStudioModel || ''}
                    onChange={(e) =>
                        props.setLMStudioModel(e.target.value)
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
