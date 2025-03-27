/**
 * 消息右键菜单组件
 * 
 * 此组件用于在消息上右键点击时显示上下文菜单，
 * 包括将选中文本添加到引用区域等功能。
 * 支持获取选中文本的上下文信息，以便在深度对话中提供更完整的参考。
 * 支持从多个对话中引用内容，并保留引用来源信息。
 */

import React, { useState, useEffect } from 'react'
import { Menu, MenuItem, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useSetAtom, useAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import { temporaryDisableLatexAtom } from '../stores/atoms'
import { addReference } from './ReferencePanel'
import { Message } from '../../shared/types'

interface Props {
  anchorPosition: {
    mouseX: number
    mouseY: number
  } | null
  onClose: () => void
  selectedText: string
  selectedRange: {start: number, end: number} | null
  sourceMessage: Message
  messageIndex: number
  sessionId?: string
  sessionName?: string // 会话名称，用于在引用时显示来源
}

/**
 * 获取消息的上下文信息
 * @param message 消息对象
 * @param selectedText 选中的文本
 * @returns 包含上下文的字符串
 */
function getMessageContext(message: Message, selectedText: string): string {
  // 如果选中的文本就是整个消息内容，则不需要额外的上下文
  if (message.content.trim() === selectedText.trim()) {
    return message.content
  }
  
  // 否则，提取选中文本前后的一部分内容作为上下文
  const content = message.content
  const selectedIndex = content.indexOf(selectedText)
  
  if (selectedIndex === -1) return content // 如果找不到选中文本，返回整个内容
  
  // 提取选中文本前后各200个字符作为上下文
  const contextBefore = content.substring(Math.max(0, selectedIndex - 200), selectedIndex)
  const contextAfter = content.substring(selectedIndex + selectedText.length, Math.min(content.length, selectedIndex + selectedText.length + 200))
  
  // 格式化上下文，突出显示选中的部分
  return `${contextBefore}【${selectedText}】${contextAfter}`
}

export default function MessageContextMenu(props: Props) {
  const { t } = useTranslation()
  const { anchorPosition, onClose, selectedText, selectedRange, sourceMessage, messageIndex, sessionId, sessionName } = props
  const [references, setReferences] = useAtom(atoms.referencesAtom)
  const [isOpen, setIsOpen] = useAtom(atoms.referencePanelOpenAtom)
  const setTemporaryDisableLatex = useSetAtom(temporaryDisableLatexAtom)

  // 在组件卸载时关闭LaTeX渲染
  useEffect(() => {
    return () => {
      // 当组件卸载时，关闭LaTeX渲染
      setTemporaryDisableLatex(false)
    }
  }, [])

  // 处理关闭菜单事件
  const handleClose = () => {
    // 当用户关闭菜单时，关闭LaTeX渲染
    setTemporaryDisableLatex(false)
    onClose()
  }

  const handleAddToReferences = () => {
    // 确定消息来源类型（AI或用户）
    const sourceType = sourceMessage.role === 'assistant' ? t('AI Reply') : t('User Question')
    
    // 如果有会话名称，则添加到来源信息中
    const sessionInfo = sessionName ? ` (${sessionName})` : ''
    const source = `${sourceType} #${messageIndex + 1}${sessionInfo}`
    
    // 获取消息的上下文信息
    const context = getMessageContext(sourceMessage, selectedText)
    
    // 添加到引用列表 - 直接使用原始文本，不进行LaTeX渲染
    const newRef = addReference(selectedText, source, context, sessionId, sourceMessage.id)
    setReferences([...references, newRef])
    
    // 打开引用面板（如果还没打开）
    if (!isOpen) {
      setIsOpen(true)
    }
    
    // 添加到深度对话前，关闭LaTeX渲染
    setTemporaryDisableLatex(false)
    
    handleClose()
  }

  return (
    <Menu
      open={anchorPosition !== null}
      onClose={handleClose}
      anchorReference="anchorPosition"
      anchorPosition={
        anchorPosition !== null
          ? { top: anchorPosition.mouseY, left: anchorPosition.mouseX }
          : undefined
      }
    >
      <MenuItem onClick={handleAddToReferences} disabled={!selectedText}>
        {t('Add to Deep Chat') as string}
        <Typography variant="caption" sx={{ ml: 1, opacity: 0.7 }}>
          ({t('Now available on text selection')})
        </Typography>
      </MenuItem>
    </Menu>
  )
}
