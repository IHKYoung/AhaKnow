import React, { useRef, useState, useEffect } from 'react'
import { Typography, useTheme, Box } from '@mui/material'
import { SessionType, createMessage } from '../../shared/types'
import { useTranslation } from 'react-i18next'
import * as atoms from '../stores/atoms'
import { useSetAtom } from 'jotai'
import * as sessionActions from '../stores/sessionActions'
import {
    SendHorizontal,
    Settings2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import icon from '../static/icon.png'
import { trackingEvent } from '@/packages/event'
import MiniButton from './MiniButton'
import _ from 'lodash'

export interface Props {
    currentSessionId: string
    currentSessionType: SessionType
}

export default function InputBox(props: Props) {
    const theme = useTheme()
    const setChatConfigDialogSession = useSetAtom(atoms.chatConfigDialogAtom)
    const { t } = useTranslation()
    const [messageInput, setMessageInput] = useState('')
    const inputRef = useRef<HTMLTextAreaElement | null>(null)

    const handleSubmit = (needGenerating = true) => {
        if (messageInput.trim() === '') {
            return
        }
        const newMessage = createMessage('user', messageInput)
        sessionActions.submitNewUserMessage({
            currentSessionId: props.currentSessionId,
            newUserMsg: newMessage,
            needGenerating,
        })
        setMessageInput('')
        trackingEvent('send_message', { event_category: 'user' })
    }

    // 设置文本区域的最小和最大高度
    const minTextareaHeight = 66
    const maxTextareaHeight = 200 // 增加最大高度限制

    // 自动调整文本区域高度的函数
    const adjustTextareaHeight = () => {
        const textarea = inputRef.current
        if (textarea) {
            // 重置高度以获取正确的scrollHeight
            textarea.style.height = minTextareaHeight + 'px'
            // 计算新高度，但不超过最大高度
            const newHeight = Math.min(textarea.scrollHeight, maxTextareaHeight)
            textarea.style.height = newHeight + 'px'
        }
    }

    // 监听输入变化，调整高度
    const onMessageInput = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        const input = event.target.value
        setMessageInput(input)
    }

    // 在输入内容变化时调整高度
    useEffect(() => {
        adjustTextareaHeight()
    }, [messageInput])

    // 组件挂载时初始化高度
    useEffect(() => {
        adjustTextareaHeight()
    }, [])

    const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (
            event.keyCode === 13 &&
            !event.shiftKey &&
            !event.ctrlKey &&
            !event.altKey &&
            !event.metaKey
        ) {
            event.preventDefault()
            handleSubmit()
            return
        }
        if (event.keyCode === 13 && event.ctrlKey) {
            event.preventDefault()
            handleSubmit(false)
            return
        }
    }

    const [easterEgg, setEasterEgg] = useState(false)

    return (
        <Box
            className="w-full"
            sx={{
                padding: '16px',
                backgroundColor: theme.palette.background.paper,
                boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)',
                position: 'relative',
                zIndex: 10,
                marginTop: '2px',
            }}
        >
            <div className={cn('w-full mx-auto flex flex-col')}>
                <div className='flex flex-row flex-nowrap justify-between py-1'>
                    <div className='flex flex-row items-center'>
                        <MiniButton className='mr-2 hover:bg-transparent' style={{ color: theme.palette.text.primary }}
                            onClick={() => {
                                setEasterEgg(true)
                                setTimeout(() => setEasterEgg(false), 1000)
                            }}
                        >
                            <img className={cn('w-5 h-5', easterEgg ? 'animate-spin' : '')} src={icon} />
                        </MiniButton>
                        <MiniButton className='mr-2' style={{ color: theme.palette.text.primary }}
                            onClick={() => setChatConfigDialogSession(sessionActions.getCurrentSession())}
                            tooltipTitle={
                                <div className='text-center inline-block'>
                                    <span>{t('Customize settings for the current conversation')}</span>
                                </div>
                            }
                            tooltipPlacement='top'
                        >
                            <Settings2 size='22' strokeWidth={1} />
                        </MiniButton>
                    </div>
                    <div className='flex flex-row items-center'>
                        <MiniButton className='w-8 ml-2'
                            style={{
                                color: theme.palette.getContrastText(theme.palette.primary.main),
                                backgroundColor: theme.palette.primary.main,
                            }}
                            tooltipTitle={
                                <Typography variant="caption">
                                    {t('[Enter] Send, [Shift+Enter] Line Break, [Ctrl+Enter] Send Without Generating')}
                                </Typography>
                            }
                            tooltipPlacement='top'
                            onClick={() => handleSubmit()}
                        >
                            <SendHorizontal size='22' strokeWidth={1} />
                        </MiniButton>
                    </div>
                </div>
                <div className='w-full pl-1 pb-2'>
                    <textarea
                        className={cn(
                            'w-full overflow-y-auto resize-none border-none outline-none',
                            'bg-transparent p-1'
                        )}
                        value={messageInput} onChange={onMessageInput}
                        onKeyDown={onKeyDown}
                        ref={inputRef}
                        style={{
                            height: minTextareaHeight + 'px', // 初始高度
                            maxHeight: maxTextareaHeight + 'px',
                            overflowY: messageInput && inputRef.current && inputRef.current.scrollHeight > maxTextareaHeight ? 'auto' : 'hidden',
                            color: theme.palette.text.primary,
                            fontFamily: theme.typography.fontFamily,
                            fontSize: theme.typography.body1.fontSize,
                        }}
                        placeholder={t('Type your question here...') || ''}
                    />
                    <div className='flex flex-row items-center'>
                    </div>
                </div>
            </div>
        </Box>
    )
}
