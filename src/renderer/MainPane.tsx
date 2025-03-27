import { Box } from '@mui/material'
import * as atoms from './stores/atoms'
import { useAtom, useAtomValue } from 'jotai'
import InputBox from './components/InputBox'
import MessageList from './components/MessageList'
import { drawerWidth, fixedSidebarWidth } from './Sidebar'
import Header from './components/Header'
import ReferencePanel from './components/ReferencePanel'
import ChatScrollButtons from './components/ChatScrollButtons'

// 参考面板宽度 rem
export const referencePanelWidth = 20

interface Props {}

export default function MainPane(props: Props) {
    const currentSession = useAtomValue(atoms.currentSessionAtom)
    const [referencePanelOpen] = useAtom(atoms.referencePanelOpenAtom)
    const [sidebarExpanded] = useAtom(atoms.sidebarExpandedAtom)

    // 左侧侧边栏宽度 (固定宽度 + 可展开部分)
    const sidebarWidth = fixedSidebarWidth + (sidebarExpanded ? drawerWidth : 0)

    return (
        <Box
            className="h-full w-full"
            sx={{
                flexGrow: 1,
                marginLeft: `${sidebarWidth}rem`,
                display: 'flex',
                transition: 'margin-left 0.3s ease-in-out',
                maxWidth: `calc(100vw - ${sidebarWidth}rem)`, // 限制最大宽度，避免超出屏幕
                position: 'relative', // 添加相对位置属性以容纳ReferencePanel的绝对定位
            }}
        >
            <div 
                className="flex flex-col h-full flex-grow"
                style={{
                    width: referencePanelOpen ? `calc(100% - ${referencePanelWidth}rem)` : '100%',
                    transition: 'width 0.3s ease-in-out',
                    overflow: 'hidden' 
                }}
            >
                <Header />
                <MessageList />
                <InputBox currentSessionId={currentSession.id} currentSessionType={currentSession.type || 'chat'} />
            </div>
            {referencePanelOpen && <ReferencePanel />}

            {/* 添加滚动控制按钮 - 放在主容器下，避免被内部容器的overflow:hidden截断 */}
            <ChatScrollButtons />
        </Box>
    )
}
