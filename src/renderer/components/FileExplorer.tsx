import React, { useEffect, useState } from 'react'
import { Box, List, ListItem, ListItemText, ListItemIcon, IconButton, Tooltip } from '@mui/material'
import { useAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import FolderIcon from '@mui/icons-material/Folder'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import { v4 as uuidv4 } from 'uuid'
import platform from '../packages/platform'
import { useTranslation } from 'react-i18next'

interface FileItem {
    name: string
    path: string
    isDirectory: boolean
    children?: FileItem[]
}

export default function FileExplorer() {
    const { t } = useTranslation()
    const [writingDirectory] = useAtom(atoms.writingDirectoryAtom)
    const [files, setFiles] = useState<FileItem[]>([])
    const [writingFiles, setWritingFiles] = useAtom(atoms.writingFilesAtom)
    const [currentFile, setCurrentFile] = useAtom(atoms.currentWritingFileAtom)
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

    // Load files from directory
    const loadFiles = async () => {
        if (!writingDirectory) return

        try {
            const fileList = await platform.readDirectory(writingDirectory)
            setFiles(fileList)

            // Sync with writingFiles atom
            const markdownFiles = findAllMarkdownFiles(fileList)
            const existingIds = new Set(writingFiles.map(f => f.path))
            
            const newFiles = markdownFiles
                .filter(file => !existingIds.has(file.path))
                .map(file => ({
                    id: uuidv4(),
                    path: file.path,
                    name: file.name,
                    content: '',  // Will be loaded on demand
                    lastModified: Date.now()
                }));

            if (newFiles.length > 0) {
                setWritingFiles([...writingFiles, ...newFiles])
            }
        } catch (error) {
            console.error('Failed to read directory:', error)
        }
    }

    // Find all markdown files recursively
    const findAllMarkdownFiles = (items: FileItem[]): { name: string, path: string }[] => {
        const result: { name: string, path: string }[] = []
        
        const traverse = (items: FileItem[]) => {
            for (const item of items) {
                if (!item.isDirectory && item.name.endsWith('.md')) {
                    result.push({
                        name: item.name,
                        path: item.path
                    })
                } else if (item.isDirectory && item.children) {
                    traverse(item.children)
                }
            }
        }
        
        traverse(items)
        return result
    }

    // Load files on mount and when directory changes
    useEffect(() => {
        loadFiles()
    }, [writingDirectory])

    // Toggle folder expansion
    const toggleFolder = (path: string) => {
        setExpandedFolders(prev => {
            const newSet = new Set(prev)
            if (newSet.has(path)) {
                newSet.delete(path)
            } else {
                newSet.add(path)
            }
            return newSet
        })
    }

    // Open a file
    const openFile = async (path: string, name: string) => {
        // Check if file is already in writingFiles
        let file = writingFiles.find(f => f.path === path)
        
        if (!file) {
            // Add file to writingFiles
            try {
                const content = await platform.readFile(path)
                file = {
                    id: uuidv4(),
                    path,
                    name,
                    content,
                    lastModified: Date.now()
                }
                setWritingFiles([...writingFiles, file])
            } catch (error) {
                console.error('Failed to read file:', error)
                return
            }
        } else if (!file.content) {
            // Load content if not loaded
            try {
                const content = await platform.readFile(path)
                const updatedFile = { ...file, content }
                const newFiles = writingFiles.map(f => 
                    f.id === file?.id ? updatedFile : f
                )
                setWritingFiles(newFiles)
                file = updatedFile
            } catch (error) {
                console.error('Failed to read file:', error)
                return
            }
        }
        
        // Set as current file
        setCurrentFile(file)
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
            setWritingFiles([...writingFiles, newFile])
            setCurrentFile(newFile)
            loadFiles() // Refresh file list
        } catch (error) {
            console.error('Failed to create file:', error)
        }
    }

    // Render file tree recursively
    const renderFileTree = (items: FileItem[], level = 0) => {
        return items.map(item => {
            const isExpanded = expandedFolders.has(item.path)
            
            return (
                <React.Fragment key={item.path}>
                    <ListItem 
                        button 
                        onClick={() => {
                            if (item.isDirectory) {
                                toggleFolder(item.path)
                            } else if (item.name.endsWith('.md')) {
                                openFile(item.path, item.name)
                            }
                        }}
                        selected={currentFile?.path === item.path}
                        sx={{ pl: level * 2 + 1 }}
                    >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                            {item.isDirectory ? <FolderIcon /> : <InsertDriveFileIcon />}
                        </ListItemIcon>
                        <ListItemText primary={item.name} />
                    </ListItem>
                    {item.isDirectory && isExpanded && item.children && (
                        renderFileTree(item.children, level + 1)
                    )}
                </React.Fragment>
            )
        })
    }

    if (!writingDirectory) {
        return (
            <Box className="p-4 text-center">
                <p>{t('No directory selected')}</p>
                <button 
                    className="mt-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                    onClick={async () => {
                        const dir = await platform.selectDirectory()
                        if (dir) {
                            const [, setDir] = useAtom(atoms.writingDirectoryAtom)
                            setDir(dir)
                        }
                    }}
                >
                    {t('Select Directory')}
                </button>
            </Box>
        )
    }

    return (
        <Box className="h-full flex flex-col">
            <Box className="flex justify-between items-center p-2 border-b">
                <h3 className="text-sm font-medium truncate">
                    {writingDirectory.split('/').pop()}
                </h3>
                <div>
                    <Tooltip title={t('New File')}>
                        <IconButton size="small" onClick={createNewFile}>
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={t('Refresh')}>
                        <IconButton size="small" onClick={loadFiles}>
                            <RefreshIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </div>
            </Box>
            <List dense className="overflow-auto flex-grow">
                {renderFileTree(files)}
            </List>
        </Box>
    )
}
