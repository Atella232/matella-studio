import { getCourseById } from '../../../data/courses.ts'
import { getNaturaCourseById } from '../../../data/naturaCourses.ts'
import { fixMaybeText } from '../../../utils/fixText.ts'

type Names = { name: string; nameEu: string; nameEn: string; nameAr: string }

const nameIn = (language: string, item: Names) => fixMaybeText(
    language === 'eu' ? item.nameEu : language === 'ar' ? item.nameAr : language === 'en' ? item.nameEn : item.name
)

/**
 * What the browser tab says on the pages of the site, in the language in use.
 * The V2 units write their own title (UnitPage), so they are not asked here.
 */
export function pageTitle(pathname: string, language: string, t: (key: string) => string): string {
    const [subject, courseId, topicId] = pathname.split('/').filter(Boolean)
    const home = `Matella · ${t('common.tagline')}`
    const titled = (...parts: string[]) => `${parts.join(' · ')} | Matella`

    if (subject === 'matematika') {
        const course = courseId ? getCourseById(courseId) : undefined
        return course ? titled(nameIn(language, course), t('subjects.math.title')) : titled(t('courses.title'))
    }
    if (subject === 'natura') {
        const course = courseId ? getNaturaCourseById(courseId) : undefined
        const topic = course?.topics.find((item) => item.id === topicId)
        return titled(...[topic && nameIn(language, topic), course && nameIn(language, course), t('subjects.natura.title')].filter((part) => part !== undefined))
    }
    if (subject === 'accesibilidad') return titled(t('footer.accessibility'))
    if (subject === 'progreso') return titled(t('footer.progress'))
    if (subject === 'privacidad') return titled(t('footer.privacy'))
    if (subject === 'creditos') return titled(t('footer.credits'))
    return home
}
