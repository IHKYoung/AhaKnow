import React from 'react'
import { TextField, Button } from '@mui/material'
import { useTranslation } from 'react-i18next'

interface TextFieldResetProps extends Omit<React.ComponentProps<typeof TextField>, 'defaultValue' | 'onChange'> {
    value: string
    resetValue?: string
    onChange: (value: string) => void
}

export default function TextFieldReset(props: TextFieldResetProps) {
    const { t } = useTranslation()
    const { value, resetValue = '', onChange, ...restProps } = props
    
    const handleReset = () => onChange(resetValue)
    const handleMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
    }

    const showResetButton = resetValue !== value
    
    return (
        <TextField
            {...restProps}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            InputProps={{
                ...restProps.InputProps,
                endAdornment: showResetButton ? (
                    <Button variant='text' onClick={handleReset} onMouseDown={handleMouseDown}>
                        {t('reset')}
                    </Button>
                ) : restProps.InputProps?.endAdornment
            }}
        />
    )
}
