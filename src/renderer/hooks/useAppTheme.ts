import { useMemo, useLayoutEffect, useEffect } from 'react'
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

    useEffect(() => {
        switchTheme(theme)
    }, [])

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
        document.querySelector('html')?.setAttribute('data-theme', activeTheme)
        if (activeTheme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [activeTheme])

    const themeObj = useMemo(() => createTheme(getThemeDesign(activeTheme, fontSize)), [activeTheme, fontSize])
    return themeObj
}

const lightThemeValues = {
    '--primary-main': '#5B9BD5',
    '--primary-dark': '#4A7DAF',
    '--primary-light': '#7CAEE2',
    '--primary-contrast': '#FFFFFF',
    '--secondary-main': '#F8C471',
    '--secondary-dark': '#F5B041',
    '--secondary-light': '#FAD7A0',
    '--secondary-contrast': '#000000',
    '--error-main': '#E74C3C',
    '--error-dark': '#C0392B',
    '--error-light': '#F1948A',
    '--error-contrast': '#FFFFFF',
    '--warning-main': '#F39C12',
    '--warning-dark': '#D68910',
    '--warning-light': '#F8C471',
    '--warning-contrast': '#000000',
    '--info-main': '#3498DB',
    '--info-dark': '#2980B9',
    '--info-light': '#85C1E9',
    '--info-contrast': '#FFFFFF',
    '--success-main': '#2ECC71',
    '--success-dark': '#27AE60',
    '--success-light': '#82E0AA',
    '--success-contrast': '#000000',
    '--text-primary': 'rgba(0, 0, 0, 0.87)',
    '--text-secondary': 'rgba(0, 0, 0, 0.6)',
    '--text-disabled': 'rgba(0, 0, 0, 0.38)',
    '--background-default': '#FFFFFF',
    '--background-paper': '#F5F5F5',
    '--divider': 'rgba(0, 0, 0, 0.12)',
    '--white-alpha-05': 'rgba(255, 255, 255, 0.05)',
    '--white-alpha-10': 'rgba(255, 255, 255, 0.1)',
    '--black-alpha-01': 'rgba(0, 0, 0, 0.01)',
    '--black-alpha-06': 'rgba(0, 0, 0, 0.06)',
    '--black-alpha-10': 'rgba(0, 0, 0, 0.1)',
    '--black-alpha-12': 'rgba(0, 0, 0, 0.12)',
    '--black-alpha-125': 'rgba(0, 0, 0, 0.125)',
    '--gray-100': '#f3f4f6',
    '--gray-300': '#d1d5db',
    '--gray-500': '#6b7280',
    '--gray-700': '#374151',
    '--gray-800': '#1f2937',
    '--shadow-inset': 'rgba(0, 0, 0, 0.06)',
    '--shadow-light': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    '--shadow-medium': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    '--shadow-top': '0 -1px 2px 0 rgba(0, 0, 0, 0.05)',
    '--shadow-left': '-1px 0 2px 0 rgba(0, 0, 0, 0.05)',
    '--shadow-up-light': '0 -1px 2px 0 rgba(0, 0, 0, 0.05)',
    '--shadow-menu': '0px 5px 5px -3px rgba(0,0,0,0.2), 0px 8px 10px 1px rgba(0,0,0,0.14), 0px 3px 14px 2px rgba(0,0,0,0.12)',
};

