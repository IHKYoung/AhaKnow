import React, { useEffect, useState, useRef } from 'react'
import { Box, Paper, IconButton, Tooltip } from '@mui/material'
import { useAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import Markdown from './Markdown'
import SaveIcon from '@mui/icons-material/Save'
import { v4 as uuidv4 } from 'uuid'
import platform from '../packages/platform'
import { useTranslation } from 'react-i18next'

interface Props {
    className?: string
}

export default function MarkdownEditor({ className }: Props) {
    const { t } = useTranslation()
    const [currentFile, setCurrentFile] = useAtom(atoms.currentWritingFileAtom)
    const [content, setContent] = useState('')
    const [editMode, setEditMode] = useState(true)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const [writingDirectory] = useAtom(atoms.writingDirectoryAtom)

    // Load content when current file changes
    useEffect(() => {
        if (currentFile) {
            setContent(currentFile.content)
        } else {
            setContent('')
        }
    }, [currentFile])

    // Auto-save content changes to the current file
    useEffect(() => {
        const timer = setTimeout(() => {
            if (currentFile && content !== currentFile.content) {
                saveContent()
            }
        }, 2000) // Auto-save after 2 seconds of inactivity

        return () => clearTimeout(timer)
    }, [content, currentFile])

    // Save content to file
    const saveContent = async () => {
        if (!currentFile) return

        // Update file in state
        const updatedFile = {
            ...currentFile,
            content,
            lastModified: Date.now()
        }
        setCurrentFile(updatedFile)

        // Save to disk if directory is set
        if (writingDirectory) {
            try {
                await platform.writeFile(currentFile.path, content)
            } catch (error) {
                console.error('Failed to save file:', error)
            }
        }
    }

    // Create a new file
    const createNewFile = async () => {
        if (!writingDirectory) return

        const newFileName = `note-${new Date().toISOString().slice(0, 10)}.md`
        const newFilePath = `${writingDirectory}/${newFileName}`
        
        const newFile: atoms.WritingFile = {
            id: uuidv4(),
            path: newFilePath,
            name: newFileName,
            content: '# New Note\n\nStart writing here...',
            lastModified: Date.now()
        }

        try {
            await platform.writeFile(newFilePath, newFile.content)
            setCurrentFile(newFile)
        } catch (error) {
            console.error('Failed to create file:', error)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // Handle tab key to insert spaces instead of changing focus
        if (e.key === 'Tab') {
            e.preventDefault()
            const textarea = textareaRef.current
            if (!textarea) return

            const start = textarea.selectionStart
            const end = textarea.selectionEnd

            // Insert 2 spaces at cursor position
            const newContent = content.substring(0, start) + '  ' + content.substring(end)
            setContent(newContent)

            // Move cursor after the inserted spaces
            setTimeout(() => {
                textarea.selectionStart = textarea.selectionEnd = start + 2
            }, 0)
        }
    }

    if (!currentFile && !writingDirectory) {
        return (
            <Box className={`flex flex-col items-center justify-center h-full ${className || ''}`}>
                <Paper elevation={3} className="p-8 text-center">
                    <h2>{t('Select a directory to start writing')}</h2>
                    <p>{t('Please select a local directory to store your markdown files')}</p>
                    <button 
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        onClick={async () => {
                            const dir = await platform.selectDirectory()
                            if (dir) {
                                // Update the writing directory atom
                                const writingDirectoryAtom = atoms.writingDirectoryAtom
                                const [, setWritingDirectory] = useAtom(writingDirectoryAtom)
                                setWritingDirectory(dir)
                                
                                // Create a new file
                                createNewFile()
                            }
                        }}
                    >
                        {t('Select Directory')}
                    </button>
                </Paper>
            </Box>
        )
    }

    return (
        <Box className={`flex flex-col h-full ${className || ''}`}>
            <Box className="flex justify-between items-center p-2 border-b">
                <div className="flex space-x-2">
                    <button 
                        className={`px-3 py-1 rounded ${editMode ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                        onClick={() => setEditMode(true)}
                    >
                        {t('Edit')}
                    </button>
                    <button 
                        className={`px-3 py-1 rounded ${!editMode ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                        onClick={() => setEditMode(false)}
                    >
                        {t('Preview')}
                    </button>
                </div>
                <div>
                    <Tooltip title={t('Save')}>
                        <IconButton onClick={saveContent}>
                            <SaveIcon />
                        </IconButton>
                    </Tooltip>
                </div>
            </Box>
            
            <Box className="flex-grow overflow-auto">
                {editMode ? (
                    <textarea
                        ref={textareaRef}
                        className="w-full h-full p-4 font-mono resize-none outline-none"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t('Start writing...')}
                    />
                ) : (
                    <Box className="p-4 markdown-preview">
                        <Markdown>{content}</Markdown>
                    </Box>
                )}
            </Box>
        </Box>
    )
}
