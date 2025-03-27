import { Menu, MenuProps } from '@mui/material'
import 'katex/dist/katex.min.css'
import { styled, alpha } from '@mui/material/styles'

const StyledMenu = styled((props: MenuProps) => (
    <Menu
        elevation={0}
        anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
        }}
        transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
        }}
        PopoverClasses={{
            root: '',
            paper: 'bg-white dark:bg-slate-800'
        }}
        {...props}
    />
))(({ theme }) => ({
    '& .MuiPaper-root': {
        backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[100],
        borderRadius: 6,
        marginTop: theme.spacing(1),
        minWidth: 140,
        color: theme.palette.mode === 'light' ? theme.palette.grey[800] : theme.palette.grey[300],
        boxShadow: `var(--shadow-menu)`,
        '& .MuiMenu-list': {
            padding: '0px 0',
        },
        '& .MuiMenuItem-root': {
            padding: '8px',
            '& .MuiSvgIcon-root': {
                color: theme.palette.text.secondary,
                marginRight: theme.spacing(1.5),
            },
            '&:active': {
                backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
            },
        },
        '& hr': {
            margin: '2px 0',
        },
    },
}))

export default StyledMenu
