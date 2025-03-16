import React, { useState, useEffect } from 'react'
import {
    Button,
    Avatar,
    useTheme,
    IconButton,
    Tabs,
    Tab,
    Divider,
    Dialog,
    DialogContent,
    DialogActions,
    DialogTitle,
    TextField,
    FormGroup,
    FormControlLabel,
    Switch,
    MenuItem,
    Typography,
    Box,
    ButtonGroup,
} from '@mui/material'
import { PersonaDetail, Message } from '../../shared/types'
import { useTranslation } from 'react-i18next'
import EditIcon from '@mui/icons-material/Edit'
import StyledMenu from '../components/StyledMenu'
import StarIcon from '@mui/icons-material/Star'
import StarOutlineIcon from '@mui/icons-material/StarOutline'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import MoreHorizOutlinedIcon from '@mui/icons-material/MoreHorizOutlined'
import { useMyPersonas, useRemotePersonas } from '../hooks/usePersonas'
import * as remote from '../packages/remote'
import { v4 as uuidv4 } from 'uuid'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import * as atoms from '../stores/atoms'
import * as sessionActions from '../stores/sessionActions'
import { useAtomValue } from 'jotai'
import platform from '../packages/platform'
import { trackingEvent } from '@/packages/event'
import devLog from '../../shared/utils/logger'

interface Props {
    open: boolean
    close(): void
}

export default function PersonaWindow(props: Props) {
    const language = useAtomValue(atoms.languageAtom)

    const { t } = useTranslation()

    const store = useMyPersonas()
    const remoteStore = useRemotePersonas(language, props.open)

    const createChatSessionWithPersona = (persona: PersonaDetail) => {
        const msgs: Message[] = []
        msgs.push({ id: uuidv4(), role: 'system', content: persona.prompt })
        if (persona.demoQuestion) {
            msgs.push({
                id: uuidv4(),
                role: 'user',
                content: persona.demoQuestion,
            })
        }
        if (persona.demoAnswer) {
            msgs.push({
                id: uuidv4(),
                role: 'assistant',
                content: persona.demoAnswer,
            })
        }
        sessionActions.create({
            id: uuidv4(),
            name: persona.name,
            type: 'chat',
            picUrl: persona.picUrl,
            messages: msgs,
            personaId: persona.id,
        })
        trackingEvent('create_persona_conversation', { event_category: 'user' })
    }

    const usePersona = (detail: PersonaDetail) => {
        const newDetail = { ...detail, usedCount: (detail.usedCount || 0) + 1 }
        
        // 添加调试日志
        devLog.info('使用角色，详情:', JSON.stringify(newDetail, null, 2))
        devLog.info('shared 属性值:', newDetail.shared)
        
        devLog.info('使用角色时不触发分享功能')
        // if (newDetail.shared) {
        //     devLog.info('使用的角色将要触发 recordPersonaShare 函数')
        //     remote.recordPersonaShare(newDetail)
        // } else {
        //     devLog.info('未触发分享功能，因为 shared 属性为 false')
        // }
        
        store.addOrUpdate(newDetail)
        createChatSessionWithPersona(newDetail)
        props.close()
    }

    const [personaEdit, setPersonaEdit] = useState<PersonaDetail | null>(null)
    useEffect(() => {
        if (!props.open) {
            setPersonaEdit(null)
        } else {
            trackingEvent('persona_window', { event_category: 'screen_view' })
        }
    }, [props.open])

    const list = [
        ...store.personas.filter((item) => item.starred).sort((a, b) => b.usedCount - a.usedCount),
        ...store.personas.filter((item) => !item.starred).sort((a, b) => b.usedCount - a.usedCount),
    ]

    return (
        <Dialog open={props.open} onClose={props.close} fullWidth maxWidth="md" classes={{ paper: 'h-4/5' }}>
            <DialogTitle>{t('My Personas')}</DialogTitle>
            <DialogContent style={{ width: '100%' }}>
                {personaEdit ? (
                    <PersonaForm
                        personaDetail={personaEdit}
                        close={() => {
                            setPersonaEdit(null)
                        }}
                        save={(detail) => {
                            store.addOrUpdate(detail)
                            setPersonaEdit(null)
                        }}
                    />
                ) : (
                    <Button
                        variant="outlined"
                        startIcon={<AddCircleOutlineIcon />}
                        onClick={() => {
                            getEmptyPersona().then(setPersonaEdit)
                        }}
                    >
                        {t('Create New Persona')}
                    </Button>
                )}
                <ScrollableTabsButtonAuto
                    values={[{ value: 'my', label: t('My Personas') }]}
                    currentValue="my"
                    onChange={() => { }}
                />
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        width: '100%',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                    }}
                >
                    {list.map((item, ix) => (
                        <MiniItem
                            key={`${item.id}_${ix}`}
                            mode="local"
                            detail={item}
                            useMe={() => usePersona(item)}
                            switchStarred={() => {
                                store.addOrUpdate({
                                    ...item,
                                    starred: !item.starred,
                                })
                            }}
                            editMe={() => {
                                setPersonaEdit(item)
                            }}
                            deleteMe={() => {
                                store.remove(item.id)
                            }}
                        />
                    ))}
                </div>

                <ScrollableTabsButtonAuto
                    values={[
                        {
                            value: 'AhaKnow-featured',
                            label: t('AhaKnow Featured'),
                        },
                    ]}
                    currentValue="AhaKnow-featured"
                    onChange={() => { }}
                />
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        width: '100%',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                    }}
                >
                    {remoteStore.personas.map((item, ix) => (
                        <MiniItem key={`${item.id}_${ix}`} mode="remote" detail={item} useMe={() => usePersona(item)} />
                    ))}
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={props.close}>{t('close')}</Button>
            </DialogActions>
        </Dialog>
    )
}

