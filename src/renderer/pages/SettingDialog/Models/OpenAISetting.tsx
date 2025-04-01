import { Typography, Box } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { ModelSettings } from '../../../../shared/types'
import { Accordion, AccordionSummary, AccordionDetails } from '../../../components/Accordion'
import TemperatureSlider from '../../../components/TemperatureSlider'
import TopPSlider from '../../../components/TopPSlider'
import PasswordTextField from '../../../components/PasswordTextField'
import MaxContextMessageCountSlider from '../../../components/MaxContextMessageCountSlider'
import OpenAIModelSelect from '../../../components/OpenAIModelSelect'
import TextFieldReset from '@/components/TextFieldReset'

interface ModelConfigProps {
    settingsEdit: ModelSettings
    setSettingsEdit: (settings: ModelSettings) => void
}

export default function OpenAISetting(props: ModelConfigProps) {
    const { settingsEdit, setSettingsEdit } = props
    const { t } = useTranslation()
    return (
        <Box>
            <PasswordTextField
                label={t('Api Key')}
                value={settingsEdit.openaiKey}
                setValue={(value) => {
                    setSettingsEdit({ ...settingsEdit, openaiKey: value })
                }}
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
            />
            <>
                <TextFieldReset
                    margin="dense"
                    label={t('API Host')}
                    type="text"
                    fullWidth
                    variant="outlined"
                    value={settingsEdit.apiHost}
                    placeholder="https://api.openai.com"
                    resetValue='https://api.openai.com'
                    onChange={(value) => {
                        value = value.trim()
                        if (value.length > 4 && !value.startsWith('http')) {
                            value = 'https://' + value
                        }
                        setSettingsEdit({ ...settingsEdit, apiHost: value })
                    }}
                />
            </>
            <Accordion>
                <AccordionSummary aria-controls="panel1a-content">
                    <Typography>
                        {t('Model')} & {t('Token')}{' '}
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <OpenAIModelSelect
                        model={settingsEdit.model}
                        openaiCustomModel={settingsEdit.openaiCustomModel}
                        onChange={(model, openaiCustomModel) =>
                            setSettingsEdit({ ...settingsEdit, model, openaiCustomModel })
                        }
                    />

                    <TemperatureSlider
                        value={settingsEdit.temperature}
                        onChange={(value) => setSettingsEdit({ ...settingsEdit, temperature: value })}
                    />
                    <TopPSlider
                        topP={settingsEdit.topP}
                        setTopP={(v) => setSettingsEdit({ ...settingsEdit, topP: v })}
                    />
                    <MaxContextMessageCountSlider
                        value={settingsEdit.openaiMaxContextMessageCount}
                        onChange={(v) => setSettingsEdit({ ...settingsEdit, openaiMaxContextMessageCount: v })}
                    />
                </AccordionDetails>
            </Accordion>
        </Box>
    )
}
