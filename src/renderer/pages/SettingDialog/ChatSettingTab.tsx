import { Button, TextField, Box, FormControlLabel, Switch, FormGroup, Badge, IconButton, useTheme, Avatar, Divider, Typography } from '@mui/material'
import { PhotoCamera, FaceRetouchingNatural } from '@mui/icons-material'
import { Settings } from '../../../shared/types'
import { useTranslation } from 'react-i18next'
import { useRef } from 'react'
import * as defaults from '../../../shared/defaults'

export default function ChatSettingTab(props: {
    settingsEdit: Settings
    setSettingsEdit: (settings: Settings) => void
}) {
    const { settingsEdit, setSettingsEdit } = props
    const { t } = useTranslation()
    const theme = useTheme()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Aha头像上传处理
    const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            // 检查文件大小，限制在2MB以内
            if (file.size > 2 * 1024 * 1024) {
                alert(t('Image size should be less than 2MB'))
                return
            }
            
            const reader = new FileReader()
            reader.onload = (e) => {
                const base64 = e.target?.result as string
                setSettingsEdit({
                    ...settingsEdit,
                    assistantAvatar: base64
                })
            }
            reader.readAsDataURL(file)
        }
    }

    // 触发文件输入
    const triggerFileInput = () => {
        fileInputRef.current?.click()
    }
    return (
        <Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3, mt: 1 }}>
                <Avatar 
                    src={settingsEdit.assistantAvatar || ''} 
                    sx={{ 
                        width: 100, 
                        height: 100, 
                        mb: 2,
                        bgcolor: theme.palette.primary.main 
                    }}
                >
                    {!settingsEdit.assistantAvatar && <FaceRetouchingNatural sx={{ fontSize: 50 }} />}
                </Avatar>
                
                <Button
                    variant="outlined"
                    startIcon={<PhotoCamera />}
                    onClick={triggerFileInput}
                    size="small"
                >
                    {t('Assistant Avatar')}
                </Button>
                
                <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    ref={fileInputRef}
                    onChange={handleAvatarUpload}
                />
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box className='mb-2'>
                <TextField
                    margin="dense"
                    label={t('Default Prompt for New Conversation')}
                    fullWidth
                    variant="outlined"
                    value={settingsEdit.defaultPrompt || ''}
                    multiline
                    maxRows={8}
                    onChange={(e) =>
                        setSettingsEdit({
                            ...settingsEdit,
                            defaultPrompt: e.target.value,
                        })
                    }
                />
                <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    sx={{ opacity: 0.5, textTransform: 'none' }}
                    onClick={() => {
                        setSettingsEdit({
                            ...settingsEdit,
                            defaultPrompt: defaults.getDefaultPrompt(),
                        })
                    }}
                >
                    {t('Reset to Default')}
                </Button>
            </Box>

            <FormGroup>
                <FormControlLabel
                    control={<Switch />}
                    label={t('Auto-Generate Chat Titles')}
                    checked={settingsEdit.autoGenerateTitle}
                    onChange={(e, checked) => {
                        setSettingsEdit({
                            ...settingsEdit,
                            autoGenerateTitle: checked,
                        })
                    }}
                />
            </FormGroup>
            <FormGroup>
                <FormControlLabel
                    control={<Switch />}
                    label={t('Spell Check')}
                    checked={settingsEdit.spellCheck}
                    onChange={(e, checked) => {
                        setSettingsEdit({
                            ...settingsEdit,
                            spellCheck: checked,
                        })
                    }}
                />
            </FormGroup>
            <FormGroup>
                <FormControlLabel
                    control={<Switch />}
                    label={t('Markdown Rendering')}
                    checked={settingsEdit.enableMarkdownRendering}
                    onChange={(e, checked) => {
                        settingsEdit.enableMarkdownRendering = checked
                        setSettingsEdit({ ...settingsEdit })
                    }}
                />
            </FormGroup>
            <FormGroup>
                <FormControlLabel
                    control={<Switch />}
                    label={t('LaTeX Rendering (Requires Markdown)')}
                    checked={settingsEdit.enableLatexRendering}
                    disabled={!settingsEdit.enableMarkdownRendering}
                    onChange={(e, checked) => {
                        settingsEdit.enableLatexRendering = checked
                        setSettingsEdit({ ...settingsEdit })
                    }}
                />
            </FormGroup>
        </Box>
    )
}
