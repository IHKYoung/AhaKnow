/**
 * 消息右键菜单组件
 * 
 * 此组件用于在消息上右键点击时显示上下文菜单，
 * 包括将选中文本添加到引用区域等功能。
 */

import React, { useState, useEffect } from 'react'
import { Menu, MenuItem } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useSetAtom, useAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import { addReference } from './ReferencePanel'
import { Message } from '../../shared/types'

interface Props {
  anchorPosition: {
    mouseX: number
    mouseY: number
  } | null
  onClose: () => void
  selectedText: string
  sourceMessage: Message
  messageIndex: number
}

export default function MessageContextMenu(props: Props) {
  const { t } = useTranslation()
  const { anchorPosition, onClose, selectedText, sourceMessage, messageIndex } = props
  const [references, setReferences] = useAtom(atoms.referencesAtom)
  const [isOpen, setIsOpen] = useAtom(atoms.referencePanelOpenAtom)

  const handleAddToReferences = () => {
    if (!selectedText) return
    
    // 生成来源信息，例如 "AI回复 #3" 或 "用户问题 #2"
    const sourceType = sourceMessage.role === 'assistant' ? t('Assistant Reply') : 
                      sourceMessage.role === 'user' ? t('User Question') : 
                      t('System Information')
    const source = `${sourceType} #${messageIndex + 1}`
    
    // 添加到引用列表
    const newRef = addReference(selectedText, source)
    setReferences([...references, newRef])
    
    // 打开引用面板（如果还没打开）
    if (!isOpen) {
      setIsOpen(true)
    }
    
    onClose()
  }

  return (
    <Menu
      open={anchorPosition !== null}
      onClose={onClose}
      anchorReference="anchorPosition"
      anchorPosition={
        anchorPosition !== null
          ? { top: anchorPosition.mouseY, left: anchorPosition.mouseX }
          : undefined
      }
    >
      <MenuItem onClick={handleAddToReferences} disabled={!selectedText}>
        {t('Add to Deep Chat')}
      </MenuItem>
    </Menu>
  )
}
