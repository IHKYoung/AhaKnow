import React, { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { useAtomValue } from 'jotai'
import { enableLatexRenderingAtom, temporaryDisableLatexAtom } from '../stores/atoms'
import { sanitizeUrl } from '@braintree/sanitize-url'
import 'katex/dist/katex.min.css' // `rehype-katex` does not import the CSS for you
import { copyToClipboard } from '@/packages/navigator'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@mui/material'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { a11yDark, atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckIcon from '@mui/icons-material/Check'
import * as toastActions from '../stores/toastActions'

export default function Markdown(props: {
    children: string
    hiddenCodeCopyButton?: boolean
    className?: string
    disableLatex?: boolean // 是否禁用LaTeX渲染，用于引用面板等场景
}) {
    const { children, hiddenCodeCopyButton, className, disableLatex } = props
    const enableLatex = useAtomValue(enableLatexRenderingAtom)
    const temporaryDisableLatex = useAtomValue(temporaryDisableLatexAtom)
    
    return useMemo(() => {
        // 定义基本的remark插件
        const remarkPlugins: any[] = [remarkGfm, remarkBreaks]
        
        // 如果启用LaTeX渲染且未明确禁用，添加remarkMath插件
        if (enableLatex && !disableLatex && !temporaryDisableLatex) {
            remarkPlugins.push(remarkMath)
        }
        
        // 如果启用LaTeX渲染且未明确禁用，使用rehypeKatex插件
        const rehypePlugins: any[] = (enableLatex && !disableLatex && !temporaryDisableLatex) ? [rehypeKatex] : []
        
        return (
            <ReactMarkdown
                remarkPlugins={remarkPlugins}
                rehypePlugins={rehypePlugins}
                className={`break-words ${className || ''}`}
                urlTransform={(url) => sanitizeUrl(url)}
                components={{
                    code: (props: any) => <CodeBlock {...props} />,
                    a: ({ node, ...props }) => (
                        <a
                            {...props}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => {
                                e.stopPropagation()
                            }}
                        />
                    ),
                }}
            >
                { children }
            </ReactMarkdown>
        )
    }, [children, enableLatex, hiddenCodeCopyButton, className, disableLatex, temporaryDisableLatex])
}

export function CodeBlock(props: any) {
    const { t } = useTranslation()
    const theme = useTheme()
    return useMemo(() => {
        const { children, className, node, hiddenCodeCopyButton, ...rest } = props
        const match = /language-(\w+)/.exec(className || '')
        const language = match?.[1] || 'text'
        if (!String(children).includes('\n')) {
            return (
                <code
                    {...rest}
                    className={className}
                    style={{
                        backgroundColor: theme.palette.mode === 'dark' ? 'var(--gray-800)' : 'var(--gray-100)',
                        padding: '2px 4px',
                        margin: '0 4px',
                        borderRadius: '4px',
                        border: '1px solid',
                        borderColor: theme.palette.mode === 'dark' ? 'var(--gray-700)' : 'var(--gray-300)',
                        fontFamily: "'LXGW WenKai Screen', source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace",
                    }}
                >
                    {children}
                </code>
            )
        }
        return (
            
            <div style={{
                maxWidth: '100%', // 代码栏宽度
            }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        backgroundColor: 'var(--gray-800)',
                        fontFamily: "'LXGW WenKai Screen', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                        borderTopLeftRadius: '0.3rem',
                        borderTopRightRadius: '0.3rem',
                        borderBottomLeftRadius: '0',
                        borderBottomRightRadius: '0',
                    }}
                >
                    <span
                        style={{
                            textDecoration: 'none',
                            color: 'var(--gray-500)',
                            padding: '2px',
                            margin: '2px 10px 0 10px',
                        }}
                    >
                        {'<' + language.toUpperCase() + '>'}
                    </span>
                    {
                        !hiddenCodeCopyButton && (
                            <ContentCopyIcon
                                sx={{
                                    textDecoration: 'none',
                                    color: 'var(--text-primary)',
                                    padding: '1px',
                                    margin: '2px 10px 0 10px',
                                    cursor: 'pointer',
                                    opacity: 0.5,
                                    ':hover': {
                                        backgroundColor: 'var(--gray-700)',
                                        opacity: 1,
                                    },
                                }}
                                onClick={() => {
                                    copyToClipboard(String(children))
                                    toastActions.add(t('Copied to Clipboard'))
                                }}
                            />
                        )
                    }
                </div>
                <SyntaxHighlighter
                    children={String(children).replace(/\n$/, '')}
                    style={
                        theme.palette.mode === 'dark'
                            ? atomDark
                            : a11yDark
                    }
                    language={language}
                    PreTag="div"
                    customStyle={{
                        marginTop: '0',
                        margin: '0',
                        borderTopLeftRadius: '0',
                        borderTopRightRadius: '0',
                        borderBottomLeftRadius: '0.3rem',
                        borderBottomRightRadius: '0.3rem',
                        border: 'none',
                        overflowX: 'auto',
                        wordWrap: 'normal',
                        whiteSpace: 'pre',
                        fontFamily: "'LXGW WenKai Screen', source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace",
                    }}
                    wrapLines={true}
                    wrapLongLines={false}
                />
            </div>
        )
    }, [props.children, theme.palette.mode])
}
