import { Link } from 'react-router-dom'
import { findUnit, nameIn, nextUnit } from '../../data/units'
import { pickText, type UnitLanguage } from './types'
import './NextUnit.css'

/** Where to go when a unit ends: the next one of the course, or the list of topics after the last */
export function NextUnit({ address, language }: { address: string; language: UnitLanguage }) {
    const current = findUnit(address)
    if (!current) return null
    const next = nextUnit(address)
    const topics = `/matematika/${current.course.id}`
    return (
        <nav className="next-unit" aria-label={pickText(language, { eu: 'Eta orain?', es: '¿Y ahora?', en: 'What next?', ar: 'وماذا الآن؟' })}>
            {next && (
                <Link to={next.address} className="next-unit-main">
                    <span className="next-unit-icon" aria-hidden="true">{next.topic.icon}</span>
                    <span>
                        <small>{pickText(language, { eu: 'Hurrengo unitatea', es: 'Siguiente unidad', en: 'Next unit', ar: 'الوحدة التالية' })}</small>
                        <strong>{nameIn(language, next.topic)}</strong>
                    </span>
                    <span className="next-unit-arrow" aria-hidden="true">→</span>
                </Link>
            )}
            {!next && <p>{pickText(language, { eu: 'Hau da ikastaroko azken unitatea.', es: 'Esta es la última unidad del curso.', en: 'This is the last unit of the course.', ar: 'هذه آخر وحدة في السنة الدراسية.' })}</p>}
            <Link to={topics} className="next-unit-all">
                {pickText(language, { eu: 'Ikastaroko gai guztiak', es: 'Todos los temas del curso', en: 'Every topic of the course', ar: 'كل مواضيع السنة الدراسية' })} · {nameIn(language, current.course)}
            </Link>
        </nav>
    )
}
