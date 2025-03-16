import { Box } from '@mui/material'
import * as atoms from './stores/atoms'
import { useAtom, useAtomValue } from 'jotai'
import InputBox from './components/InputBox'
import MessageList from './components/MessageList'
import { drawerWidth } from './Sidebar'
import Header from './components/Header'
import ReferencePanel from './components/ReferencePanel'

// 引用面板宽度
export const referencePanelWidth = 320

interface Props {}

export default function MainPane(props: Props) {
    const currentSession = useAtomValue(atoms.currentSessionAtom)
    const [referencePanelOpen] = useAtom(atoms.referencePanelOpenAtom)

    return (
        <Box
            className="h-full w-full"
            sx={{
                flexGrow: 1,
                marginLeft: `${drawerWidth}px`,
                display: 'flex',
            }}
        >
            <div 
                className="flex flex-col h-full flex-grow"
                style={{
                    width: referencePanelOpen ? `calc(100% - ${referencePanelWidth}px)` : '100%',
                    transition: 'width 0.3s ease-in-out'
                }}
            >
                <Header />
                <MessageList />
                <InputBox currentSessionId={currentSession.id} currentSessionType={currentSession.type || 'chat'} />
            </div>
            {referencePanelOpen && <ReferencePanel />}
        </Box>
    )
}
