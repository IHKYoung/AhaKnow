/**
 * 引用面板组件
 * 
 * 此组件用于显示用户从聊天消息中选择的引用内容，支持多个引用的管理。
 * 用户可以添加、删除和清空引用，以便在深度讨论中引用多个内容点。
 * 支持显示引用的上下文信息，并允许用户添加补充说明。
 * 支持多智己对话引用，可以从不同的会话中引用内容，并保留引用来源信息。
 */

import React, { useState } from 'react'
import { Box, Typography, IconButton, Paper, Tooltip, TextField, Button, Collapse, Link, Badge, InputBase } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/Edit'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import LaunchIcon from '@mui/icons-material/Launch'
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined'
import ForumIcon from '@mui/icons-material/Forum'
import SendIcon from '@mui/icons-material/Send'
import { useTranslation } from 'react-i18next'
import { useAtom, useSetAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import { ReferenceItem } from '../stores/atoms'
import { v4 as uuidv4 } from 'uuid'
import { currentSessionIdAtom } from '../stores/atoms'
import { referencePanelWidth } from '../MainPane'
import { headerHeight } from '../Sidebar'
import Markdown from './Markdown'
import { createMessage } from '../../shared/types'
import * as sessionActions from '../stores/sessionActions'

export default function ReferencePanel() {
    const { t } = useTranslation()
    const [references, setReferences] = useAtom(atoms.referencesAtom)
    const [isOpen, setIsOpen] = useAtom(atoms.referencePanelOpenAtom)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editNote, setEditNote] = useState('')
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({})
    const setCurrentSessionId = useSetAtom(currentSessionIdAtom)
    const [deepChatInput, setDeepChatInput] = useState('')
    const currentSession = sessionActions.getCurrentSession()

    if (!isOpen) {
        return null
    }

    /**
     * 从引用列表中移除指定ID的引用
     * @param id 要移除的引用ID
     */
    const handleRemoveReference = (id: string) => {
        setReferences(references.filter(ref => ref.id !== id))
    }

    /**
     * 清空所有引用
     */
    const handleClearAll = () => {
        setReferences([])
    }

    /**
     * 开始编辑引用的补充说明
     * @param ref 要编辑的引用项
     */
    const handleStartEdit = (ref: ReferenceItem) => {
        setEditingId(ref.id)
        setEditNote(ref.userNote || '')
    }

    /**
     * 取消编辑
     */
    const handleCancelEdit = () => {
        setEditingId(null)
        setEditNote('')
    }

    /**
     * 保存用户补充说明
     */
    const handleSaveNote = () => {
        if (!editingId) return

        setReferences(references.map(ref => {
            if (ref.id === editingId) {
                return { ...ref, userNote: editNote }
            }
            return ref
        }))

        setEditingId(null)
        setEditNote('')
    }

    /**
     * 切换展开/折叠状态
     * @param id 引用项ID
     */
    const toggleExpand = (id: string) => {
        setExpandedItems(prev => ({
            ...prev,
            [id]: !prev[id]
        }))
    }

    /**
     * 跳转到原始引用消息
     * @param sessionId 会话ID
     * @param messageId 消息ID
     */
    const handleNavigateToSource = (sessionId?: string, messageId?: string) => {
        if (!sessionId) return
        
        // 切换到原始会话
        setCurrentSessionId(sessionId)
        
        // 不再关闭引用面板，保持深度对话打开状态
        // setIsOpen(false)
        
        // 如果有消息ID，可以添加滚动到指定消息的逻辑
        if (messageId) {
            // 这里可以添加滚动到指定消息的逻辑
            // 例如：scrollToMessage(messageId)
            setTimeout(() => {
                const element = document.getElementById(`message-${messageId}`)
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    // 可以添加高亮效果
                    element.classList.add('highlight-message')
                    setTimeout(() => {
                        element.classList.remove('highlight-message')
                    }, 2000)
                }
            }, 300)
        }
    }

    /**
     * 处理深度对话输入变化
     * @param e 输入事件
     */
    const handleDeepChatInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDeepChatInput(e.target.value)
    }

    /**
     * 合并具有相同上下文的引用
     * @returns 合并后的引用列表
     */
    const mergeReferencesWithSameContext = () => {
        const mergedRefs: ReferenceItem[] = [];
        const contextMap: Record<string, ReferenceItem[]> = {};
        
        // 按照上下文分组
        references.forEach(ref => {
            const contextKey = ref.context || '';
            if (!contextMap[contextKey]) {
                contextMap[contextKey] = [];
            }
            contextMap[contextKey].push(ref);
        });
        
        // 合并分组
        Object.values(contextMap).forEach(group => {
            if (group.length === 1) {
                // 如果只有一个引用，则直接添加
                mergedRefs.push(group[0]);
            } else {
                // 合并多个引用
                const mergedContent = group.map(ref => ref.content).join('\n\n');
                const mergedSource = group.map(ref => ref.source).join(', ');
                const mergedUserNotes = group
                    .filter(ref => ref.userNote)
                    .map(ref => ref.userNote)
                    .join('\n\n');
                
                mergedRefs.push({
                    id: uuidv4(),
                    content: mergedContent,
                    source: mergedSource,
                    context: group[0].context,
                    userNote: mergedUserNotes || undefined,
                    containsLatex: group.some(ref => ref.containsLatex)
                });
            }
        });
        
        return mergedRefs;
    };

    /**
     * 发送深度对话消息
     */
    const handleSendDeepChat = () => {
        if (!deepChatInput.trim() || references.length === 0) return;
        
        // 合并具有相同上下文的引用
        const mergedRefs = mergeReferencesWithSameContext();
        
        // 构造深度对话的提示
        let prompt = `# 更深入的讨论

我需要基于以下引用内容进行深入分析和讨论。

`;

        // 添加合并后的引用内容
        mergedRefs.forEach((ref, index) => {
            prompt += `## 引用 ${index + 1}${ref.source ? ` (来源: ${ref.source})` : ''}
`;

            // 添加上下文信息，处理Markdown层级问题
            if (ref.context) {
                // 将上下文中的Markdown标记降级处理
                // 例如：将 # 替换为 ####，## 替换为 #####，等等
                const processedContext = ref.context
                    .replace(/^#{1,5} /gm, match => '#'.repeat(Math.min(6, match.length + 3)) + ' ')
                    .replace(/^>/gm, '>>'); // 处理引用块嵌套
                
                prompt += `> **上下文背景**：
> ${processedContext.replace(/\n/g, '\n> ')}

`;
            }

            // 添加引用内容
            prompt += `### 引用内容
${ref.content}

`;

            // 添加用户补充说明
            if (ref.userNote) {
                prompt += `### 问题补充
${ref.userNote}

`;
            }
        });
        
        // 添加用户问题和分析要求
        prompt += `## 我的问题
${deepChatInput}

## 整体诉求
1. 请综合分析上述引用内容
2. 重点解答我的问题
3. 如果引用内容中有矛盾或不一致的地方，请指出并分析可能的原因
4. 如果我在问题补充中提到了特定的关注点，请优先分析这些部分`;
        
        // 发送深度对话消息
        const newMessage = createMessage('user', prompt);
        sessionActions.submitNewUserMessage({
            currentSessionId: currentSession.id,
            newUserMsg: newMessage,
            needGenerating: true,
        });
        
        // 清空输入
        setDeepChatInput('');
        
        // 关闭引用面板
        setIsOpen(false);
    };

    /**
     * 处理按键事件，支持回车发送
     * @param e 键盘事件
     */
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendDeepChat()
        }
    }

    // 定义底部输入区域高度（rem）
    const inputAreaHeight = 6.5 // 大约是输入框高度+按钮+padding的总和

    return (
        <Box
            sx={{
                width: `${referencePanelWidth}rem`,
                height: '100%',
                backgroundColor: 'background.paper',
                borderLeft: '1px solid var(--black-alpha-06)',
                boxShadow: `var(--shadow-left)`,
                display: 'flex',
                flexDirection: 'column',
                zIndex: 1000,
                overflow: 'hidden', // 隐藏溢出内容
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderBottom: `1px solid var(--black-alpha-06)`,
                    height: `${headerHeight}rem`,
                    boxSizing: 'border-box',  // 确保边框包含在高度内
                    backgroundColor: 'background.paper',
                    boxShadow: `var(--shadow-light)`,
                    position: 'relative',
                    zIndex: 10,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ForumIcon sx={{ mr: 1, fontSize: '1.2rem' }} />
                    <Typography variant="subtitle1">{t('Deep Chat')}</Typography>
                    {references.length > 0 && (
                        <Box sx={{ 
                            ml: 1, 
                            bgcolor: 'primary.main', 
                            color: 'primary.contrast', 
                            borderRadius: '50%', 
                            width: 20, 
                            height: 20, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            fontSize: '0.75rem'
                        }}>
                            {references.length}
                        </Box>
                    )}
                </Box>
                <Box>
                    <Tooltip title={t('Clear Deep Chat')}>
                        <span>
                            <IconButton size="small" onClick={handleClearAll} disabled={references.length === 0}>
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title={t('Close Deep Chat')}>
                        <IconButton size="small" onClick={() => setIsOpen(false)}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            <Box
                sx={{
                    flexGrow: 1,
                    overflow: 'auto',
                    padding: '8px',
                    maxHeight: `calc(100% - ${headerHeight}rem - ${inputAreaHeight}rem)`, // 减去顶部标题栏高度和底部输入区高度
                }}
            >
                {references.length === 0 ? (
                    <Typography variant="body2" sx={{ padding: '16px', textAlign: 'center', color: 'text.secondary' }}>
                        {t('Select Text and Right Click to Add to Deep Chat')}
                    </Typography>
                ) : (
                    references.map((ref) => (
                        <Paper
                            key={ref.id}
                            elevation={1}
                            sx={{
                                padding: '12px',
                                marginBottom: '8px',
                                position: 'relative',
                                '&:hover .reference-actions': {
                                    opacity: 1,
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    mb: 1
                                }}
                            >
                                {/* 引用来源信息 - 左上角 */}
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {ref.source && (
                                        <Typography variant="caption" color="text.secondary">
                                            {ref.source}
                                        </Typography>
                                    )}
                                </Box>
                                
                                {/* 跳转到原始引用消息的按钮 - 右上角 */}
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    {ref.sessionId && (
                                        <Tooltip title={t('Go to original message')}>
                                            <IconButton 
                                                size="small" 
                                                onClick={() => handleNavigateToSource(ref.sessionId, ref.messageId)}
                                            >
                                                <LaunchIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                </Box>
                            </Box>

                            {/* 引用内容 */}
                            <Box sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {(ref.content && (ref.content.includes('$$') || ref.content.includes('$'))) && (
                                    <Box sx={{ mb: 1, p: 1, bgcolor: 'info.main', color: 'info.contrastText', borderRadius: 1, fontSize: '0.8rem' }}>
                                        <Typography variant="caption">
                                            {t('Note: The reference content contains LaTeX formulas. Rendering has been disabled to ensure the accuracy of the original content.')}
                                        </Typography>
                                    </Box>
                                )}
                                <Markdown disableLatex={!!(ref.content && (ref.content.includes('$$') || ref.content.includes('$')))}>
                                    {ref.content}
                                </Markdown>
                            </Box>

                            {/* 上下文信息 */}
                            {ref.context && (
                                <Box sx={{ mt: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Button
                                            size="small"
                                            onClick={() => toggleExpand(ref.id)}
                                            endIcon={expandedItems[ref.id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                            sx={{ textTransform: 'none', p: 0, minWidth: 'auto' }}
                                        >
                                            {expandedItems[ref.id] ? t('Hide Context') : t('Show Context')}
                                        </Button>
                                        <Box className="reference-actions" sx={{ display: 'flex', opacity: 0, transition: 'opacity 0.2s' }}>
                                            <Tooltip title={t('Edit')}>
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleStartEdit(ref)}
                                                    sx={{ padding: '2px' }}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title={t('Delete')}>
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleRemoveReference(ref.id)}
                                                    sx={{ padding: '2px' }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                    <Collapse in={expandedItems[ref.id]}>
                                        <Box sx={{ mt: 1, p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>
                                            <Markdown disableLatex={!!(ref.context && (ref.context.includes('$$') || ref.context.includes('$')))}>
                                                {ref.context}
                                            </Markdown>
                                        </Box>
                                    </Collapse>
                                </Box>
                            )}

                            {/* 用户补充说明 */}
                            {editingId === ref.id ? (
                                <Box sx={{ mt: 1 }}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        size="small"
                                        placeholder={String(t('Add your note here'))}
                                        value={editNote}
                                        onChange={(e) => setEditNote(e.target.value)}
                                        variant="outlined"
                                        sx={{ mb: 1 }}
                                    />
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                        <Button size="small" onClick={handleCancelEdit}>{t('Cancel')}</Button>
                                        <Button size="small" variant="contained" onClick={handleSaveNote}>{t('Save')}</Button>
                                    </Box>
                                </Box>
                            ) : ref.userNote ? (
                                <Box sx={{ mt: 1, display: 'flex', alignItems: 'flex-start' }}>
                                    <TipsAndUpdatesOutlinedIcon 
                                        fontSize="small" 
                                        sx={{ mr: 1, mt: 0.5, color: 'text.secondary' }} 
                                    />
                                    <Box>
                                        <Markdown disableLatex={!!(ref.userNote && (ref.userNote.includes('$$') || ref.userNote.includes('$')))}>
                                            {ref.userNote}
                                        </Markdown>
                                    </Box>
                                </Box>
                            ) : null}
                        </Paper>
                    ))
                )}
            </Box>
            <Box sx={{ 
                padding: '8px', 
                bgcolor: 'background.paper',
                borderTop: '1px solid var(--black-alpha-06)',
                boxShadow: 'var(--shadow-up-light)',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                height: `${inputAreaHeight}rem`,
                boxSizing: 'border-box',
            }}>
                <InputBase
                    fullWidth
                    multiline
                    rows={2}
                    placeholder={String(t('Let’s delve deeper...'))}
                    value={deepChatInput}
                    onChange={handleDeepChatInputChange}
                    onKeyDown={handleKeyDown}
                    sx={{ 
                        padding: '8px 12px', 
                        borderRadius: '8px', 
                        border: '1px solid var(--black-alpha-12)',
                        bgcolor: 'action.hover',
                        height: '3.5rem', 
                        boxSizing: 'border-box', 
                        '&:focus-within': {
                            border: '1px solid var(--primary-main)',
                            boxShadow: '0 0 0 2px var(--primary-light)',
                            height: '3.5rem', 
                        }
                    }}
                />
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    mt: 1,
                    height: '1.5rem', // 
                }}>
                    <Typography variant="caption" color="text.secondary">
                        {references.length > 0 ? 
                            String(t('Using {{count}} references', { count: references.length })) : 
                            String(t('No references selected'))}
                    </Typography>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={handleSendDeepChat}
                        disabled={!deepChatInput.trim() || references.length === 0}
                        endIcon={<SendIcon fontSize="small" />}
                    >
                        {t('Send')}
                    </Button>
                </Box>
            </Box>
        </Box>
    )
}

/**
 * 添加引用到引用列表
 * @param content 引用内容
 * @param source 引用来源
 * @param context 引用的上下文信息
 * @param sessionId 引用来源的会话ID
 * @param messageId 引用来源的消息ID
 * @param userNote 用户补充说明
 * @returns 新添加的引用项
 */
export function addReference(content: string, source: string, context?: string, sessionId?: string, messageId?: string, userNote?: string): ReferenceItem {
    // 检测内容是否包含LaTeX公式
    const latexRegex = /\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$/g
    const containsLatex = latexRegex.test(content) || 
                        (context ? latexRegex.test(context) : false)

    const newRef: ReferenceItem = {
        id: uuidv4(),
        content,
        source,
        context,
        sessionId,
        messageId,
        userNote,
        containsLatex // 标记是否包含LaTeX公式，用于渲染时的处理
    }
    return newRef
}
