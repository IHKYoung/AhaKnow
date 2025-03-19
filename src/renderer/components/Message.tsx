import { useEffect, useState, useRef } from 'react'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import {
    Typography,
    Grid,
    useTheme,
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural'
import SettingsIcon from '@mui/icons-material/Settings'
import { useTranslation } from 'react-i18next'
import { Message, SessionType } from '../../shared/types'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import {
    showMessageTimestampAtom,
    showModelNameAtom,
    showTokenCountAtom,
    showWordCountAtom,
    showTokenUsedAtom,
    openSettingDialogAtom,
    enableMarkdownRenderingAtom,
    currentSessionNameAtom,
    settingsAtom,
    currsentSessionPicUrlAtom,
    temporaryDisableLatexAtom
} from '../stores/atoms'
import * as scrollActions from '../stores/scrollActions'
import Markdown from '@/components/Markdown'
import '../static/Block.css'
import MessageErrTips from './MessageErrTips'
import * as dateFns from "date-fns"
import { cn } from '@/lib/utils'
import { estimateTokensFromMessages } from '@/packages/token'
import { countWord } from '@/packages/word-count'
import MessageContextMenu from './MessageContextMenu'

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
}

export default function Message(props: Props) {
    const { t } = useTranslation()
    const theme = useTheme()

    const [showMessageTimestamp, setShowMessageTimestamp] = useAtom(showMessageTimestampAtom)
    const [showModelName, setShowModelName] = useAtom(showModelNameAtom)
    const [showTokenCount, setShowTokenCount] = useAtom(showTokenCountAtom)
    const [showTokenUsed, setShowTokenUsed] = useAtom(showTokenUsedAtom)
    const [showWordCount, setShowWordCount] = useAtom(showWordCountAtom)
    const [enableMarkdownRendering, setEnableMarkdownRendering] = useAtom(enableMarkdownRenderingAtom)
    const [currentSessionPicUrl, setCurrentSessionPicUrl] = useAtom(currsentSessionPicUrlAtom)
    const [settings, setSettings] = useAtom(settingsAtom)
    const setOpenSettingWindow = useSetAtom(openSettingDialogAtom)
    const [sessionName, setSessionName] = useAtom(currentSessionNameAtom)
    const [temporaryDisableLatex, setTemporaryDisableLatex] = useAtom(temporaryDisableLatexAtom)

    const { msg, className, collapseThreshold, hiddenButtonGroup, small, messageIndex = 0 } = props

    const needCollapse = collapseThreshold
        && (JSON.stringify(msg.content)).length > collapseThreshold
        && (JSON.stringify(msg.content)).length - collapseThreshold > 50
    const [isCollapsed, setIsCollapsed] = useState(needCollapse)

    // 右键菜单相关状态
    const [contextMenuPosition, setContextMenuPosition] = useState<{ mouseX: number; mouseY: number } | null>(null)
    const [selectedText, setSelectedText] = useState('')
    const [selectedRange, setSelectedRange] = useState<{start: number, end: number} | null>(null)

    const ref = useRef<HTMLDivElement>(null)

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

    useEffect(() => {
        if (msg.generating) {
            scrollActions.scrollToBottom()
        }
    }, [msg.content])

    let content = msg.content
    if (typeof msg.content !== 'string') {
        content = JSON.stringify(msg.content)
    }
    if (msg.generating) {
        content += '...'
    }
    if (needCollapse && isCollapsed) {
        content = msg.content.slice(0, collapseThreshold) + '... '
    }

    const CollapseButton = (
        <span
            className='cursor-pointer inline-block font-bold text-blue-500 hover:text-white hover:bg-blue-500'
            onClick={() => setIsCollapsed(!isCollapsed)}
        >
            [{isCollapsed ? t('Expand') : t('Collapse')}]
        </span>
    )

    // 处理右键点击事件
    const handleContextMenu = (event: React.MouseEvent) => {
        event.preventDefault()
        const selection = window.getSelection()
        if (selection && selection.toString()) {
            let selectedText = selection.toString()
            let range = selection.getRangeAt(0)
            
            // 获取选中文本的原始内容，包括LaTeX公式
            const container = range.commonAncestorContainer
            const parentElement = container.nodeType === Node.TEXT_NODE ? container.parentElement : container as Element
            
            // 检查是否选中了包含LaTeX公式的文本
            if (parentElement && parentElement.querySelectorAll('.katex').length > 0) {
                // 如果选中的文本包含LaTeX公式，尝试获取原始LaTeX代码
                const elements = parentElement.querySelectorAll('.katex-mathml annotation')
                if (elements.length > 0) {
                    // 从annotation元素中提取原始LaTeX代码
                    const latexCodes = Array.from(elements).map(el => el.textContent)
                    // 替换选中文本中的渲染后的LaTeX公式为原始LaTeX代码
                    for (let i = 0; i < latexCodes.length; i++) {
                        const latexCode = latexCodes[i]
                        if (latexCode) {
                            // 根据公式类型添加适当的分隔符
                            const isInline = !latexCode.includes('\n')
                            const wrappedLatex = isInline ? `$${latexCode}$` : `$$${latexCode}$$`
                            // 替换渲染后的公式为原始LaTeX代码
                            selectedText = selectedText.replace(/[\s\S]*/, wrappedLatex)
                        }
                    }
                }
            }
            
            setContextMenuPosition({ mouseX: event.clientX + 2, mouseY: event.clientY - 6 })
            setSelectedText(selectedText)
            setSelectedRange({ start: range.startOffset, end: range.endOffset })
        }
    }

    // 关闭右键菜单
    const handleCloseContextMenu = () => {
        // 当用户关闭菜单时，关闭LaTeX渲染
        setTemporaryDisableLatex(false)
        setContextMenuPosition(null)
        setSelectedText('')
        setSelectedRange(null)
    }
    
    // 添加一个状态来跟踪是否正在选择文本
    const [isSelecting, setIsSelecting] = useState(false)
    // 添加一个状态来存储鼠标按下的位置
    const [mouseDownPos, setMouseDownPos] = useState({ x: 0, y: 0 })

    // 处理鼠标按下事件，记录鼠标位置但不立即禁用LaTeX渲染
    const handleMouseDown = (event: React.MouseEvent) => {
        // 记录鼠标按下的位置
        setMouseDownPos({ x: event.clientX, y: event.clientY })
        setIsSelecting(false) // 重置选择状态
    }

    // 处理鼠标移动事件，检测是否正在进行选择操作
    const handleMouseMove = (event: React.MouseEvent) => {
        // 如果鼠标按下且移动了一定距离，认为用户正在选择文本
        if (event.buttons === 1) { // 左键按下
            const dx = event.clientX - mouseDownPos.x
            const dy = event.clientY - mouseDownPos.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            
            // 如果移动距离超过5像素，认为是在选择文本
            if (distance > 5 && !isSelecting) {
                setIsSelecting(true)
                // 禁用LaTeX渲染
                setTemporaryDisableLatex(true)
            }
        }
    }

    // 处理鼠标释放事件，如果有选中的文本则重置LaTeX渲染
    const handleMouseUp = (event: React.MouseEvent) => {
        // 如果用户有选中的文本，则重置LaTeX渲染
        const selection = window.getSelection()
        if (!selection || !selection.toString().trim()) {
            setTemporaryDisableLatex(false)
        }
        setIsSelecting(false)
    }

    // 添加一个状态来跟踪自动重置计时器
    const autoResetTimerRef = useRef<NodeJS.Timeout | null>(null)
    // 清除自动重置计时器
    const clearAutoResetTimer = () => {
        if (autoResetTimerRef.current) {
            clearTimeout(autoResetTimerRef.current)
            autoResetTimerRef.current = null
        }
    }

    // 设置自动重置计时器
    const setAutoResetTimer = () => {
        clearAutoResetTimer() // 先清除现有的计时器
        
        // 设置10秒后自动重置LaTeX渲染
        autoResetTimerRef.current = setTimeout(() => {
            setTemporaryDisableLatex(false)
            autoResetTimerRef.current = null
        }, 10000) // 10秒后自动重置
    }

    // 在禁用LaTeX渲染时设置自动重置计时器
    useEffect(() => {
        if (temporaryDisableLatex) {
            setAutoResetTimer()
        } else {
            clearAutoResetTimer()
        }
        
        // 组件卸载时清除计时器
        return () => clearAutoResetTimer()
    }, [temporaryDisableLatex])

    return (
        <Box
            ref={ref}
            id={props.id}
            key={msg.id}
            className={cn(
                'group/message',
                'msg-block',
                'px-2',
                msg.generating ? 'rendering' : 'render-done',
                {
                    user: 'user-msg',
                    system: 'system-msg',
                    assistant: 'assistant-msg',
                }[msg?.role || 'user'],
                className,
            )}
            sx={{
                margin: '0',
                paddingBottom: '0.1rem',
                paddingX: '1rem',
                [theme.breakpoints.down('sm')]: {
                    paddingX: '0.3rem',
                },
            }}
            onContextMenu={handleContextMenu}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            <Grid container wrap="nowrap" spacing={1.5}>
                {msg.role !== 'user' && (
                    <Grid item>
                        <Box sx={{ marginTop: '8px' }}>
                            {{
                                assistant: settings.assistantAvatar ? (
                                    <Avatar
                                        src={settings.assistantAvatar}
                                        sx={{
                                            width: '28px',
                                            height: '28px',
                                        }}
                                    />
                                ) : currentSessionPicUrl ? (
                                    <Avatar
                                        src={currentSessionPicUrl}
                                        sx={{
                                            width: '28px',
                                            height: '28px',
                                        }}
                                    />
                                ) : (
                                    <Avatar
                                        sx={{
                                            backgroundColor: theme.palette.primary.main,
                                            width: '28px',
                                            height: '28px',
                                        }}
                                    >
                                        <FaceRetouchingNaturalIcon fontSize='small' />
                                    </Avatar>
                                ),
                                system:
                                    <Avatar
                                        sx={{
                                            backgroundColor: theme.palette.warning.main,
                                            width: '28px',
                                            height: '28px',
                                        }}
                                    >
                                        <SettingsIcon fontSize='small' />
                                    </Avatar>
                            }[msg.role]}
                        </Box>
                    </Grid>
                )}
                <Grid item xs sm container sx={{ width: '0px', paddingRight: '15px' }}>
                    <Grid item xs>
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
                                                CollapseButton
                                            )
                                        }
                                    </div>
                                )
                            }
                        </Box>
                        <MessageErrTips msg={msg} />
                        {
                            needCollapse && !isCollapsed && CollapseButton
                        }
                        <Typography variant="body2" sx={{ opacity: 0.5, paddingBottom: '2rem' }}>
                            {tips.join(', ')}
                        </Typography>
                    </Grid>
                </Grid>
                {msg.role === 'user' && (
                    <Grid item>
                        <Box sx={{ marginTop: '8px' }}>
                            {settings.userAvatar ? (
                                <Avatar
                                    src={settings.userAvatar}
                                    sx={{
                                        width: '28px',
                                        height: '28px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingWindow('profile')}
                                />
                            ) : (
                                <Avatar
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        width: '28px',
                                        height: '28px',
                                    }}
                                    className='cursor-pointer'
                                    onClick={() => setOpenSettingWindow('profile')}
                                >
                                    <PersonIcon fontSize='small' />
                                </Avatar>
                            )}
                        </Box>
                    </Grid>
                )}
            </Grid>

            {/* 右键菜单 */}
            <MessageContextMenu
                anchorPosition={contextMenuPosition}
                onClose={handleCloseContextMenu}
                selectedText={selectedText}
                selectedRange={selectedRange}
                sourceMessage={msg}
                messageIndex={messageIndex}
                sessionId={props.sessionId}
                sessionName={sessionName}
            />
        </Box>
    )
}
