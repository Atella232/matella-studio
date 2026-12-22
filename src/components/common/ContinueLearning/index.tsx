import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLessonTexts } from '../../../data/lessons'
import { findUnit, nameIn, type SiteLanguage } from '../../../data/units'
import { describePlace, overviewOf, placesToResume, useUnitIndex } from '../../../features/unit-v2/overview'
import { readRecent, type RecentPlace } from '../../../features/unit-v2/recent'
import { summaryTitle } from '../../../features/unit-v2/routing'
import { normalizeUnitLanguage, pickText, unitSections } from '../../../features/unit-v2/types'
import { formatPercent } from '../../../utils/numberFormat'
import '../SubjectCard/SubjectCardProgress.css'
import './ContinueLearning.css'

/** «Carry on where you left off»: the last units of this browser. Whoever has started nothing does not see it */
export function ContinueLearning() {
    const { t, i18n } = useTranslation()
    const index = useUnitIndex()
    const [recent] = useState(readRecent)
    const language: SiteLanguage = normalizeUnitLanguage(i18n.language)
    const places = index ? placesToResume(index, recent, 2) : []
    const texts = useLessonTexts(places.length > 0 ? [language] : [])
    if (!index || places.length === 0) return null

    const nameOf = (place: RecentPlace) => {
        const name = describePlace(index, place)
        if (name.kind === 'summary') return pickText(language, summaryTitle)
        if (name.kind === 'section') return pickText(language, unitSections.find((section) => section.id === name.section)!.label)
        const title = texts[language]?.[place.unit]?.[name.number - 1]?.[0]
        return `${t('resume.lesson', { number: name.number })}${title ? ` · ${title}` : ''}`
    }

    return (
        <section className="continue-learning" aria-labelledby="continue-learning-title">
            <h2 id="continue-learning-title">{t('resume.title')}</h2>
            <ul>
                {places.map((place) => {
                    const unit = findUnit(place.unit)
                    const progress = overviewOf(index, place.unit)?.progress
                    if (!unit || !progress) return null
                    return (
                        <li key={place.unit}>
                            <Link to={place.place} className="continue-learning-card" style={{ '--card-color': unit.course.color } as React.CSSProperties}>
                                <span className="continue-learning-icon" aria-hidden="true">{unit.topic.icon}</span>
                                <span className="continue-learning-text">
                                    <small>{nameIn(language, unit.course)}</small>
                                    <strong>{nameIn(language, unit.topic)}</strong>
                                    <span className="continue-learning-place">{nameOf(place)}</span>
                                    {progress.done > 0 && (
                                        <span className="continue-learning-progress">
                                            <span className="subject-card-progress" aria-hidden="true"><span style={{ width: `${progress.percent}%` }} /></span>
                                            <span>{t('topics.done', { percent: formatPercent(progress.percent, language) })}</span>
                                        </span>
                                    )}
                                </span>
                                <span className="subject-card-arrow" aria-hidden="true">→</span>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
