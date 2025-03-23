import { 
    Avatar, 
    Box, 
    Button,
    Grid, 
    IconButton, 
    Typography, 
    useTheme 
} from '@mui/material';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import PersonIcon from '@mui/icons-material/Person';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import SettingsIcon from '@mui/icons-material/Settings';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import { Message, SessionType } from '../../shared/types';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
    settingsAtom,
    openSettingDialogAtom,
    currentSessionIdAtom,
    currentSessionNameAtom,
    currsentSessionPicUrlAtom,
    temporaryDisableLatexAtom,
    showMessageTimestampAtom,
    showModelNameAtom,
    showTokenCountAtom,
    showWordCountAtom,
    showTokenUsedAtom,
    enableMarkdownRenderingAtom
} from '../stores/atoms';
import * as scrollActions from '../stores/scrollActions';
import Markdown from './Markdown';
import '../static/Block.css';
import MessageErrTips from './MessageErrTips';
import * as dateFns from "date-fns";
import { cn } from '@/lib/utils';
import { estimateTokensFromMessages } from '@/packages/token';
import { countWord } from '@/packages/word-count';
import MessageContextMenu from './MessageContextMenu';

export interface Props {
    id?: string
    sessionId: string
    sessionType: SessionType
    msg: Message
    className?: string
    collapseThreshold?: number
    hiddenButtonGroup?: boolean
    small?: boolean
    messageIndex?: number
    onDelete?: (id: string) => void
    onCopy?: (text: string) => void
    onRetry?: () => void
}

