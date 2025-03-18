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
    // 使用 CSS 变量来定义颜色
    // 这里的颜色值应与 theme-variables.css 中的变量保持一致
    const getCssVar = (varName: string): string => {
        // 获取 CSS 变量的值
        if (typeof window !== 'undefined') {
            const value = getComputedStyle(document.documentElement).getPropertyValue(`--${varName}`).trim();
            if (value) return value;
        }
        // 如果是在服务器端渲染，返回默认值
        const lightDefaults: Record<string, string> = {
            'primary-main': '#5B9BD5',
            'primary-light': '#8BB8E8',
            'primary-dark': '#3A7CBE',
            'secondary-main': '#4caf50',
            'secondary-light': '#80e27e',
            'secondary-dark': '#087f23',
            'error-main': '#e57373',
            'warning-main': '#ffb74d',
            'info-main': '#64b5f6',
            'success-main': '#81c784',
            'background-default': '#ffffff',
            'background-paper': '#ffffff',
        };
        
        const darkDefaults: Record<string, string> = {
            'primary-main': '#6CA0D4',
            'primary-light': '#9DC2E8',
            'primary-dark': '#4682B4',
            'secondary-main': '#81c784',
            'secondary-light': '#b2fab4',
            'secondary-dark': '#519657',
            'error-main': '#ff8a80',
            'warning-main': '#ffd180',
            'info-main': '#80d8ff',
            'success-main': '#b2fab4',
            'background-default': 'rgb(40, 40, 40)',
            'background-paper': 'rgb(40, 40, 40)',
        };
        
        return realTheme === 'light' 
            ? (lightDefaults[varName] || '#000000') 
            : (darkDefaults[varName] || '#ffffff');
    };

    return {
        palette: {
            mode: realTheme,
            // 主色调
            primary: {
                main: getCssVar('primary-main'),
                light: getCssVar('primary-light'),
                dark: getCssVar('primary-dark'),
                contrastText: '#ffffff',
            },
            // 次要色调
            secondary: {
                main: getCssVar('secondary-main'),
                light: getCssVar('secondary-light'),
                dark: getCssVar('secondary-dark'),
                contrastText: '#ffffff',
            },
            // 错误色
            error: {
                main: getCssVar('error-main'),
                contrastText: '#ffffff',
            },
            warning: {
                main: getCssVar('warning-main'),
                contrastText: '#000000', // 警告色通常使用深色文本以获得更好的对比度
            },
            info: {
                main: getCssVar('info-main'),
                contrastText: '#ffffff',
            },
            success: {
                main: getCssVar('success-main'),
                contrastText: '#000000', // 成功色通常使用深色文本以获得更好的对比度
            },
            background: {
                default: getCssVar('background-default'),
                paper: getCssVar('background-paper'),
            },
            // 文字颜色使用 Material-UI 的默认值
            // 因为 mode 会影响文字颜色，所以这里不需要手动设置
        },
        typography: {
            fontSize,
            fontFamily: '"LXGW WenKai Screen", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif',
        },
    }
}
