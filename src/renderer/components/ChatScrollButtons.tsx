import { Box, Fab, Tooltip, Zoom } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { useTranslation } from 'react-i18next';
import { useAtomValue } from 'jotai';
import { messageListRefAtom, referencePanelOpenAtom } from '../stores/atoms';
import * as scrollActions from '../stores/scrollActions';

/**
 * 聊天滚动控制按钮组件
 * 提供滚动到顶部和底部的快捷按钮
 */
const ChatScrollButtons: React.FC = () => {
    const { t } = useTranslation();
    const messageListRef = useAtomValue(messageListRefAtom);
    const referencePanelOpen = useAtomValue(referencePanelOpenAtom);
    
    const [showButtons, setShowButtons] = useState(false); // 默认不显示按钮
    const [isAtTop, setIsAtTop] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [inputBoxHeight, setInputBoxHeight] = useState(56); // 默认输入框高度
    
    // 用于跟踪按钮显示超时的ref
    const buttonTimeoutRef = useRef<NodeJS.Timeout>();
    
    // 监听鼠标移动，显示按钮
    useEffect(() => {
        // 监听滚动位置变化
        const handleScroll = () => {
            if (!messageListRef || !messageListRef.current) return;
            
            const { scrollTop, scrollHeight, clientHeight } = messageListRef.current;
            const isBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 10;
            const isTop = scrollTop < 10;
            
            setIsAtBottom(isBottom);
            setIsAtTop(isTop);
            
            // 滚动时显示按钮
            setShowButtons(true);
            
            // 清除之前的超时
            clearTimeout(buttonTimeoutRef.current);
            
            // 设置新的超时，3秒后隐藏按钮
            buttonTimeoutRef.current = setTimeout(() => {
                setShowButtons(false);
            }, 3000);
        };
        
        // 监听输入框高度变化
        const observeInputBoxHeight = () => {
            const updateInputBoxHeight = () => {
                const inputBox = document.querySelector('.w-full.mx-auto.flex.flex-col')?.parentElement;
                if (inputBox) {
                    const height = inputBox.getBoundingClientRect().height;
                    setInputBoxHeight(height);
                }
            };
            
            // 初始更新高度
            updateInputBoxHeight();
            
            // 创建ResizeObserver监听输入框大小变化
            const resizeObserver = new ResizeObserver(() => {
                updateInputBoxHeight();
            });
            
            const inputBox = document.querySelector('.w-full.mx-auto.flex.flex-col')?.parentElement;
            if (inputBox) {
                resizeObserver.observe(inputBox);
            }
            
            // 监听窗口大小变化
            window.addEventListener('resize', updateInputBoxHeight);
            
            return () => {
                resizeObserver.disconnect();
                window.removeEventListener('resize', updateInputBoxHeight);
            };
        };
        
        if (messageListRef && messageListRef.current) {
            messageListRef.current.addEventListener('scroll', handleScroll);
            // 初始检查
            handleScroll();
        }
        
        // 观察输入框高度变化
        const cleanupHeightObserver = observeInputBoxHeight();
        
        // 鼠标移动时显示按钮
        const handleMouseMove = () => {
            setShowButtons(true);
            
            // 清除之前的超时
            clearTimeout(buttonTimeoutRef.current);
            
            // 设置新的超时，3秒后隐藏按钮
            buttonTimeoutRef.current = setTimeout(() => {
                setShowButtons(false);
            }, 3000);
        };
        
        window.addEventListener('mousemove', handleMouseMove);
        
        // 清理函数
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (messageListRef && messageListRef.current) {
                messageListRef.current.removeEventListener('scroll', handleScroll);
            }
            clearTimeout(buttonTimeoutRef.current);
            if (cleanupHeightObserver) cleanupHeightObserver();
        };
    }, [messageListRef]);
    
    // 滚动到顶部
    const scrollToTop = () => {
        if (messageListRef && messageListRef.current) {
            messageListRef.current.scrollTo({
                top: 0,
                behavior: 'smooth',
            });
        }
    };
    
    // 滚动到底部
    const scrollToBottom = () => {
        scrollActions.scrollToBottom('smooth');
    };
    
    // 计算按钮位置，输入框上方10px
    const buttonBottomPosition = inputBoxHeight + 10;
    
    // 确定按钮显示状态
    const showUpButton = showButtons && !isAtTop;
    const showDownButton = showButtons && !isAtBottom;
    const isMiddlePosition = showUpButton && showDownButton;
    
    return (
        <Box sx={{ 
            position: 'fixed',
            bottom: `${buttonBottomPosition}px`, // 动态调整位置，始终在输入框上方
            right: referencePanelOpen ? 'calc(20rem + 10px)' : '10px', // 根据右侧面板是否打开调整位置
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            transition: 'right 0.3s ease-in-out, bottom 0.2s ease-in-out' // 平滑过渡
        }}>
            {/* 中间位置：显示两个按钮 */}
            {isMiddlePosition ? (
                <>
                    <Tooltip title={t('Scroll to top')}>
                        <Fab 
                            size="small" 
                            color="primary" 
                            onClick={scrollToTop}
                            sx={{ 
                                opacity: 0.6, 
                                '&:hover': { 
                                    opacity: 1 
                                },
                                width: '28px', // 更小巧
                                height: '28px', // 更小巧
                                minHeight: 'unset', // 覆盖默认最小高度
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)' // 更精致的阴影
                            }}
                        >
                            <KeyboardArrowUpIcon fontSize="small" />
                        </Fab>
                    </Tooltip>
                    <Tooltip title={t('Scroll to bottom')}>
                        <Fab 
                            size="small" 
                            color="primary" 
                            onClick={scrollToBottom}
                            sx={{ 
                                opacity: 0.6, 
                                '&:hover': { 
                                    opacity: 1 
                                },
                                width: '28px', // 更小巧
                                height: '28px', // 更小巧
                                minHeight: 'unset', // 覆盖默认最小高度
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)' // 更精致的阴影
                            }}
                        >
                            <KeyboardArrowDownIcon fontSize="small" />
                        </Fab>
                    </Tooltip>
                </>
            ) : (
                /* 顶部或底部位置：只显示一个按钮 */
                <>
                    {showDownButton && (
                        <Tooltip title={t('Scroll to bottom')}>
                            <Fab 
                                size="small" 
                                color="primary" 
                                onClick={scrollToBottom}
                                sx={{ 
                                    opacity: 0.6, 
                                    '&:hover': { 
                                        opacity: 1 
                                    },
                                    width: '28px', // 更小巧
                                    height: '28px', // 更小巧
                                    minHeight: 'unset', // 覆盖默认最小高度
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)' // 更精致的阴影
                                }}
                            >
                                <KeyboardArrowDownIcon fontSize="small" />
                            </Fab>
                        </Tooltip>
                    )}
                    {showUpButton && !showDownButton && (
                        <Tooltip title={t('Scroll to top')}>
                            <Fab 
                                size="small" 
                                color="primary" 
                                onClick={scrollToTop}
                                sx={{ 
                                    opacity: 0.6, 
                                    '&:hover': { 
                                        opacity: 1 
                                    },
                                    width: '28px', // 更小巧
                                    height: '28px', // 更小巧
                                    minHeight: 'unset', // 覆盖默认最小高度
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)' // 更精致的阴影
                                }}
                            >
                                <KeyboardArrowUpIcon fontSize="small" />
                            </Fab>
                        </Tooltip>
                    )}
                </>
            )}
        </Box>
    );
};

export default ChatScrollButtons;
