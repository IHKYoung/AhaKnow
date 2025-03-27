import { 
    Avatar, 
    Box, 
    IconButton, 
    Typography, 
    useTheme,
    Tooltip,
    Stack
} from '@mui/material';
import { useEffect, useState } from 'react';
import PersonIcon from '@mui/icons-material/Person';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import SettingsIcon from '@mui/icons-material/Settings';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import PushPinIcon from '@mui/icons-material/PushPin';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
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
    enableMarkdownRenderingAtom,
    messageListRefAtom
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
    const messageListRef = useAtomValue(messageListRefAtom);
    const showMessageTimestamp = useAtomValue(showMessageTimestampAtom)
    const showModelName = useAtomValue(showModelNameAtom)
    const showTokenCount = useAtomValue(showTokenCountAtom)
    const showWordCount = useAtomValue(showWordCountAtom)
    const showTokenUsed = useAtomValue(showTokenUsedAtom)

    const { msg, className, collapseThreshold, hiddenButtonGroup, small, messageIndex = 0, onDelete, onCopy, onRetry } = props

    const needCollapse = collapseThreshold
        && (JSON.stringify(msg.content)).length > collapseThreshold

    const [isCollapsed, setIsCollapsed] = useState(needCollapse)
    const [isHovered, setIsHovered] = useState(false);
    const [deleteConfirmMode, setDeleteConfirmMode] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
    const [copyConfirmMode, setCopyConfirmMode] = useState(false);

    const [anchorPosition, setAnchorPosition] = useState<{ mouseX: number; mouseY: number } | null>(null);
    const [selectedText, setSelectedText] = useState('');
    const [selectedRange, setSelectedRange] = useState<{start: number, end: number} | null>(null);

    // 监听消息更新，自动滚动到底部
    useEffect(() => {
        // 对于任何新消息（用户或助手），都自动滚动到底部
        if (msg.content) {
            scrollActions.scrollToBottom('smooth');
        }
    }, [msg.content]);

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

    // 处理复制内容到剪贴板
    const handleCopyContent = () => {
        if (content) {
            navigator.clipboard.writeText(content)
                .then(() => {
                    // 复制成功的提示
                    console.log('Content copied to clipboard');
                    setCopyConfirmMode(true);
                    if (onCopy) {
                        onCopy(content);
                    }
                    
                    // 2秒后自动退出确认模式
                    setTimeout(() => {
                        setCopyConfirmMode(false);
                    }, 2000);
                })
                .catch(err => {
                    console.error('Failed to copy content: ', err);
                    // 备用复制方法，提高跨平台兼容性
                    fallbackCopy(content);
                });
        }
    };

    // 备用复制方法，提高跨平台兼容性
    const fallbackCopy = (text: string) => {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        
        // 确保元素不可见
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        
        textArea.focus();
        textArea.select();
        
        try {
            // 替换弃用的 document.execCommand('copy')
            if (navigator.clipboard) {
                navigator.clipboard.writeText(text)
                    .then(() => {
                        setCopyConfirmMode(true);
                        if (onCopy) {
                            onCopy(text);
                        }
                        
                        // 2秒后自动退出确认模式
                        setTimeout(() => {
                            setCopyConfirmMode(false);
                        }, 2000);
                    })
                    .catch(err => {
                        console.error('Clipboard API failed: ', err);
                    });
            } else {
                // 仅作为最后的后备方案
                const successful = document.execCommand('copy');
                if (successful) {
                    setCopyConfirmMode(true);
                    if (onCopy) {
                        onCopy(text);
                    }
                    
                    // 2秒后自动退出确认模式
                    setTimeout(() => {
                        setCopyConfirmMode(false);
                    }, 2000);
                }
            }
        } catch (err) {
            console.error('Fallback: Could not copy text: ', err);
        }
        
        document.body.removeChild(textArea);
    };

    // 提示信息
    const tips: string[] = []
    if (props.sessionType === 'chat' || !props.sessionType) {
        if (showWordCount && !msg.generating) {
            tips.push(`word count: ${msg.wordCount !== undefined ? msg.wordCount : countWord(msg.content)}`)
        }
        if (showTokenCount && !msg.generating) {
            if (msg.tokenCount === undefined) {
                msg.tokenCount = estimateTokensFromMessages([msg])
            }
            tips.push(`token count: ${msg.tokenCount}`)
        }
        if (showTokenUsed && msg.role === 'assistant' && !msg.generating) {
            tips.push(`tokens used: ${msg.tokensUsed || 'unknown'}`)
        }
        if (showModelName && props.msg.role === 'assistant') {
            tips.push(`model: ${props.msg.model || 'unknown'}`)
        }
    }

    if (showMessageTimestamp && msg.timestamp !== undefined) {
        let date = new Date(msg.timestamp)
        let messageTimestamp: string
        if (dateFns.isToday(date)) {
            messageTimestamp = dateFns.format(date, 'HH:mm')
        } else if (dateFns.isThisYear(date)) {
            messageTimestamp = dateFns.format(date, 'MM-dd HH:mm')
        } else {
            messageTimestamp = dateFns.format(date, 'yyyy-MM-dd HH:mm')
        }

        tips.push('time: ' + messageTimestamp)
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
            onMouseEnter={() => {
                setIsHovered(true);
            }}
            onMouseLeave={() => {
                setIsHovered(false);
            }}
        >
            <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                width: '100%'
            }}>
                {/* 头像区域 - 现在位于消息气泡上方 */}
                <div style={{ 
                    position: 'relative',
                    marginBottom: '4px',
                    marginLeft: msg.role === 'user' ? '0' : '8px',
                    marginRight: msg.role === 'user' ? '8px' : '0',
                    height: '36px', // 固定高度以保持一致性
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    {/* 头像 */}
                    {msg.role === 'assistant' && (
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            {settings.assistantAvatar ? (
                                <Avatar
                                    src={settings.assistantAvatar}
                                    sx={{
                                        width: '36px',
                                        height: '36px',
                                    }}
                                />
                            ) : currentSessionPicUrl ? (
                                <Avatar
                                    src={currentSessionPicUrl}
                                    sx={{
                                        width: '36px',
                                        height: '36px',
                                    }}
                                />
                            ) : (
                                <Avatar
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        width: '36px',
                                        height: '36px',
                                    }}
                                >
                                    <FaceRetouchingNaturalIcon fontSize='small' />
                                </Avatar>
                            )}
                            
                            {/* 悬浮时显示的按钮组 */}
                            {isHovered && (
                                <Stack 
                                    direction="row" 
                                    spacing={1} 
                                    sx={{ 
                                        position: 'absolute', 
                                        left: '40px', 
                                        top: '0px',
                                        height: '36px',
                                        zIndex: 10,
                                        backgroundColor: theme.palette.background.paper,
                                        borderRadius: '4px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                                        padding: '2px',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    <Tooltip title={t('Aha+')}>
                                        <IconButton size="small">
                                            <AddCircleOutlineIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Edit')}>
                                        <IconButton size="small">
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Pin')}>
                                        <IconButton size="small">
                                            <PushPinIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={copyConfirmMode ? t('Copied') : t('Copy')}>
                                        <IconButton 
                                            size="small"
                                            onClick={handleCopyContent}
                                            sx={{ 
                                                ...(copyConfirmMode ? {
                                                    backgroundColor: theme.palette.success.light,
                                                    color: theme.palette.success.contrastText,
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.success.main,
                                                        color: theme.palette.success.contrastText
                                                    }
                                                } : {})
                                            }}
                                        >
                                            {copyConfirmMode ? 
                                                <CheckIcon fontSize="small" /> : 
                                                <ContentCopyIcon fontSize="small" />
                                            }
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Delete')}>
                                        <IconButton 
                                            size="small" 
                                            onClick={() => handleDeleteClick(msg.id)}
                                            sx={{ 
                                                ...(deleteConfirmMode && messageToDelete === msg.id ? {
                                                    backgroundColor: theme.palette.error.light,
                                                    color: theme.palette.error.contrastText,
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.error.main,
                                                        color: theme.palette.error.contrastText
                                                    }
                                                } : {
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
                                    </Tooltip>
                                </Stack>
                            )}
                        </div>
                    )}
                    
                    {msg.role === 'system' && (
                        <Avatar
                            sx={{
                                backgroundColor: theme.palette.warning.main,
                                width: '36px',
                                height: '36px',
                            }}
                        >
                            <SettingsIcon fontSize='small' />
                        </Avatar>
                    )}
                    
                    {msg.role === 'user' && (
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            {settings.userAvatar ? (
                                <Avatar
                                    src={settings.userAvatar}
                                    sx={{
                                        width: '36px',
                                        height: '36px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingDialog('profile')}
                                />
                            ) : (
                                <Avatar
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        width: '36px',
                                        height: '36px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingDialog('profile')}
                                >
                                    <PersonIcon fontSize='small' />
                                </Avatar>
                            )}
                            
                            {/* 悬浮时显示的按钮组 - 用户消息 */}
                            {isHovered && (
                                <Stack 
                                    direction="row" 
                                    spacing={1} 
                                    sx={{ 
                                        position: 'absolute', 
                                        right: '40px', 
                                        top: '0px',
                                        height: '36px',
                                        zIndex: 10,
                                        backgroundColor: theme.palette.background.paper,
                                        borderRadius: '4px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                                        padding: '2px',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    <Tooltip title={t('Aha+')}>
                                        <IconButton size="small">
                                            <AddCircleOutlineIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Edit')}>
                                        <IconButton size="small">
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Pin')}>
                                        <IconButton size="small">
                                            <PushPinIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={copyConfirmMode ? t('Copied') : t('Copy')}>
                                        <IconButton 
                                            size="small"
                                            onClick={handleCopyContent}
                                            sx={{ 
                                                ...(copyConfirmMode ? {
                                                    backgroundColor: theme.palette.success.light,
                                                    color: theme.palette.success.contrastText,
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.success.main,
                                                        color: theme.palette.success.contrastText
                                                    }
                                                } : {})
                                            }}
                                        >
                                            {copyConfirmMode ? 
                                                <CheckIcon fontSize="small" /> : 
                                                <ContentCopyIcon fontSize="small" />
                                            }
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('Delete')}>
                                        <IconButton 
                                            size="small" 
                                            onClick={() => handleDeleteClick(msg.id)}
                                            sx={{ 
                                                ...(deleteConfirmMode && messageToDelete === msg.id ? {
                                                    backgroundColor: theme.palette.error.light,
                                                    color: theme.palette.error.contrastText,
                                                    '&:hover': {
                                                        backgroundColor: theme.palette.error.main,
                                                        color: theme.palette.error.contrastText
                                                    }
                                                } : {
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
                                    </Tooltip>
                                </Stack>
                            )}
                        </div>
                    )}
                </div>
                
                {/* 消息内容区域 */}
                <Box className={cn(
                    {
                        'user-msg': msg.role === 'user',
                        'assistant-msg': msg.role === 'assistant',
                        'system-msg': msg.role === 'system',
                    }
                )} sx={{ 
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', 
                    width: 'auto', 
                    maxWidth: '95%', 
                    overflowX: 'hidden',
                    marginLeft: msg.role === 'user' ? '0' : '8px',
                    marginRight: msg.role === 'user' ? '8px' : '0'
                }}>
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
            </div>
            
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
