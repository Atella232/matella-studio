import { useParams, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SubjectCard } from '../../components/common/SubjectCard'
import { getCourseById } from '../../data/courses'
import { overviewOf, useUnitIndex } from '../../features/unit-v2/overview'
import { fixMaybeText } from '../../utils/fixText'
import { formatPercent } from '../../utils/numberFormat'
import './TopicsPage.css'

export function TopicsPage() {
    const { courseId } = useParams<{ courseId: string }>()
    const { t, i18n } = useTranslation()
    const index = useUnitIndex()

    const course = courseId ? getCourseById(courseId) : undefined

    // 4. DBH split into the applied and the academic course: the old address shows both
    if (!course) {
        return <Navigate to="/matematika" replace />
    }

    const getCourseName = () => {
        switch (i18n.language) {
            case 'eu': return course.nameEu
            case 'ar': return course.nameAr
            case 'en': return course.nameEn
            default: return course.name
        }
    }

    const getTopicName = (topic: typeof course.topics[0]) => {
        switch (i18n.language) {
            case 'eu': return topic.nameEu
            case 'ar': return topic.nameAr
            case 'en': return topic.nameEn
            default: return topic.name
        }
    }

    /** What the card says under the name: how many lessons there are, or how much is already done */
    const statusOf = (topic: typeof course.topics[0]): { description: string; progress?: number } => {
        if (!topic.active) return { description: t('topics.comingSoon') }
        const overview = index && overviewOf(index, `/matematika/${course.id}/${topic.id}`)
        // A no-break space keeps the height of the line until the index arrives
        if (!overview) return { description: index ? t('topics.available') : '\u00a0' }
        const { done, percent } = overview.progress
        if (done === 0) return { description: t('topics.lessons', { count: overview.lessons.length }) }
        if (percent === 100) return { description: `✓ ${t('topics.completed')}`, progress: 100 }
        return { description: t('topics.done', { percent: formatPercent(percent, i18n.language) }), progress: percent }
    }

    return (
        <div className="topics-page">
            <div className="container">
                <header className="topics-header">
                    <div className="topics-breadcrumb">
                        <a href="#/">{t('subjects.math.title')}</a>
                        <span className="separator">/</span>
                        <a href="#/matematika">{t('courses.title')}</a>
                    </div>
                    <h1 style={{ '--course-color': course.color } as React.CSSProperties}>
                        {fixMaybeText(getCourseName())}
                    </h1>
                    <p className="topics-subtitle">
                        {t('topics.subtitle', { count: course.topics.filter((topic) => topic.active).length })}
                    </p>
                </header>

                <div className="topics-grid">
                    {course.topics.map((topic, index) => (
                        <div
                            key={topic.id}
                            className="topic-item"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <SubjectCard
                                to={topic.active ? `/matematika/${courseId}/${topic.id}` : undefined}
                                icon={topic.icon}
                                title={fixMaybeText(getTopicName(topic))}
                                {...statusOf(topic)}
                                color={course.color}
                                disabled={!topic.active}
                                disabledLabel={t('subjects.comingSoon')}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