const darkThemeValues = {
    '--primary-main': '#6CA0D4',
    '--primary-dark': '#5B9BD5',
    '--primary-light': '#7CAEE2',
    '--primary-contrast': '#FFFFFF',
    '--secondary-main': '#F8C471',
    '--secondary-dark': '#F5B041',
    '--secondary-light': '#FAD7A0',
    '--secondary-contrast': '#000000',
    '--error-main': '#E74C3C',
    '--error-dark': '#C0392B',
    '--error-light': '#F1948A',
    '--error-contrast': '#FFFFFF',
    '--warning-main': '#F39C12',
    '--warning-dark': '#D68910',
    '--warning-light': '#F8C471',
    '--warning-contrast': '#000000',
    '--info-main': '#3498DB',
    '--info-dark': '#2980B9',
    '--info-light': '#85C1E9',
    '--info-contrast': '#FFFFFF',
    '--success-main': '#2ECC71',
    '--success-dark': '#27AE60',
    '--success-light': '#82E0AA',
    '--success-contrast': '#000000',
    '--text-primary': '#FFFFFF',
    '--text-secondary': 'rgba(255, 255, 255, 0.7)',
    '--text-disabled': 'rgba(255, 255, 255, 0.5)',
    '--background-default': '#121212',
    '--background-paper': '#1E1E1E',
    '--divider': 'rgba(255, 255, 255, 0.12)',
    '--white-alpha-05': 'rgba(255, 255, 255, 0.05)',
    '--white-alpha-10': 'rgba(255, 255, 255, 0.1)',
    '--black-alpha-01': 'rgba(255, 255, 255, 0.01)',
    '--black-alpha-06': 'rgba(255, 255, 255, 0.06)',
    '--black-alpha-10': 'rgba(255, 255, 255, 0.1)',
    '--black-alpha-12': 'rgba(255, 255, 255, 0.12)',
    '--black-alpha-125': 'rgba(255, 255, 255, 0.125)',
    '--gray-100': '#374151',
    '--gray-300': '#6b7280',
    '--gray-500': '#9ca3af',
    '--gray-700': '#d1d5db',
    '--gray-800': '#1f2937',
    '--shadow-inset': 'rgba(255, 255, 255, 0.06)',
    '--shadow-light': '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
    '--shadow-medium': '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.36)',
    '--shadow-top': '0 -1px 2px 0 rgba(0, 0, 0, 0.5)',
    '--shadow-left': '-1px 0 2px 0 rgba(0, 0, 0, 0.5)',
    '--shadow-up-light': '0 -1px 2px 0 rgba(0, 0, 0, 0.5)',
    '--shadow-menu': '0px 5px 5px -3px rgba(0,0,0,0.5), 0px 8px 10px 1px rgba(0,0,0,0.44), 0px 3px 14px 2px rgba(0,0,0,0.32)',
};

export function getThemeDesign(realTheme: 'light' | 'dark', fontSize: number): ThemeOptions {
    const getThemeValue = (varName: string): string => {
        const themeValues = realTheme === 'light' ? lightThemeValues : darkThemeValues;
        // 修复类型错误，使用类型断言
        return (themeValues as Record<string, string>)[varName] || (realTheme === 'light' ? '#000000' : '#ffffff');
    };

    Object.entries(realTheme === 'light' ? lightThemeValues : darkThemeValues).forEach(([key, value]) => {
        document.documentElement.style.setProperty(key, value);
    });

    return {
        palette: {
            mode: realTheme,
            primary: {
                main: getThemeValue('--primary-main'),
                dark: getThemeValue('--primary-dark'),
                light: getThemeValue('--primary-light'),
                contrastText: getThemeValue('--primary-contrast'),
            },
            secondary: {
                main: getThemeValue('--secondary-main'),
                dark: getThemeValue('--secondary-dark'),
                light: getThemeValue('--secondary-light'),
                contrastText: getThemeValue('--secondary-contrast'),
            },
            error: {
                main: getThemeValue('--error-main'),
                dark: getThemeValue('--error-dark'),
                light: getThemeValue('--error-light'),
                contrastText: getThemeValue('--error-contrast'),
            },
            warning: {
                main: getThemeValue('--warning-main'),
                dark: getThemeValue('--warning-dark'),
                light: getThemeValue('--warning-light'),
                contrastText: getThemeValue('--warning-contrast'),
            },
            info: {
                main: getThemeValue('--info-main'),
                dark: getThemeValue('--info-dark'),
                light: getThemeValue('--info-light'),
                contrastText: getThemeValue('--info-contrast'),
            },
            success: {
                main: getThemeValue('--success-main'),
                dark: getThemeValue('--success-dark'),
                light: getThemeValue('--success-light'),
                contrastText: getThemeValue('--success-contrast'),
            },
            text: {
                primary: getThemeValue('--text-primary'),
                secondary: getThemeValue('--text-secondary'),
                disabled: getThemeValue('--text-disabled'),
            },
            background: {
                default: getThemeValue('--background-default'),
                paper: getThemeValue('--background-paper'),
            },
            divider: getThemeValue('--divider'),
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
