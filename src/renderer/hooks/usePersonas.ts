import { useState, useEffect } from 'react'
import * as remote from '../packages/remote'
import { PersonaDetail } from '../../shared/types'
import { useAtom } from 'jotai'
import { myPersonasAtom } from '../stores/atoms'

export function useMyPersonas() {
    const [personas, setPersonas] = useAtom(myPersonasAtom)

    const addOrUpdate = (target: PersonaDetail) => {
        setPersonas((personas) => {
            let found = false
            const newPersonas = personas.map((c) => {
                if (c.id === target.id) {
                    found = true
                    return target
                }
                return c
            })
            if (!found) {
                newPersonas.push(target)
            }
            return newPersonas
        })
    }

    const remove = (id: string) => {
        setPersonas((personas) => personas.filter((c) => c.id !== id))
    }

    return {
        personas,
        addOrUpdate,
        remove,
    }
}

export function useRemotePersonas(lang: string, windowOpen: boolean) {
    const [personas, _setPersonas] = useState<PersonaDetail[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [usedLang, setUsedLang] = useState<string | null>(null)
    
    useEffect(() => {
        if (windowOpen) {
            setLoading(true)
            setError(null)
            
            remote.listPersonas(lang)
                .then((personas) => {
                    _setPersonas(personas)
                    setLoading(false)
                })
                .catch((err) => {
                    setError(err)
                    setLoading(false)
                    // 在出错时保持原有数据，不清空 personas
                })
        }
    }, [lang, windowOpen])
    
    return { personas, loading, error, usedLang }
}
