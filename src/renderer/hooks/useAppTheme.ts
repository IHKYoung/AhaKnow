import { useMemo, useLayoutEffect, useEffect } from 'react'
import { getDefaultStore, useAtomValue } from 'jotai'
import { activeThemeAtom, themeAtom, fontSizeAtom } from '../stores/atoms'
import { createTheme } from '@mui/material/styles'
import { ThemeOptions } from '@mui/material/styles'
import { Theme } from '../../shared/types'
import platform from '../packages/platform'
import devLog from '../../shared/utils/logger'

export const switchTheme = async (theme: Theme, updateThemeAtom: boolean = true) => {
    devLog.debug(`[Theme Debug] switchTheme called with theme=${theme}, updateThemeAtom=${updateThemeAtom}`);
    const store = getDefaultStore()
    // Update the activeThemeAtom for immediate visual feedback
    if (theme === Theme.FollowSystem) {
        const isDark = await platform.shouldUseDarkColors()
        devLog.debug(`[Theme Debug] System theme is ${isDark ? 'dark' : 'light'}`);
        store.set(activeThemeAtom, isDark ? 'dark' : 'light')
    } else {
        devLog.debug(`[Theme Debug] Setting activeThemeAtom to ${theme === Theme.DarkMode ? 'dark' : 'light'}`);
        store.set(activeThemeAtom, theme === Theme.DarkMode ? 'dark' : 'light')
    }
    
    // Update the themeAtom to persist the setting
    if (updateThemeAtom) {
        devLog.debug(`[Theme Debug] Updating themeAtom to ${theme}`);
        store.set(themeAtom, theme)
    } else {
        devLog.debug(`[Theme Debug] Not updating themeAtom`);
    }
}

export default function useAppTheme() {
    const theme = useAtomValue(themeAtom)
    const fontSize = useAtomValue(fontSizeAtom)
    const activeTheme = useAtomValue(activeThemeAtom)

    // 在组件卸载时从 localStorage 读取设置并应用
    useEffect(() => {
        try {
            const settingsStr = localStorage.getItem('settings');
            if (settingsStr) {
                const settings = JSON.parse(settingsStr);
                const savedTheme = settings.theme;
                // Theme enum: 0 = DarkMode, 1 = LightMode, 2 = FollowSystem
                if (savedTheme !== undefined) {
                    // 在初始化时，只应用设置，不更新 themeAtom
                    switchTheme(savedTheme, false);
                }
            }
        } catch (e) {
            console.error('Error initializing theme from localStorage:', e);
        }
    }, []);

    useLayoutEffect(() => {
        devLog.debug('[Theme Debug] Theme changed:', theme);
        // 当 theme 变化时，更新 activeThemeAtom
        switchTheme(theme, false)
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

/**
 * Get Material-UI theme design options based on the active theme
 * This function uses hardcoded color values that match the CSS variables defined in theme-colors.css
 * @param realTheme The active theme ('light' or 'dark')
 * @param fontSize The font size
 * @returns ThemeOptions for Material-UI createTheme
 */
export function getThemeDesign(realTheme: 'light' | 'dark', fontSize: number): ThemeOptions {
    return {
        palette: {
            mode: realTheme,
            primary: {
                main: realTheme === 'light' ? '#5B9BD5' : '#6CA0D4',
                dark: realTheme === 'light' ? '#4A7DAF' : '#5B9BD5',
                light: realTheme === 'light' ? '#7CAEE2' : '#7CAEE2',
                contrastText: '#FFFFFF',
            },
            secondary: {
                main: '#F8C471',
                dark: '#F5B041',
                light: '#FAD7A0',
                contrastText: '#000000',
            },
            error: {
                main: '#E74C3C',
                dark: '#C0392B',
                light: '#F1948A',
                contrastText: '#FFFFFF',
            },
            warning: {
                main: '#F39C12',
                dark: '#D68910',
                light: '#F8C471',
                contrastText: '#000000',
            },
            info: {
                main: '#3498DB',
                dark: '#2980B9',
                light: '#85C1E9',
                contrastText: '#FFFFFF',
            },
            success: {
                main: '#2ECC71',
                dark: '#27AE60',
                light: '#82E0AA',
                contrastText: '#000000',
            },
            text: {
                primary: realTheme === 'light' ? 'rgba(0, 0, 0, 0.87)' : '#FFFFFF',
                secondary: realTheme === 'light' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.7)',
                disabled: realTheme === 'light' ? 'rgba(0, 0, 0, 0.38)' : 'rgba(255, 255, 255, 0.5)',
            },
            background: {
                default: realTheme === 'light' ? '#FFFFFF' : '#121212',
                paper: realTheme === 'light' ? '#FFFFFF' : '#121212',
            },
            divider: realTheme === 'light' ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
        },
        typography: {
            fontSize,
            fontFamily: [
                'LXGW WenKai Screen',
                '-apple-system',
                'BlinkMacSystemFont',
                '"Segoe UI"',
                'Roboto',
                '"Helvetica Neue"',
                'Arial',
                'sans-serif',
            ].join(','),
        },
    }
}
