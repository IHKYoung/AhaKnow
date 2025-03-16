import { Select, MenuItem, FormControl, InputLabel, TextField, Alert } from '@mui/material'
import { ModelSettings } from '../../shared/types'
import { useTranslation } from 'react-i18next'
import { models } from '../packages/models/siliconflow'
import { useState, useEffect } from 'react'
import devLog from '../../shared/utils/logger'

export interface Props {
    model: ModelSettings['siliconCloudModel']
    siliconflowCustomModel: ModelSettings['openaiCustomModel']
    onChange(model: ModelSettings['siliconCloudModel'], siliconflowCustomModel: ModelSettings['openaiCustomModel']): void
    className?: string
    apiKey?: string
}

export default function SiliconFlowModelSelect(props: Props) {
    const { t } = useTranslation()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        // 检查API密钥是否存在
        if (props.apiKey === undefined || props.apiKey === '') {
            devLog.error(t('Please enter a valid API key'))
            setError(t('Please enter a valid API key'))
        } else {
            setError(null)
        }
    }, [props.apiKey, t])

    return (
        <div className={props.className}>
            {error && (
                <Alert severity="warning" className="mb-2">
                    {error}
                </Alert>
            )}
            <FormControl fullWidth variant="outlined" margin="dense">
                <InputLabel htmlFor="model-select">{t('siliconCloudModel')}</InputLabel>
                <Select
                    label={t('siliconCloudModel')}
                    id="model-select"
                    value={props.model || ''}
                    onChange={(e) => props.onChange(e.target.value as ModelSettings['siliconCloudModel'], props.siliconflowCustomModel)}
                    disabled={!!error}
                >
                    {loading && (
                        <MenuItem value="">
                            <em>{t('Loading...')}</em>
                        </MenuItem>
                    )}
                    {!loading && error && (
                        <MenuItem value="">
                            <em>{t('No models available - API key required')}</em>
                        </MenuItem>
                    )}
                    {models.map((model) => (
                        <MenuItem key={model} value={model}>
                            {model}
                        </MenuItem>
                    ))}
                    <MenuItem key="custom-model" value={'custom-model'}>
                        {t('Custom Model')}
                    </MenuItem>
                </Select>
            </FormControl>
            {props.model === 'custom-model' && (
                <TextField
                    margin="dense"
                    label={t('Custom Model Name')}
                    type="text"
                    fullWidth
                    variant="outlined"
                    value={props.siliconflowCustomModel || ''}
                    onChange={(e) =>
                        props.onChange(props.model, e.target.value.trim())
                    }
                    disabled={!!error}
                />
            )}
        </div>
    )
}
