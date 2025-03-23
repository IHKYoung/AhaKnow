import { useRef } from 'react'
import {
    Box,
    Badge,
    ListItemText,
    MenuList,
    IconButton,
    Stack,
    MenuItem,
    ListItemIcon,
    Typography,
    Divider,
    useTheme,
    Tooltip,
} from '@mui/material'
import SettingsIcon from '@mui/icons-material/Settings'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useTranslation } from 'react-i18next'
import icon from './static/icon.png'
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural'
import AddIcon from '@mui/icons-material/AddCircleOutline'
import useVersion from './hooks/useVersion'
import SessionList from './components/SessionList'
import FileExplorer from './components/FileExplorer'
import * as sessionActions from './stores/sessionActions'
import MenuOpenIcon from '@mui/icons-material/MenuOpen'
import MenuIcon from '@mui/icons-material/Menu'
import { useAtom, useSetAtom } from 'jotai'
import * as atoms from './stores/atoms'
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate'
import { trackingEvent } from './packages/event'
import platform from '../renderer/packages/platform'
import ChatIcon from '@mui/icons-material/Chat'
import EditNoteIcon from '@mui/icons-material/EditNote'

// 完全展开时的宽度 rem
export const drawerWidth = 15
// 收缩时的宽度 rem
export const collapsedDrawerWidth = 3.75
// 标题区域高度 rem
export const headerHeight = 3
// 固定侧栏宽度 rem
export const fixedSidebarWidth = 3.75

interface Props {
    openPersonaWindow(): void
    openAboutWindow(): void
    setOpenSettingWindow(name: 'ai' | 'display' | null): void
}

export default function Sidebar(props: Props) {
    const { t } = useTranslation()
    const versionHook = useVersion()
    const [sidebarExpanded, setSidebarExpanded] = useAtom(atoms.sidebarExpandedAtom)
    const [appMode, setAppMode] = useAtom(atoms.appModeAtom)

    const sessionListRef = useRef<HTMLDivElement>(null)
    const handleCreateNewSession = () => {
        sessionActions.createEmpty('chat')
        if (sessionListRef.current) {
            sessionListRef.current.scrollTo(0, 0)
        }
        trackingEvent('create_new_conversation', { event_category: 'user' })
    }

    const theme = useTheme()

    return (
        <div className="fixed top-0 left-0 h-full z-50 flex">
            {/* 固定主侧栏 */}
            <div
                className="h-full flex flex-col items-center py-4"
                style={{
                    width: `${fixedSidebarWidth}rem`,
                    borderRightWidth: '1px',
                    borderRightStyle: 'solid',
                    borderRightColor: `var(--black-alpha-06)`,
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: `var(--shadow-medium)`,
                }}
            >
                {/* Logo */}
                <a
                    href="https://ahaknow.com"
                    target="_blank"
                    className="mb-4"
                    onClick={(e) => {
                        // 阻止默认行为，防止立即跳转
                        e.preventDefault();
                        // 获取图标元素
                        const imgElement = e.currentTarget.querySelector('img');
                        if (imgElement) {
                            // 添加跳动动画类
                            imgElement.classList.add('bounce');
                            // 动画结束后移除类
                            setTimeout(() => {
                                imgElement.classList.remove('bounce');
                                // 动画结束后跳转
                                window.open('https://ahaknow.com', '_blank');
                            }, 500);
                        }
                    }}
                >
                    <img src={icon} className="w-8 h-8" />
                </a>

                {/* 收缩/展开按钮 */}
                <Tooltip title={sidebarExpanded ? t('Collapse Sidebar') : t('Expand Sidebar')} placement="right">
                    <IconButton 
                        onClick={() => setSidebarExpanded(!sidebarExpanded)}
                        className="my-2"
                    >
                        {sidebarExpanded ? <MenuOpenIcon style={{ fontSize: '24px' }} /> : <MenuIcon style={{ fontSize: '24px' }} />}
                    </IconButton>
                </Tooltip>

                {/* 新建按钮 */}
                <Tooltip title={appMode === 'chat' ? t('New Chat') : t('New File')} placement="right">
                    <IconButton 
                        onClick={appMode === 'chat' ? handleCreateNewSession : () => {
                            // Create new file in writing mode
                            const writingDirectoryAtom = atoms.writingDirectoryAtom
                            const [writingDirectory] = useAtom(writingDirectoryAtom)
                            if (!writingDirectory) {
                                // Need to select directory first
                                platform.selectDirectory().then((dir: string | null) => {
                                    if (dir) {
                                        const [, setWritingDirectory] = useAtom(writingDirectoryAtom)
                                        setWritingDirectory(dir)
                                    }
                                })
                            }
                        }}
                        className="my-2"
                    >
                        <AddIcon style={{ fontSize: '24px' }} />
                    </IconButton>
                </Tooltip>

                {/* 模式切换按钮 */}
                <Tooltip title={t('Chat Mode')} placement="right">
                    <IconButton 
                        onClick={() => setAppMode('chat')} 
                        color={appMode === 'chat' ? 'primary' : 'default'}
                        className="my-2"
                    >
                        <ChatIcon style={{ fontSize: '24px' }} />
                    </IconButton>
                </Tooltip>

                <Tooltip title={t('Writing Mode')} placement="right">
                    <IconButton 
                        onClick={() => setAppMode('writing')} 
                        color={appMode === 'writing' ? 'primary' : 'default'}
                        className="my-2"
                    >
                        <EditNoteIcon style={{ fontSize: '24px' }} />
                    </IconButton>
                </Tooltip>

                {/* 底部菜单 */}
                <div className="mt-auto flex flex-col items-center">
                    <Tooltip title={t('AI Persona')} placement="right">
                        <IconButton onClick={props.openPersonaWindow} className="my-1">
                            <FaceRetouchingNaturalIcon style={{ fontSize: '24px' }} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title={t('Settings')} placement="right">
                        <IconButton onClick={() => props.setOpenSettingWindow('ai')} className="my-1">
                            <SettingsIcon style={{ fontSize: '24px' }} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title={t('About')} placement="right">
                        <IconButton onClick={props.openAboutWindow} className="my-1">
                            <InfoOutlinedIcon style={{ fontSize: '24px' }} />
                        </IconButton>
                    </Tooltip>
                </div>
            </div>

            {/* 可展开/收缩的内容侧栏 */}
            <div
                className="h-full"
                style={{
                    boxSizing: 'border-box',
                    width: sidebarExpanded ? `${drawerWidth}rem` : '0',
                    borderRightWidth: '1px',
                    borderRightStyle: 'solid',
                    borderRightColor: `var(--black-alpha-06)`,
                    backgroundColor: theme.palette.background.paper,
                    transition: 'width 0.3s ease-in-out',
                    boxShadow: `var(--shadow-medium)`,
                    overflow: 'hidden',
                }}
            >
                <div className="ToolBar h-full">
                    <Stack
                        className="pt-3 px-3"
                        sx={{
                            height: '100%',
                        }}
                    >
                        <Box 
                            className="flex justify-between items-center"
                            sx={{ 
                                height: `${headerHeight}rem`,
                                mb: 1
                            }}
                        >
                            <Typography variant="h6">
                                {appMode === 'chat' ? t('Chats') : t('Files')}
                            </Typography>
                        </Box>

                        {appMode === 'chat' && (
                            <SessionList sessionListRef={sessionListRef} />
                        )}

                        {appMode === 'writing' && (
                            <FileExplorer />
                        )}
                    </Stack>
                </div>
            </div>
        </div>
    )
}
