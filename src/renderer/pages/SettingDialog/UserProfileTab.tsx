import React, { useRef } from 'react'
import { TextField, Box, Typography, Avatar, Button, useTheme } from '@mui/material'
import { Settings } from '../../../shared/types'
import { useTranslation } from 'react-i18next'
import { AccountCircle, PhotoCamera } from '@mui/icons-material'

export default function UserProfileTab(props: {
    settingsEdit: Settings
    setSettingsEdit: (settings: Settings) => void
}) {
    const { settingsEdit, setSettingsEdit } = props
    const { t } = useTranslation()
    const theme = useTheme()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // 处理头像上传
    const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (e) => {
                const base64 = e.target?.result as string
                setSettingsEdit({
                    ...settingsEdit,
                    userAvatar: base64
                })
            }
            reader.readAsDataURL(file)
        }
    }

    // 触发文件选择对话框
    const triggerFileInput = () => {
        fileInputRef.current?.click()
    }

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                {t('User Profile')}
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                <Avatar 
                    src={settingsEdit.userAvatar || ''} 
                    sx={{ 
                        width: 100, 
                        height: 100, 
                        mb: 2,
                        bgcolor: theme.palette.primary.main 
                    }}
                >
                    {!settingsEdit.userAvatar && <AccountCircle sx={{ fontSize: 60 }} />}
                </Avatar>
                
                <Button
                    variant="outlined"
                    startIcon={<PhotoCamera />}
                    onClick={triggerFileInput}
                >
                    {t('Upload Avatar')}
                </Button>
                
                <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    ref={fileInputRef}
                    onChange={handleAvatarUpload}
                />
            </Box>

            <Box sx={{ mb: 3 }}>
                <TextField
                    margin="dense"
                    label={t('Your Name')}
                    fullWidth
                    variant="outlined"
                    value={settingsEdit.userName || ''}
                    onChange={(e) =>
                        setSettingsEdit({
                            ...settingsEdit,
                            userName: e.target.value,
                        })
                    }
                    placeholder={t('How would you like the ZhiJi to address you?') || ''}
                />
            </Box>

            <Box sx={{ mb: 3 }}>
                <TextField
                    margin="dense"
                    label={t('About You')}
                    fullWidth
                    variant="outlined"
                    value={settingsEdit.userDescription || ''}
                    multiline
                    rows={4}
                    onChange={(e) =>
                        setSettingsEdit({
                            ...settingsEdit,
                            userDescription: e.target.value,
                        })
                    }
                    placeholder={t('Tell the ZhiJi about yourself (background, interests, etc.)') || ''}
                />
            </Box>

            <Box sx={{ mb: 3 }}>
                <TextField
                    margin="dense"
                    label={t('Your Preferences')}
                    fullWidth
                    variant="outlined"
                    value={settingsEdit.userPreferences || ''}
                    multiline
                    rows={4}
                    onChange={(e) =>
                        setSettingsEdit({
                            ...settingsEdit,
                            userPreferences: e.target.value,
                        })
                    }
                    placeholder={t('How would you like the ZhiJi to respond? (tone, style, level of detail, etc.)') || ''}
                />
            </Box>
        </Box>
    )
}
