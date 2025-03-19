import { TextField, Slider, Typography, Box } from '@mui/material'
import { useTranslation } from 'react-i18next'

export interface Props {
    value: number
    onChange(value: number): void
    className?: string
}

//* 控制上下文对话加入当前对话的数量
//* 可能需要加一个提示，上下文数量越多，token消耗越大，回应越慢
export default function MaxContextMessageCountSlider(props: Props) {
    const { t } = useTranslation()
    return (
        <Box sx={{ margin: '10px' }} className={props.className}>
            <Box>
                <Typography id="discrete-slider" gutterBottom>
                    {t('Max Message Count in Context')}
                </Typography>
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    margin: '0 auto',
                }}
            >
                <Box sx={{ width: '92%' }}>
                    <Slider
                        value={props.value}
                        onChange={(_event, value) => {
                            const v = Array.isArray(value) ? value[0] : value
                            props.onChange(v)
                        }}
                        aria-labelledby="discrete-slider"
                        valueLabelDisplay="auto"
                        step={2}
                        min={0}
                        max={52}
                        marks
                        valueLabelFormat={(value) => {
                            if (value === 52) {
                                return t('No Limit')
                            }
                            return value
                        }}
                    />
                </Box>
                <TextField
                    sx={{ marginLeft: 2, width: '100px' }}
                    value={props.value > 50 ? t('No Limit') : props.value}
                    onChange={(event) => {
                        const s = event.target.value.trim()
                        const v = parseInt(s)
                        if (isNaN(v)) {
                            return
                        }
                        props.onChange(v)
                    }}
                    type="text"
                    size="small"
                    variant="outlined"
                />
            </Box>
            <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                    {t('Tip: Balance between context richness and performance - more messages mean higher token usage and longer response times.')}
                </Typography>
            </Box>
        </Box>
    )
}
