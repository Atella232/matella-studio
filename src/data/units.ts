import { courses, type Course, type Topic } from './courses.ts'

export type SiteLanguage = 'eu' | 'es' | 'en' | 'ar'

/** The name of a course or a topic in the language in use */
export function nameIn(language: string, item: { name: string; nameEu: string; nameEn: string; nameAr: string }): string {
    if (language.startsWith('ar')) return item.nameAr
    if (language.startsWith('en')) return item.nameEn
    if (language.startsWith('es')) return item.name
    return item.nameEu
}

export interface UnitLink {
    /** Address of the unit: /matematika/dbh2/zatikiak */
    address: string
    course: Course
    topic: Topic
}

/** Every open maths unit, course by course, in the order of the topic cards */
export const unitLinks: UnitLink[] = courses.flatMap((course) => course.topics
    .filter((topic) => topic.active)
    .map((topic) => ({ address: `/matematika/${course.id}/${topic.id}`, course, topic })))

export function findUnit(address: string): UnitLink | undefined {
    return unitLinks.find((unit) => unit.address === address)
}

/** The unit after this one in its course; the last one of the course has none */
export function nextUnit(address: string): UnitLink | undefined {
    const index = unitLinks.findIndex((unit) => unit.address === address)
    const next = index < 0 ? undefined : unitLinks[index + 1]
    return next?.course === unitLinks[index]?.course ? next : undefined
}
