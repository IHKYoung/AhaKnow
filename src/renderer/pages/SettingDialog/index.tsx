import React, { useEffect } from 'react'
import { Button, Tabs, Tab, Dialog, DialogContent, DialogActions, DialogTitle, Box } from '@mui/material'
import { Settings, SettingWindowTab, Theme } from '../../../shared/types'
import { useTranslation } from 'react-i18next'
import { useAtom } from 'jotai'
import { settingsAtom } from '../../stores/atoms'
import { switchTheme } from '../../hooks/useAppTheme'
import FaceRetouchingNaturalOutlinedIcon from '@mui/icons-material/FaceRetouchingNaturalOutlined';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import ChatSettingTab from './ChatSettingTab'
import DisplaySettingTab from './DisplaySettingTab'
import ModelSettingTab from './ModelSettingTab'
import MiscellaneousSettingTab from './MiscellaneousSettingTab'
import ProfileSettingTab from './ProfileSettingTab'
import SettingsIcon from '@mui/icons-material/Settings'
import PersonIcon from '@mui/icons-material/Person'
import { trackingEvent } from '@/packages/event'

interface Props {
    open: boolean
    targetTab?: SettingWindowTab
    close(): void
}

export default function SettingWindow(props: Props) {
    const { t } = useTranslation()
    const [settings, setSettings] = useAtom(settingsAtom)

    // 标签页控制
    const [currentTab, setCurrentTab] = React.useState<SettingWindowTab>('ai')
    useEffect(() => {
        if (props.targetTab) {
            setCurrentTab(props.targetTab)
        }
    }, [props.targetTab, props.open])
    useEffect(() => {
        if (props.open) {
            trackingEvent('setting_window', { event_category: 'screen_view' })
        }
    }, [props.open])

    const [settingsEdit, _setSettingsEdit] = React.useState<Settings>(settings)
    const setSettingsEdit = (updated: Settings) => {
        _setSettingsEdit(updated)
    }

    useEffect(() => {
        _setSettingsEdit(settings)
    }, [settings])

    const onSave = () => {
        setSettings(settingsEdit)
        // 现在点击保存时，使用 updateThemeAtom=true 来更新主题设置并应用
        switchTheme(settingsEdit.theme ?? Theme.FollowSystem, true)
        props.close()
    }

    const onCancel = () => {
        props.close()
        // 需要保持在取消时，恢复到之前的设置，不更新 themeAtom
        // 首先恢复设置编辑状态
        setSettingsEdit(settings)
        // 然后保持当前主题不变
        switchTheme(settings.theme ?? Theme.FollowSystem, false)
    }

    const changeThemeWithPreview = (newMode: Theme) => {
        setSettingsEdit({ ...settingsEdit, theme: newMode })
        // 只更新 activeThemeAtom 来预览，不更新 themeAtom
        switchTheme(newMode, false)
    }

    return (
        <Dialog open={props.open} onClose={onCancel} fullWidth>
            <DialogTitle>{t('Settings')}</DialogTitle>
            <DialogContent>
                <Box
                    sx={{
                        borderBottom: 1,
                        borderColor: 'divider',
                        marginBottom: '20px',
                    }}
                >
                    <Tabs
                        value={currentTab}
                        onChange={(_, value) => setCurrentTab(value)}
                        variant="scrollable"
                        scrollButtons
                        allowScrollButtonsMobile
                    >
                        <Tab
                            value="ai"
                            label={
                                <span className="inline-flex justify-center items-center">
                                    <FaceRetouchingNaturalOutlinedIcon fontSize="small" style={{ marginRight: 5 }} />
                                    <span>{t('Model')}</span>
                                </span>
                            }
                        />
                        <Tab
                            value="display"
                            label={
                                <span className="inline-flex justify-center items-center">
                                    <SettingsBrightnessIcon fontSize="small" style={{ marginRight: 5 }} />
                                    <span>{t('Display')}</span>
                                </span>
                            }
                        />
                        <Tab
                            value="chat"
                            label={
                                <span className="inline-flex justify-center items-center">
                                    <ChatOutlinedIcon fontSize="small" style={{ marginRight: 5 }} />
                                    <span>{t('Chat')}</span>
                                </span>
                            }
                        />
                        <Tab
                            value="miscellaneous"
                            label={
                                <span className="inline-flex justify-center items-center">
                                    <SettingsIcon fontSize="small" style={{ marginRight: 5 }} />
                                    <span>{t('Miscellaneous')}</span>
                                </span>
                            }
                        />
                        {/* 考虑开通Premium之后才开启 */}
                        <Tab
                            value="profile"
                            label={
                                <span className="inline-flex justify-center items-center">
                                    <PersonIcon fontSize="small" style={{ marginRight: 5 }} />
                                    <span>{t('Profile')}</span>
                                </span>
                            }
                        />
                        {/* <Tab label={t('Premium')} value='premium' /> */}
                    </Tabs>
                </Box>

                {currentTab === 'ai' && (
                    <ModelSettingTab
                        settingsEdit={settingsEdit}
                        setSettingsEdit={(updated) => {
                            setSettingsEdit({ ...settingsEdit, ...updated })
                        }}
                    />
                )}

                {currentTab === 'display' && (
                    <DisplaySettingTab
                        settingsEdit={settingsEdit}
                        setSettingsEdit={(updated) => {
                            setSettingsEdit({ ...settingsEdit, ...updated })
                        }}
                        changeModeWithPreview={changeThemeWithPreview}
                    />
                )}

                {currentTab === 'chat' && (
                    <ChatSettingTab
                        settingsEdit={settingsEdit}
                        setSettingsEdit={(updated) => {
                            setSettingsEdit({ ...settingsEdit, ...updated })
                        }}
                    />
                )}

                {currentTab === 'miscellaneous' && (
                    <MiscellaneousSettingTab
                        settingsEdit={settingsEdit}
                        setSettingsEdit={(updated) => {
                            setSettingsEdit({ ...settingsEdit, ...updated })
                        }}
                        onCancel={onCancel}
                    />
                )}

                {currentTab === 'profile' && (
                    <ProfileSettingTab
                        settingsEdit={settingsEdit}
                        setSettingsEdit={(updated) => {
                            setSettingsEdit({ ...settingsEdit, ...updated })
                        }}
                    />
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onCancel}>{t('Cancel')}</Button>
                <Button onClick={onSave}>{t('Save')}</Button>
            </DialogActions>
        </Dialog>
    )
}
