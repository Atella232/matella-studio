import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fixMaybeText } from '../../../utils/fixText'
import './SubjectCard.css'
import './SubjectCardProgress.css'

interface SubjectCardProps {
    to?: string
    icon: string
    title: string
    description: string
    color: string
    disabled?: boolean
    disabledLabel?: string
    /** Whole percentage done: draws a bar under the description. The text says it too, so the bar is only a drawing */
    progress?: number
}

export function SubjectCard({
    to,
    icon,
    title,
    description,
    color,
    disabled = false,
    disabledLabel,
    progress
}: SubjectCardProps) {
    const { t } = useTranslation()
    const cardStyle = { '--card-color': color } as CSSProperties
    const cardContent = (
        <>
            <div className="subject-card-icon" aria-hidden="true">
                {fixMaybeText(icon)}
            </div>
            <div className="subject-card-content">
                <h2 className="subject-card-title">{fixMaybeText(title)}</h2>
                <p className="subject-card-description">{fixMaybeText(description)}</p>
                {progress !== undefined && (
                    <span className="subject-card-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></span>
                )}
            </div>
            {disabled && (
                <span className="subject-card-badge">{disabledLabel ?? t('subjects.comingSoon')}</span>
            )}
            {!disabled && (
                <span className="subject-card-arrow" aria-hidden="true">→</span>
            )}
        </>
    )

    if (disabled || !to) {
        return (
            <div className={`subject-card glass ${disabled ? 'disabled' : ''}`} style={cardStyle}>
                {cardContent}
            </div>
        )
    }

    return (
        <Link to={to} className="subject-card glass" style={cardStyle}>
            {cardContent}
        </Link>
    )
}
