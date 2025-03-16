/**
 * 引用面板组件
 * 
 * 此组件用于显示用户从聊天消息中选择的引用内容，支持多个引用的管理。
 * 用户可以添加、删除和清空引用，以便在深度讨论中引用多个内容点。
 */

import React from 'react'
import { Box, Typography, IconButton, Paper, Tooltip } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import { useTranslation } from 'react-i18next'
import { useAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import { ReferenceItem } from '../stores/atoms'
import { v4 as uuidv4 } from 'uuid'

export default function ReferencePanel() {
    const { t } = useTranslation()
    const [references, setReferences] = useAtom(atoms.referencesAtom)
    const [isOpen, setIsOpen] = useAtom(atoms.referencePanelOpenAtom)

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

    return (
        <Box
            className="reference-panel"
            sx={{
                width: '300px',
                height: '100%',
                borderLeft: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 16px',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Typography variant="subtitle1">{t('Deep Chat')}</Typography>
                <Box>
                    <Tooltip title={t('Clear Deep Chat')}>
                        <IconButton size="small" onClick={handleClearAll} disabled={references.length === 0}>
                            <DeleteIcon fontSize="small" />
                        </IconButton>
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
                                '&:hover .delete-btn': {
                                    display: 'flex',
                                },
                            }}
                        >
                            <Box
                                className="delete-btn"
                                sx={{
                                    position: 'absolute',
                                    top: '4px',
                                    right: '4px',
                                    display: 'none',
                                }}
                            >
                                <IconButton
                                    size="small"
                                    onClick={() => handleRemoveReference(ref.id)}
                                    sx={{ padding: '2px' }}
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Box>
                            <Typography variant="caption" color="text.secondary" gutterBottom>
                                {ref.source}
                            </Typography>
                            <Typography variant="body2">{ref.content}</Typography>
                        </Paper>
                    ))
                )}
            </Box>
        </Box>
    )
}

/**
 * 添加引用到引用列表
 * @param content 引用内容
 * @param source 引用来源
 */
export function addReference(content: string, source: string): ReferenceItem {
    const newRef: ReferenceItem = {
        id: uuidv4(),
        content,
        source,
    }
    return newRef
}
