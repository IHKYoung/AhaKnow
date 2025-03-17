import { useMemo, useLayoutEffect } from 'react'
import { getDefaultStore, useAtomValue } from 'jotai'
import { activeThemeAtom, themeAtom, fontSizeAtom } from '../stores/atoms'
import { createTheme } from '@mui/material/styles'
import { ThemeOptions } from '@mui/material/styles'
import { Theme } from '../../shared/types'
import platform from '../packages/platform'

export const switchTheme = async (theme: Theme) => {
    const store = getDefaultStore()
    if (theme === Theme.FollowSystem) {
        const isDark = await platform.shouldUseDarkColors()
        store.set(activeThemeAtom, isDark ? 'dark' : 'light')
    } else {
        store.set(activeThemeAtom, theme === Theme.DarkMode ? 'dark' : 'light')
    }
}

export default function useAppTheme() {
    const theme = useAtomValue(themeAtom)
    const fontSize = useAtomValue(fontSizeAtom)
    const activeTheme = useAtomValue(activeThemeAtom)

    useLayoutEffect(() => {
        switchTheme(theme)
    }, [theme])

    useLayoutEffect(() => {
        platform.onSystemThemeChange(() => {
            const store = getDefaultStore()
            const theme = store.get(themeAtom)
            switchTheme(theme)
        })
    }, [])

    useLayoutEffect(() => {
        // update material-ui theme
        document.querySelector('html')?.setAttribute('data-theme', activeTheme)
        // update tailwindcss theme
        if (activeTheme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [activeTheme])

    const themeObj = useMemo(() => createTheme(getThemeDesign(activeTheme, fontSize)), [activeTheme, fontSize])
    return themeObj
}

export function getThemeDesign(realTheme: 'light' | 'dark', fontSize: number): ThemeOptions {
    return {
        palette: {
            mode: realTheme,
            // 舒适的蓝色主色调
            primary: {
                main: realTheme === 'light' ? '#3f87d5' : '#82b1ff', // 舒适蓝
                light: realTheme === 'light' ? '#6fb0ff' : '#b6e3ff',
                dark: realTheme === 'light' ? '#1565c0' : '#5472d3',
                contrastText: '#ffffff',
            },
            // 舒适的绿色次要色调
            secondary: {
                main: realTheme === 'light' ? '#4caf50' : '#81c784', // 舒适绿
                light: realTheme === 'light' ? '#80e27e' : '#b2fab4',
                dark: realTheme === 'light' ? '#087f23' : '#519657',
                contrastText: '#ffffff',
            },
            // 功能色
            error: {
                main: realTheme === 'light' ? '#e57373' : '#ff8a80', // 柔和红
            },
            warning: {
                main: realTheme === 'light' ? '#ffb74d' : '#ffd180', // 温和橙
            },
            info: {
                main: realTheme === 'light' ? '#64b5f6' : '#80d8ff', // 浅蓝
            },
            success: {
                main: realTheme === 'light' ? '#81c784' : '#b2fab4', // 温和绿
            },
            ...(realTheme === 'light'
                ? {
                    background: {
                        default: '#ffffff', // 恢复为白色背景
                        paper: '#ffffff',
                    },
                    text: {
                        primary: 'rgba(0, 0, 0, 0.87)',
                        secondary: 'rgba(0, 0, 0, 0.6)',
                    },
                }
                : {
                    background: {
                        default: 'rgb(40, 40, 40)',
                        paper: 'rgb(40, 40, 40)',
                    },
                    text: {
                        primary: '#ffffff',
                        secondary: 'rgba(255, 255, 255, 0.7)',
                    },
                }),
        },
        typography: {
            fontSize,
            fontFamily: '"LXGW WenKai Screen", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif',
        },
    }
}
