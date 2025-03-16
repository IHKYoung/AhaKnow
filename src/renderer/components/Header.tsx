import { useEffect } from 'react'
import { Typography, useTheme } from '@mui/material'
import * as atoms from '../stores/atoms'
import { useAtomValue, useSetAtom } from 'jotai'
import * as sessionActions from '../stores/sessionActions'
import Toolbar from './Toolbar'
import { cn } from '@/lib/utils'
import { headerHeight } from '../Sidebar'

interface Props { }

export default function Header(props: Props) {
    const theme = useTheme()
    const currentSession = useAtomValue(atoms.currentSessionAtom)
    const setChatConfigDialogSession = useSetAtom(atoms.chatConfigDialogAtom)

    useEffect(() => {
        if (
            currentSession.name === 'Untitled'
            && currentSession.messages.length >= 2
        ) {
            sessionActions.generateName(currentSession.id)
            return 
        }
    }, [currentSession.messages.length])

    const editCurrentSession = () => {
        setChatConfigDialogSession(currentSession)
    }

    return (
        <div
            className="pt-3 pb-2 px-4"
            style={{
                height: `${headerHeight}rem`,
                display: 'flex',
                alignItems: 'center',
                borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
                backgroundColor: theme.palette.background.paper,
                position: 'relative',
                zIndex: 10,
            }}
        >
            <div className={cn('w-full mx-auto flex flex-row')}>
                <Typography
                    variant="h6"
                    color="inherit"
                    component="div"
                    noWrap
                    sx={{
                        flex: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}
                    className="flex items-center cursor-pointer"
                    onClick={() => {
                        editCurrentSession()
                    }}
                >
                    {
                        <Typography variant="h6" noWrap className={cn('max-w-56', 'ml-3')}>
                            {currentSession.name}
                        </Typography>
                    }
                </Typography>
                <Toolbar />
            </div>
        </div>
    )
}