type MiniItemProps =
    | {
        mode: 'local'
        detail: PersonaDetail
        useMe(): void
        switchStarred(): void
        editMe(): void
        deleteMe(): void
    }
    | {
        mode: 'remote'
        detail: PersonaDetail
        useMe(): void
    }

function MiniItem(props: MiniItemProps) {
    const { t } = useTranslation()
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
    const open = Boolean(anchorEl)
    const usePersona = (event: React.MouseEvent<HTMLElement>) => {
        event.preventDefault()
        if (open) {
            return
        }
        props.useMe()
    }
    const openMenu = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation()
        event.preventDefault()
        setAnchorEl(event.currentTarget)
    }
    const closeMenu = () => {
        setAnchorEl(null)
    }
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                padding: '5px',
                margin: '5px',
                cursor: 'pointer',
                '.edit-icon': {
                    opacity: 0,
                },
                '&:hover .edit-icon': {
                    opacity: 1,
                },
            }}
            className='w-48 hover:bg-slate-400/25 border-solid border-slate-400/20 rounded-md'
            onClick={usePersona}
        >
            <Avatar
                sizes="30px"
                sx={{ width: '30px', height: '30px' }}
                src={props.detail.picUrl}
            ></Avatar>
            <div
                style={{
                    marginLeft: '5px',
                }}
                className='w-28'
            >
                <Typography variant="body1" noWrap>
                    {props.detail.name}
                </Typography>
            </div>

            {props.mode === 'local' && (
                <>
                    <div
                        style={{
                            width: '30px',
                            height: '10px',
                            marginLeft: '2px',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        <IconButton onClick={openMenu}>
                            {props.detail.starred ? (
                                <StarIcon color="primary" fontSize="small" />
                            ) : (
                                <MoreHorizOutlinedIcon className="edit-icon" color="primary" fontSize="small" />
                            )}
                        </IconButton>
                    </div>
                    <StyledMenu
                        MenuListProps={{
                            'aria-labelledby': 'long-button',
                        }}
                        anchorEl={anchorEl}
                        open={open}
                        onClose={closeMenu}
                    >
                        <MenuItem
                            key={'star'}
                            onClick={() => {
                                props.switchStarred()
                                closeMenu()
                            }}
                            disableRipple
                        >
                            {props.detail.starred ? (
                                <>
                                    <StarOutlineIcon fontSize="small" />
                                    {t('unstar')}
                                </>
                            ) : (
                                <>
                                    <StarIcon fontSize="small" />
                                    {t('star')}
                                </>
                            )}
                        </MenuItem>

                        <MenuItem
                            key={'edit'}
                            onClick={() => {
                                props.editMe()
                                closeMenu()
                            }}
                            disableRipple
                        >
                            <EditIcon />
                            {t('edit')}
                        </MenuItem>

                        <Divider sx={{ my: 0.5 }} />

                        <MenuItem
                            key={'del'}
                            onClick={() => {
                                setAnchorEl(null)
                                closeMenu()
                                props.deleteMe()
                            }}
                            disableRipple
                            sx={{
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 0, 0, 0.1)',
                                },
                            }}
                        >
                            <DeleteForeverIcon />
                            {t('delete')}
                        </MenuItem>
                    </StyledMenu>
                </>
            )}
        </Box>
    )
}

