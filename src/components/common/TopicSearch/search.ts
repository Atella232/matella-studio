import { availableNaturaCourses } from '../../../data/naturaCourses.ts'
import type { LessonTexts } from '../../../data/lessons.ts'
import { nameIn, unitLinks } from '../../../data/units.ts'

export interface TopicResult {
    kind: 'topic'
    address: string
    icon: string
    color: string
    title: string
    course: string
}

export interface LessonResult {
    kind: 'lesson'
    address: string
    /** Position in the unit, from 0 */
    lesson: number
    title: string
    topic: string
    course: string
    color: string
}

/** Words that say nothing about the topic; «suma de fracciones» must find «Sumar fracciones» */
const emptyWords = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'un', 'una', 'y', 'e', 'en', 'con', 'por', 'a', 'eta', 'the', 'of', 'and', 'in', 'to', 'في', 'من', 'و', 'علي', 'الي'])

/**
 * Text as the search compares it: no capitals, accents or points (m.c.m. → mcm), digits apart from letters
 * (2ºESO → 2 eso) and, in Arabic, one single form of each letter and no article.
 */
export function searchWords(text: string): string[] {
    return text.toLowerCase().normalize('NFD').replace(/[\p{M}ـ.ºª'’]/gu, '')
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
        .replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/(\d)(?=\p{L})|(\p{L})(?=\d)/gu, '$& ')
        .split(/[^\p{L}\p{N}]+/u)
        .map((word) => word.replace(/^و?ال(?=.{3})/u, ''))
        .filter(Boolean)
}

/** The words to look for: without the empty ones, unless there is nothing else */
export function queryWords(query: string): string[] {
    const words = searchWords(query)
    const meaningful = words.filter((word) => !emptyWords.has(word))
    return meaningful.length > 0 ? meaningful : words
}

function sharedStart(a: string, b: string): number {
    let length = 0
    while (length < a.length && length < b.length && a[length] === b[length]) length++
    return length
}

/** One letter too many, missing, changed or swapped with the next one */
function isOneSlipAway(a: string, b: string): boolean {
    const start = sharedStart(a, b)
    const restA = a.slice(start)
    const restB = b.slice(start)
    return restA.slice(1) === restB.slice(1) || restA.slice(1) === restB || restA === restB.slice(1)
        || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
}

/** How well a word of the query fits a word of the text; 0 when it does not */
export function wordScore(asked: string, word: string, forgiving: boolean): number {
    if (word === asked) return 4
    // A number is that number: 1 is not 10
    if (/^\d+$/.test(asked)) return 0
    if (word.startsWith(asked)) return 3
    // Endings change: fracciones and fracción, zatikien and zatikiak
    const shared = sharedStart(asked, word)
    if (shared >= 5 && asked.length - shared <= 3 && word.length - shared <= 3) return 2
    if (asked.length >= 4 && word.includes(asked)) return 1
    if (forgiving && asked.length >= 5 && [-1, 0, 1].some((extra) => isOneSlipAway(asked, word.slice(0, asked.length + extra)))) return 1
    return 0
}

const bestScore = (asked: string, words: string[], forgiving: boolean) => Math.max(0, ...words.map((word) => wordScore(asked, word, forgiving)))

/** Other ways of naming the courses of ESO: the year as the units write it, and in Arabic */
const arabicYears = ['', 'الصف الأول', 'الصف الثاني', 'الصف الثالث', 'الصف الرابع']
const courseWordsOf = (course: { id: string; name: string; nameEu: string; nameEn: string; nameAr: string }) => {
    const year = Number(/^(?:dbh|batx)(\d)/.exec(course.id)?.[1] ?? 0)
    const extra = course.id.startsWith('dbh') ? arabicYears[year] : 'bachiller'
    return [...new Set(searchWords([course.name, course.nameEu, course.nameEn, course.nameAr, extra].join(' ')))]
}

const topics = [
    ...unitLinks,
    ...availableNaturaCourses.flatMap((course) => course.topics.map((topic) => ({ address: `/natura/${course.id}/${topic.id}`, course, topic })))
].map(({ address, course, topic }) => ({
    address,
    course,
    topic,
    // In the four languages: whoever studies in one can look for the word of the textbook in another
    names: [...new Set(searchWords([topic.name, topic.nameEu, topic.nameEn, topic.nameAr].join(' ')))],
    /** The same names, each one on its own */
    wholeNames: [topic.name, topic.nameEu, topic.nameEn, topic.nameAr].map(queryWords),
    courseWords: courseWordsOf(course)
}))

function searchTopics(asked: string[], language: string, forgiving: boolean): TopicResult[] {
    return topics.flatMap(({ address, course, topic, names, wholeNames, courseWords }) => {
        const scores = asked.map((word) => {
            const name = bestScore(word, names, forgiving)
            return name > 0 ? name * 10 : bestScore(word, courseWords, false)
        })
        if (scores.some((score) => score === 0)) return []
        const result: TopicResult = { kind: 'topic', address, icon: topic.icon, color: course.color, title: nameIn(language, topic), course: nameIn(language, course) }
        // «zatiki» is «Zatikiak» before «Polinomioak eta Zatiki Aljebraikoak»: nothing in the name is left over
        const whole = wholeNames.some((name) => name.every((part) => asked.some((word) => wordScore(word, part, forgiving) > 0)))
        return [{ result, score: scores.reduce((total, score) => total + score, whole ? 15 : 0) }]
    }).sort((a, b) => b.score - a.score).map(({ result }) => result)
}

/** The words of every lesson are taken apart once per language, not at every key */
const lessonWords = new WeakMap<LessonTexts, Record<string, Array<{ title: string[]; key: string[] }>>>()

function wordsOf(texts: LessonTexts) {
    let words = lessonWords.get(texts)
    if (!words) {
        words = Object.fromEntries(Object.entries(texts).map(([address, lessons]) => [address, lessons.map(([title, key]) => ({ title: searchWords(title), key: searchWords(key) }))]))
        lessonWords.set(texts, words)
    }
    return words
}

/** Lessons whose title or key words fit; the course and the topic can narrow it down but are not enough on their own */
function searchLessons(asked: string[], language: string, shown: LessonTexts, texts: LessonTexts[], forgiving: boolean): LessonResult[] {
    const words = texts.map(wordsOf)
    return topics.flatMap(({ address, course, topic, names, courseWords }) => {
        const lessons = shown[address] ?? []
        if (lessons.length === 0) return []
        const around = asked.map((word) => bestScore(word, names, forgiving) * 5 || bestScore(word, courseWords, false))
        return lessons.flatMap(([title], lesson) => {
            let own = false
            const scores = asked.map((word, position) => {
                const score = Math.max(...words.map((text) => {
                    const found = text[address]?.[lesson]
                    return found ? bestScore(word, found.title, forgiving) * 10 || bestScore(word, found.key, forgiving) * 4 : 0
                }))
                // A number alone is no lesson: «dbh 3» asks for the course
                if (score > 0 && !/^\d+$/.test(word)) own = true
                return Math.max(score, around[position])
            })
            if (!own || scores.some((score) => score === 0)) return []
            const result: LessonResult = { kind: 'lesson', address, lesson, title, topic: nameIn(language, topic), course: nameIn(language, course), color: course.color }
            return [{ result, score: scores.reduce((total, score) => total + score, 0) }]
        })
    }).sort((a, b) => b.score - a.score).map(({ result }) => result)
}

/**
 * Topics and lessons for what was typed. `shown` are the lessons in the language in use and `texts` those in
 * every language already here. Only when nothing fits does it forgive a wrong letter (fraciones).
 */
export function searchAll(query: string, language: string, shown: LessonTexts = {}, texts: LessonTexts[] = [shown]): { topics: TopicResult[]; lessons: LessonResult[] } {
    const asked = queryWords(query)
    if (asked.length === 0) return { topics: [], lessons: [] }
    for (const forgiving of [false, true]) {
        const found = { topics: searchTopics(asked, language, forgiving), lessons: searchLessons(asked, language, shown, texts, forgiving) }
        if (found.topics.length + found.lessons.length > 0) return found
    }
    return { topics: [], lessons: [] }
}
