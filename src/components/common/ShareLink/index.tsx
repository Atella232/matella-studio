import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { linkInLanguage } from '../../../i18n/language'
import { normalizeUnitLanguage, pickText, type UnitLanguage } from '../../../features/unit-v2/types'
import { copyText } from './copyText'
import './ShareLink.css'

const label = { eu: 'Kopiatu orri honen esteka, euskaraz', es: 'Copiar el enlace de esta página, en castellano', en: 'Copy the link to this page, in English', ar: 'انسخ رابط هذه الصفحة بالعربية' }
const copied = { eu: 'Esteka kopiatuta', es: 'Enlace copiado', en: 'Link copied', ar: 'تم نسخ الرابط' }
const byHand = { eu: 'Kopiatu esteka hau:', es: 'Copia este enlace:', en: 'Copy this link:', ar: 'انسخ هذا الرابط:' }

/** Gives away this very page in the language in use: whoever opens the link sees it in that language */
export function ShareLink({ language: used }: { language: string }) {
    const language: UnitLanguage = normalizeUnitLanguage(used)
    const { pathname } = useLocation()
    const link = linkInLanguage(pathname, language, window.location.origin)
    // What happened, and with which link: on another page or in another language it is old news
    const [result, setResult] = useState<{ link: string; done: boolean }>()
    const current = result?.link === link ? result : undefined

    useEffect(() => {
        if (!result?.done) return
        const timer = window.setTimeout(() => setResult(undefined), 4000)
        return () => window.clearTimeout(timer)
    }, [result])

    return (
        <span className="share-link">
            <button type="button" onClick={() => void copyText(link).then((done) => setResult({ link, done }))}>{pickText(language, label)}</button>
            <span role="status">{current?.done && pickText(language, copied)}</span>
            {current && !current.done && (
                <label>
                    {pickText(language, byHand)}
                    <input readOnly dir="ltr" value={link} onFocus={(event) => event.currentTarget.select()} />
                </label>
            )}
        </span>
    )
}