interface TabsProps {
    currentValue: string
    values: { value: string; label: string }[]
    onChange(value: string): void
}
function ScrollableTabsButtonAuto(props: TabsProps) {
    return (
        <Box sx={{ marginTop: '14px' }}>
            <Tabs
                component="a"
                value={props.currentValue}
                onChange={(event, newValue) => {
                    props.onChange(newValue)
                }}
                variant="scrollable"
                scrollButtons={false}
            >
                {props.values.map((item) => (
                    <Tab key={item.value} label={item.label} value={item.value} />
                ))}
            </Tabs>
        </Box>
    )
}

interface PersonaFormProps {
    personaDetail: PersonaDetail
    close(): void
    save(personaDetail: PersonaDetail): void
    // premiumActivated: boolean
    // openPremiumPage(): void
}

function PersonaForm(props: PersonaFormProps) {
    const { t } = useTranslation()
    const theme = useTheme()
    const language = useAtomValue(atoms.languageAtom) // 获取当前语言设置
    const [personaEdit, setPersonaEdit] = useState<PersonaDetail>(props.personaDetail)
    useEffect(() => {
        setPersonaEdit(props.personaDetail)
    }, [props.personaDetail])
    const [helperTexts, setHelperTexts] = useState({
        name: <></>,
        prompt: <></>,
    })
    const inputHandler = (field: keyof PersonaDetail) => {
        return (event: React.ChangeEvent<HTMLInputElement>) => {
            setHelperTexts({ name: <></>, prompt: <></> })
            setPersonaEdit({ ...personaEdit, [field]: event.target.value })
        }
    }
    const save = () => {
        personaEdit.name = personaEdit.name.trim()
        personaEdit.prompt = personaEdit.prompt.trim()
        if (personaEdit.picUrl) {
            personaEdit.picUrl = personaEdit.picUrl.trim()
        }
        if (personaEdit.name.length === 0) {
            setHelperTexts({
                ...helperTexts,
                name: <p style={{ color: 'red' }}>{t('cannot be empty')}</p>,
            })
            return
        }
        if (personaEdit.prompt.length === 0) {
            setHelperTexts({
                ...helperTexts,
                prompt: <p style={{ color: 'red' }}>{t('cannot be empty')}</p>,
            })
            return
        }
        // 在保存角色时检查是否需要分享
        if (personaEdit.shared) {
            devLog.info('保存角色时分享，详情:', JSON.stringify(personaEdit, null, 2))
            // 添加语言属性
            const personaWithLanguage = {
                ...personaEdit,
                language: language // 使用在组件内部获取的语言设置
            }
            remote.recordPersonaShare(personaWithLanguage)
        } else {
            devLog.info('保存角色时不分享，因为 shared 属性为 false')
        }
        props.save(personaEdit)
        trackingEvent('create_persona', { event_category: 'user' })
    }
    return (
        <Box
            sx={{
                marginBottom: '20px',
                backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[700] : theme.palette.grey[50],
                padding: '8px',
            }}
        >
            <TextField
                margin="dense"
                label={t('Persona Name')}
                fullWidth
                variant="outlined"
                placeholder={t('My Assistant') as any}
                value={personaEdit.name}
                onChange={inputHandler('name')}
                helperText={helperTexts['name']}
            />
            <TextField
                margin="dense"
                label={t('Persona Prompt')}
                placeholder={t('Persona Prompt Demo') as any}
                fullWidth
                variant="outlined"
                multiline
                minRows={4}
                maxRows={10}
                value={personaEdit.prompt}
                onChange={inputHandler('prompt')}
                helperText={helperTexts['prompt']}
            />
            <TextField
                margin="dense"
                label={t('Persona Avatar URL')}
                placeholder="http://xxxxx/xxx.png"
                fullWidth
                variant="outlined"
                value={personaEdit.picUrl}
                onChange={inputHandler('picUrl')}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <FormGroup row>
                    <FormControlLabel
                        control={<Switch />}
                        label={t('Share with AhaKnow')}
                        checked={personaEdit.shared}
                        onChange={(e, checked) => setPersonaEdit({ ...personaEdit, shared: checked })}
                    />
                </FormGroup>
                <ButtonGroup>
                    <Button variant="outlined" onClick={() => props.close()}>
                        {t('cancel')}
                    </Button>
                    <Button variant="contained" onClick={save}>
                        {t('save')}
                    </Button>
                </ButtonGroup>
            </Box>
        </Box>
    )
}

export async function getEmptyPersona(): Promise<PersonaDetail> {
    const conf = await platform.getConfig()
    return {
        id: `${conf.uuid}:${uuidv4()}`,
        name: '',
        picUrl: '',
        prompt: '',
        starred: false,
        usedCount: 0,
        shared: true,
    }
}
