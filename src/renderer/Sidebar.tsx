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
} from '@mui/material'
import SettingsIcon from '@mui/icons-material/Settings'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useTranslation } from 'react-i18next'
import icon from './static/icon.png'
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural'
import AddIcon from '@mui/icons-material/AddCircleOutline'
import useVersion from './hooks/useVersion'
import SessionList from './components/SessionList'
import * as sessionActions from './stores/sessionActions'
import MenuOpenIcon from '@mui/icons-material/MenuOpen'
import MenuIcon from '@mui/icons-material/Menu'
import { useAtom, useSetAtom } from 'jotai'
import * as atoms from './stores/atoms'
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate'
import { trackingEvent } from './packages/event'

// 完全展开时的宽度 rem
export const drawerWidth = 15
// 收缩时的宽度 rem
export const collapsedDrawerWidth = 3.75
// 标题区域高度 rem
export const headerHeight = 3

interface Props {
    openPersonaWindow(): void
    openAboutWindow(): void
    setOpenSettingWindow(name: 'ai' | 'display' | null): void
}

export default function Sidebar(props: Props) {
    const { t } = useTranslation()
    const versionHook = useVersion()
    const [sidebarExpanded, setSidebarExpanded] = useAtom(atoms.sidebarExpandedAtom)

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
        <div
            className="fixed top-0 left-0 h-full z-50"
            style={{
                boxSizing: 'border-box',
                width: sidebarExpanded ? `${drawerWidth}rem` : `${collapsedDrawerWidth}rem`,
                borderRightWidth: '1px',
                borderRightStyle: 'solid',
                borderRightColor: `var(--black-alpha-06)`,
                backgroundColor: theme.palette.background.paper,
                transition: 'width 0.3s ease-in-out',
                boxShadow: `var(--shadow-medium)`,
            }}
        >
            <div className="ToolBar h-full">
                <Stack
                    className="pt-3 pl-2 pr-1"
                    sx={{
                        height: '100%',
                    }}
                >
                    <Box 
                        className="flex justify-between items-center px-2"
                        sx={{ 
                            height: `${headerHeight}rem`,
                            mb: 1
                        }}
                    >
                        {sidebarExpanded ? (
                            <>
                                <Box>
                                    <a
                                        href="https://ahaknow.com"
                                        target="_blank"
                                        className="flex items-center no-underline"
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
                                        <img src={icon} className="w-8 h-8 mr-3" />
                                        <div className="flex flex-col items-start">
                                            <span className="text-2xl font-bold">AhaKnow</span>
                                        </div>
                                    </a>
                                </Box>
                                <IconButton onClick={() => setSidebarExpanded(false)}>
                                    <MenuOpenIcon />
                                </IconButton>
                            </>
                        ) : (
                            <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                                <IconButton onClick={() => setSidebarExpanded(true)}>
                                    <MenuIcon />
                                </IconButton>
                            </Box>
                        )}
                    </Box>

                    {sidebarExpanded && (
                        <SessionList sessionListRef={sessionListRef} />
                    )}
                    {!sidebarExpanded && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                            <IconButton onClick={handleCreateNewSession}>
                                <AddIcon />
                            </IconButton>
                        </Box>
                    )}

                    {/* 使用阴影容器作为分割线 */}
                    <Box 
                        sx={{ 
                            mt: 'auto',
                            pt: 2,
                            boxShadow: `var(--shadow-inset)`,
                            backgroundColor: theme.palette.background.paper,
                        }}
                    >
                        {sidebarExpanded ? (
                            <MenuList sx={{ marginBottom: '8px' }}>
                                <MenuItem onClick={handleCreateNewSession} sx={{ padding: '0.2rem 0.1rem', margin: '0.1rem' }}>
                                    <ListItemIcon>
                                        <IconButton>
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    </ListItemIcon>
                                    <ListItemText>{t('New Chat')}</ListItemText>
                                    <Typography variant="body2" color="text.secondary">
                                        {/* ⌘N */}
                                    </Typography>
                                </MenuItem>

                                <MenuItem onClick={props.openPersonaWindow} sx={{ padding: '0.2rem 0.1rem', margin: '0.1rem' }}>
                                    <ListItemIcon>
                                        <IconButton>
                                            <FaceRetouchingNaturalIcon fontSize="small" />
                                        </IconButton>
                                    </ListItemIcon>
                                    <ListItemText>
                                        <Typography>{t('My Personas')}</Typography>
                                    </ListItemText>
                                </MenuItem>

                                <MenuItem
                                    onClick={() => {
                                        props.setOpenSettingWindow('ai')
                                    }}
                                    sx={{ padding: '0.2rem 0.1rem', margin: '0.1rem' }}
                                >
                                    <ListItemIcon>
                                        <IconButton>
                                            <SettingsIcon fontSize="small" />
                                        </IconButton>
                                    </ListItemIcon>
                                    <ListItemText>{t('Settings')}</ListItemText>
                                    <Typography variant="body2" color="text.secondary">
                                        {/* ⌘N */}
                                    </Typography>
                                </MenuItem>

                                <MenuItem onClick={props.openAboutWindow} sx={{ padding: '0.2rem 0.1rem', margin: '0.1rem' }}>
                                    <ListItemIcon>
                                        <IconButton>
                                            <InfoOutlinedIcon fontSize="small" />
                                        </IconButton>
                                    </ListItemIcon>
                                    <ListItemText>
                                        <Badge
                                            color="primary"
                                            variant="dot"
                                            invisible={!versionHook.needCheckUpdate}
                                            sx={{ paddingRight: '8px' }}
                                        >
                                            <Typography sx={{ opacity: 0.5 }}>
                                                {t('About')}
                                                {/\d/.test(versionHook.version) ? `(${versionHook.version})` : ''}
                                            </Typography>
                                        </Badge>
                                    </ListItemText>
                                </MenuItem>
                            </MenuList>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2, gap: 2 }}>
                                <IconButton onClick={props.openPersonaWindow}>
                                    <FaceRetouchingNaturalIcon />
                                </IconButton>
                                <IconButton onClick={() => props.setOpenSettingWindow('ai')}>
                                    <SettingsIcon />
                                </IconButton>
                                <IconButton onClick={props.openAboutWindow}>
                                    <Badge
                                        color="primary"
                                        variant="dot"
                                        invisible={!versionHook.needCheckUpdate}
                                    >
                                        <InfoOutlinedIcon />
                                    </Badge>
                                </IconButton>
                            </Box>
                        )}
                    </Box>
                </Stack>
            </div>
        </div>
    )
}