export default function Message(props: Props) {
    const { t } = useTranslation()
    const theme = useTheme()

    const [settings] = useAtom(settingsAtom)
    const [, setOpenSettingDialog] = useAtom(openSettingDialogAtom)
    const [currentSessionId] = useAtom(currentSessionIdAtom)
    const [sessionName] = useAtom(currentSessionNameAtom)
    const [currentSessionPicUrl] = useAtom(currsentSessionPicUrlAtom)
    const [temporaryDisableLatex, setTemporaryDisableLatex] = useAtom(temporaryDisableLatexAtom)

    const { msg, className, collapseThreshold, hiddenButtonGroup, small, messageIndex = 0, onDelete, onCopy, onRetry } = props

    const needCollapse = collapseThreshold
        && (JSON.stringify(msg.content)).length > collapseThreshold

    const [isCollapsed, setIsCollapsed] = useState(needCollapse)
    const [isHovered, setIsHovered] = useState(false);
    const [deleteConfirmMode, setDeleteConfirmMode] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState<string | null>(null);

    const [anchorPosition, setAnchorPosition] = useState<{ mouseX: number; mouseY: number } | null>(null);
    const [selectedText, setSelectedText] = useState('');
    const [selectedRange, setSelectedRange] = useState<{start: number, end: number} | null>(null);

    const handleContextMenu = (event: React.MouseEvent) => {
        event.preventDefault()
        const selection = window.getSelection()
        if (selection && selection.toString()) {
            setSelectedText(selection.toString())
            const range = selection.getRangeAt(0)
            setSelectedRange({
                start: range.startOffset,
                end: range.endOffset
            })
            setAnchorPosition({
                mouseX: event.clientX,
                mouseY: event.clientY,
            })
        }
    }

    const handleCloseContextMenu = () => {
        setAnchorPosition(null)
    }

    const handleDeleteClick = (messageId: string) => {
        if (deleteConfirmMode && messageId === messageToDelete) {
            // 确认删除
            if (onDelete) {
                onDelete(messageId);
            }
            setDeleteConfirmMode(false);
            setMessageToDelete(null);
        } else {
            // 进入确认模式
            setMessageToDelete(messageId);
            setDeleteConfirmMode(true);
            
            // 5秒后自动退出确认模式
            setTimeout(() => {
                setDeleteConfirmMode(false);
                setMessageToDelete(null);
            }, 5000);
        }
    };

    const content = msg.content

    // 判断是否需要启用Markdown渲染
    const enableMarkdownRendering = msg.role !== 'system'

    // 提示信息
    const tips: string[] = []
    if (msg.wordCount) {
        tips.push(`${t('Words')}: ${msg.wordCount}`)
    }
    if (msg.tokenCount) {
        tips.push(`${t('Tokens')}: ${msg.tokenCount}`)
    }
    if (msg.timestamp) {
        const date = new Date(msg.timestamp)
        tips.push(date.toLocaleString())
    }

    return (
        <div
            className={cn(
                'msg-block group/message',
                {
                    'user-msg-container': msg.role === 'user',
                    'assistant-msg-container': msg.role === 'assistant',
                    'system-msg-container': msg.role === 'system',
                },
                className
            )}
            onContextMenu={handleContextMenu}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <Grid container wrap="nowrap" spacing={0} alignItems="flex-start" sx={{
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}>
                {msg.role !== 'user' && (
                    <Grid item>
                        <Box sx={{ 
                                marginTop: '4px',
                                marginLeft: '8px'
                                }}>
                            {{
                                assistant: settings.assistantAvatar ? (
                                    <Avatar
                                        src={settings.assistantAvatar}
                                        sx={{
                                            width: '40px',
                                            height: '40px',
                                        }}
                                    />
                                ) : currentSessionPicUrl ? (
                                    <Avatar
                                        src={currentSessionPicUrl}
                                        sx={{
                                            width: '40px',
                                            height: '40px',
                                        }}
                                    />
                                ) : (
                                    <Avatar
                                        sx={{
                                            backgroundColor: theme.palette.primary.main,
                                            width: '40px',
                                            height: '40px',
                                        }}
                                    >
                                        <FaceRetouchingNaturalIcon fontSize='small' />
                                    </Avatar>
                                ),
                                system:
                                    <Avatar
                                        sx={{
                                            backgroundColor: theme.palette.warning.main,
                                            width: '40px',
                                            height: '40px',
                                        }}
                                    >
                                        <SettingsIcon fontSize='small' />
                                    </Avatar>
                            }[msg.role]}
                        </Box>
                    </Grid>
                )}
                <Grid item sx={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', position: 'relative', width: '100%', overflow: 'hidden' }}>
                    <Box 
                        className={`message-actions-container ${deleteConfirmMode && messageToDelete === msg.id ? 'confirm-mode' : ''}`}
                        sx={{
                            position: 'absolute',
                            bottom: '-24px',
                            ...(msg.role === 'user' 
                                ? { 
                                    right: '8px',
                                    transform: 'translateY(-120%)',
                                } 
                                : { 
                                    left: '8px',
                                    transform: 'translateY(-120%)',
                                }),
                            zIndex: 10,
                            display: 'flex',
                            flexDirection: 'row',
                            gap: '4px'
                        }}
                    >
                        {(isHovered || (deleteConfirmMode && messageToDelete === msg.id)) && (
                            <IconButton 
                                size="small" 
                                onClick={() => handleDeleteClick(msg.id)}
                                sx={{ 
                                    padding: '2px',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                                    ...(deleteConfirmMode && messageToDelete === msg.id ? {
                                        backgroundColor: theme.palette.error.light,
                                        color: theme.palette.error.contrastText,
                                        '&:hover': {
                                            backgroundColor: theme.palette.error.main,
                                            color: theme.palette.error.contrastText
                                        }
                                    } : {
                                        backgroundColor: theme.palette.background.paper,
                                        '&:hover': {
                                            backgroundColor: theme.palette.error.light,
                                            color: theme.palette.error.contrastText
                                        }
                                    })
                                }}
                            >
                                {deleteConfirmMode && messageToDelete === msg.id ? 
                                    <CheckIcon fontSize="small" /> : 
                                    <DeleteIcon fontSize="small" />
                                }
                            </IconButton>
                        )}
                        {/* 这里可以添加其他按钮 */}
                    </Box>
                    <Box className={cn(
                        {
                            'user-msg': msg.role === 'user',
                            'assistant-msg': msg.role === 'assistant',
                            'system-msg': msg.role === 'system',
                        }
                    )} sx={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', width: 'auto', maxWidth: '95%', overflowX: 'hidden' }}>
                        <Box className={cn('msg-content', { 'msg-content-small': small })} sx={
                            small ? { fontSize: theme.typography.body2.fontSize } : {}
                        }>
                            {
                                enableMarkdownRendering && !isCollapsed ? (
                                    <Markdown>
                                        {content}
                                    </Markdown>
                                ) : (
                                    <div>
                                        {content}
                                        {
                                            needCollapse && isCollapsed && (
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        cursor: 'pointer',
                                                        color: theme.palette.primary.main,
                                                        display: 'inline-block',
                                                        marginLeft: '0.5rem',
                                                    }}
                                                    onClick={() => setIsCollapsed(!isCollapsed)}
                                                >
                                                    {t('Show more')}
                                                </Typography>
                                            )
                                        }
                                    </div>
                                )
                            }
                        </Box>
                        <MessageErrTips msg={msg} />
                        {
                            needCollapse && !isCollapsed && (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        cursor: 'pointer',
                                        color: theme.palette.primary.main,
                                        display: 'inline-block',
                                        marginLeft: '0.5rem',
                                    }}
                                    onClick={() => setIsCollapsed(!isCollapsed)}
                                >
                                    {t('Show less')}
                                </Typography>
                            )
                        }
                        <Typography variant="body2" sx={{ opacity: 0.5, paddingBottom: '1rem' }}>
                            {tips.join(', ')}
                        </Typography>
                    </Box>
                </Grid>
                {msg.role === 'user' && (
                    <Grid item>
                        <Box sx={{ 
                                marginTop: '4px',
                                marginRight: '8px'
                            }}>
                            {settings.userAvatar ? (
                                <Avatar
                                    src={settings.userAvatar}
                                    sx={{
                                        width: '40px',
                                        height: '40px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingDialog('profile')}
                                />
                            ) : currentSessionPicUrl ? (
                                <Avatar
                                    src={currentSessionPicUrl}
                                    sx={{
                                        width: '40px',
                                        height: '40px',
                                    }}
                                />
                            ) : (
                                <Avatar
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        width: '40px',
                                        height: '40px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingDialog('profile')}
                                >
                                    <PersonIcon fontSize='small' />
                                </Avatar>
                            )}
                        </Box>
                    </Grid>
                )}
            </Grid>
            {anchorPosition && (
                <MessageContextMenu
                    anchorPosition={anchorPosition}
                    selectedText={selectedText}
                    selectedRange={selectedRange}
                    onClose={handleCloseContextMenu}
                    sourceMessage={msg}
                    messageIndex={messageIndex}
                    sessionId={props.sessionId || ''}
                    sessionName={sessionName || ''}
                />
            )}
        </div>
    )
}
