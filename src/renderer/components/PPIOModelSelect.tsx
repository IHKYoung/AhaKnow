import { Select, MenuItem, FormControl, InputLabel, TextField, Alert } from '@mui/material'
import { ModelSettings } from '../../shared/types'
import { useTranslation } from 'react-i18next'
import { useState, useEffect } from 'react'
import devLog from '../../shared/utils/logger'

export interface Props {
    model: ModelSettings['ppioModel']
    ppioHost: string
    onChange(model: string): void
    className?: string
}

export default function PPIOModelSelect(props: Props) {
    const { t } = useTranslation()
    const [models, setModels] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [currentModel, setCurrentModel] = useState(props.model)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!props.ppioHost) {
            setLoading(false)
            setError(t('Please enter a valid PPIO host address'))
            return
        }

        setLoading(true)
        setError(null)

        const fetchModels = async () => {
            try {
                const response = await fetch(`${props.ppioHost}/models`)
                const data = await response.json()
                if (data.data) {
                    const modelIds = data.data.map((m: any) => m.id)
                    setModels(modelIds)
                    
                    // 如果当前模型不在列表中，但列表不为空，则选择第一个可用模型
                    if (modelIds.length > 0 && !modelIds.includes(currentModel)) {
                        setCurrentModel(modelIds[0])
                        props.onChange(modelIds[0])
                    }
                }
                setLoading(false)
            } catch (error) {
                devLog.error('Failed to fetch PPIO models:', error)
                setError(t('Cannot connect to PPIO. Make sure the service is running at the specified address.'))
                setLoading(false)
            }
        }
        
        fetchModels()
    }, [props.ppioHost, currentModel, props.onChange, t])

    // 当外部传入的模型值变化时更新内部状态
    useEffect(() => {
        if (props.model !== currentModel) {
            setCurrentModel(props.model)
        }
    }, [props.model])

    return (
        <div className={props.className}>
            {error && (
                <Alert severity="warning" className="mb-2">
                    {error}
                </Alert>
            )}
            <FormControl fullWidth variant="outlined" margin="dense">
                <InputLabel htmlFor="model-select">{t('Model')}</InputLabel>
                <Select
                    label={t('Model')}
                    id="model-select"
                    value={models.includes(currentModel) ? currentModel : ''}
                    onChange={(e) => {
                        const newModel = e.target.value as string
                        setCurrentModel(newModel)
                        props.onChange(newModel)
                    }}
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