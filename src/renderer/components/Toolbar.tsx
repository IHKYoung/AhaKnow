import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import * as atoms from '../stores/atoms'
import { useTranslation } from 'react-i18next'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import StyledMenu from './StyledMenu'
import { useState } from 'react'
import { MenuItem, Tooltip } from '@mui/material'
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined';

export default function Toolbar() {
    const { t } = useTranslation()
    const currentSession = useAtomValue(atoms.currentSessionAtom)
    const [referencePanelOpen, setReferencePanelOpen] = useAtom(atoms.referencePanelOpenAtom)

    const setSessionCleanDialog = useSetAtom(atoms.sessionCleanDialogAtom)

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
    const open = Boolean(anchorEl)

    const handleMoreMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation()
        event.preventDefault()
        setAnchorEl(event.currentTarget)
    }
    const handleMoreMenuClose = () => {
        setAnchorEl(null)
    }
    const handleSessionClean = () => {
        setSessionCleanDialog(currentSession)
        handleMoreMenuClose()
    }

    // 切换引用面板的显示状态
    const toggleReferencePanel = () => {
        setReferencePanelOpen(!referencePanelOpen)
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Tooltip title={referencePanelOpen ? t('Close Deep Chat') : t('Open Deep Chat')}>
                <IconButton
                    color="inherit"
                    onClick={toggleReferencePanel}
                    sx={{ mr: 1 }}
                >
                    {referencePanelOpen ? <TipsAndUpdatesIcon /> : <TipsAndUpdatesOutlinedIcon />}
                </IconButton>
            </Tooltip>
            
            <IconButton
                edge="start"
                color="inherit"
                aria-label="more-menu-button"
                sx={{}}
                onClick={handleMoreMenuOpen}
            >
                <MoreHorizIcon />
            </IconButton>
            <StyledMenu
                anchorEl={anchorEl}
                open={open}
                onClose={handleMoreMenuClose}
            >
                <MenuItem onClick={handleSessionClean} disableRipple
                    sx={{
                        '&:hover': {
                            backgroundColor: 'var(--error-alpha-10)',
                        },
                    }}
                >
                    <CleaningServicesIcon fontSize="small" />
                    {t('Clear All Messages')}
                </MenuItem>
            </StyledMenu>
        </Box>
    )
}
