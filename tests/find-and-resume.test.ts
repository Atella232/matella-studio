import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { searchAll } from '../src/components/common/TopicSearch/search.ts'
import { findUnit, nextUnit, unitLinks } from '../src/data/units.ts'
import { describePlace, goalsOf, idsIn, overviewOf, placesToResume, type UnitIndex } from '../src/features/unit-v2/overview.ts'
import { unitV2Paths } from '../src/features/unit-v2/paths.ts'
import { unitProgress } from '../src/features/unit-v2/progress.ts'
import { forgetUnit, readRecent, rememberPlace } from '../src/features/unit-v2/recent.ts'
import { formatPercent } from '../src/utils/numberFormat.ts'

const json = (path: string) => JSON.parse(readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8'))
const index = json('data/unitIndex.json') as UnitIndex
const lessons = { eu: json('data/lessons/eu.json'), es: json('data/lessons/es.json'), en: json('data/lessons/en.json'), ar: json('data/lessons/ar.json') }

const stored = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => { stored.set(key, value) },
        removeItem: (key: string) => { stored.delete(key) }
    }
})
beforeEach(() => stored.clear())

const fractions = '/matematika/dbh2/zatikiak'
const save = (suffix: string, ids: unknown[], address = fractions) => stored.set(`${index[address].prefix}-${suffix}`, JSON.stringify(ids))

test('the index of units is up to date with the units', async () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    // If this fails: npm run index
    await promisify(execFile)(process.execPath, ['scripts/unit-index.mjs', '--check'], { cwd: root })
})

test('every open topic has its unit in the index, with lessons in the four languages', () => {
    assert.deepEqual(unitLinks.map(({ address }) => address).sort(), [...unitV2Paths].sort())
    assert.deepEqual(Object.keys(index).sort(), [...unitV2Paths].sort())
    for (const [address, unit] of Object.entries(index)) {
        for (const texts of Object.values(lessons)) assert.equal(texts[address].length, unit.lessons.split(' ').length, address)
    }
    assert.equal(new Set(Object.values(index).map(({ prefix }) => prefix)).size, unitV2Paths.length)
})

test('ranges of ids are read back', () => {
    assert.deepEqual(idsIn('1-3,7'), [1, 2, 3, 7])
    assert.deepEqual(idsIn(''), [])
})

test('progress counts only what exists and keeps 0 and 100 for nothing and everything', () => {
    const goals = { lessons: ['a', 'b'], games: [1, 2], lab: [5], other: 995 }
    const nothing = { diagnostic: [], learned: [], practice: [], bank: [], challenges: [], play: [], lab: [] }
    assert.deepEqual(unitProgress(goals, nothing), { done: 0, total: 1000, percent: 0 })
    assert.equal(unitProgress(goals, { ...nothing, learned: ['a', 'old'], play: [1, 99] }).done, 2)
    assert.equal(unitProgress(goals, { ...nothing, learned: ['a'] }).percent, 1)
    const almost = Array.from({ length: 995 }, (_, id) => id)
    assert.equal(unitProgress(goals, { ...nothing, bank: almost, learned: ['a', 'b'], play: [1, 2] }).percent, 99)
    assert.equal(unitProgress(goals, { ...nothing, bank: almost, learned: ['a', 'b'], play: [1, 2], lab: [5] }).percent, 100)
})

test('a unit that was only opened, or with broken storage, has no progress', () => {
    save('learned', [])
    save('practice', [])
    assert.equal(overviewOf(index, fractions)?.progress.done, 0)
    stored.set(`${index[fractions].prefix}-learned`, '{broken')
    assert.equal(overviewOf(index, fractions)?.progress.done, 0)
    assert.equal(overviewOf(index, '/matematika/dbh9/nothing'), undefined)
})

test('the last place of each unit is remembered, newest first, and its front page does not hide it', () => {
    rememberPlace(`${fractions}/teoria/meaning`)
    rememberPlace('/matematika/dbh1/algebra/laborategia')
    rememberPlace(`${fractions}/teoria/ordering`)
    rememberPlace(fractions)
    rememberPlace('/natura/dbh1/biosfera')
    assert.deepEqual(readRecent().map(({ place }) => place), [`${fractions}/teoria/ordering`, '/matematika/dbh1/algebra/laborategia'])
    forgetUnit(fractions)
    assert.deepEqual(readRecent().map(({ unit }) => unit), ['/matematika/dbh1/algebra'])
    stored.set('matella-recent', JSON.stringify(['/matematika/dbh9/no/teoria', 7, null, 'https://example.com', `${fractions}/teoria`]))
    assert.deepEqual(readRecent(), [{ unit: fractions, place: `${fractions}/teoria` }])
    stored.set('matella-recent', 'broken')
    assert.deepEqual(readRecent(), [])
})

test('there is something to resume only after starting, also for whoever studied before places were remembered', () => {
    assert.deepEqual(placesToResume(index, readRecent(), 2), [])
    save('learned', ['meaning'])
    const [place] = placesToResume(index, readRecent(), 2)
    assert.equal(place.unit, fractions)
    assert.equal(place.place, `${fractions}/teoria/${index[fractions].lessons.split(' ')[1]}`)
    assert.deepEqual(describePlace(index, place), { kind: 'lesson', number: 2 })
    assert.deepEqual(describePlace(index, { unit: fractions, place: `${fractions}/teoria/laburpena` }), { kind: 'summary' })
    assert.deepEqual(describePlace(index, { unit: fractions, place: `${fractions}/jokuak` }), { kind: 'section', section: 'play' })

    // A finished unit is not offered again
    const goals = goalsOf(index[fractions])
    save('learned', goals.lessons)
    save('play', goals.games)
    save('lab', goals.lab)
    save('exercise-bank', Array.from({ length: goals.other }, (_, id) => id))
    rememberPlace(`${fractions}/teoria/meaning`)
    assert.equal(overviewOf(index, fractions)?.progress.percent, 100)
    assert.deepEqual(placesToResume(index, readRecent(), 2), [])
})

test('each unit leads to the next of its course and the last one to none', () => {
    assert.equal(nextUnit(fractions)?.address, '/matematika/dbh2/proporcionalidad')
    assert.equal(nextUnit('/matematika/dbh2/estadistica-probabilidad'), undefined)
    assert.equal(nextUnit('/matematika/dbh9/nothing'), undefined)
    const courses = new Set(unitLinks.map(({ course }) => course.id))
    assert.equal(unitLinks.filter(({ address }) => !nextUnit(address)).length, courses.size)
    assert.ok(unitLinks.every(({ address, course }) => (nextUnit(address)?.course ?? course) === course))
})

test('the search finds topics by name, course, other languages and without accents', () => {
    const topics = (query: string, language = 'es') => searchAll(query, language).topics.map(({ address }) => address)
    assert.deepEqual(topics('fracciones 2 eso'), [fractions])
    assert.deepEqual(topics('2ºESO FRACCION'), [fractions])
    assert.deepEqual(topics('zatikiak dbh 2', 'eu'), [fractions])
    assert.ok(topics('zatikiak', 'ar').includes(fractions))
    assert.ok(topics('كسور', 'ar').includes(fractions))
    assert.ok(topics('trigonometria').includes('/matematika/dbh4-akademikoak/trigonometria'))
    assert.ok(topics('fraciones').includes(fractions), 'one wrong letter')
    assert.equal(topics('dbh 3', 'eu').length, unitLinks.filter(({ course }) => course.id === 'dbh3').length)
    assert.deepEqual(topics('biosfera'), ['/natura/dbh1/biosfera'])
    assert.deepEqual(topics('zzzzzz'), [])
    assert.deepEqual(topics('  ¿? '), [])
})

test('a topic whose whole name fits goes before one that only has the word inside', () => {
    const first = (query: string, language: string) => searchAll(query, language).topics.slice(0, 2).map(({ address }) => address)
    const fractions = ['/matematika/dbh1/zatikiak', '/matematika/dbh2/zatikiak']
    for (const [query, language] of [['zatiki', 'eu'], ['zatikiak', 'eu'], ['fraccion', 'es'], ['fractions', 'en'], ['الكسور', 'ar']]) assert.deepEqual(first(query, language), fractions, query)
})

test('the search finds lessons by title and key words', () => {
    const found = (query: string, language: keyof typeof lessons) => searchAll(query, language, lessons[language]).lessons
    assert.ok(found('mcm', 'es').some(({ address }) => address === '/matematika/dbh2/divisibilidad'), 'm.c.m. without points')
    assert.ok(found('MKT', 'eu').some(({ address }) => address === '/matematika/dbh1/divisibilidad'))
    assert.deepEqual(found('ruffini 3 eso', 'es').map(({ address }) => address), ['/matematika/dbh3/polinomios'])
    assert.equal(found('suma de fracciones', 'es')[0].address, fractions)
    assert.ok(found('suma de fraciones', 'es').some(({ address }) => address === fractions), 'one wrong letter')
    assert.equal(found('dbh 3', 'eu').length, 0, 'a course alone is not a lesson')
    for (const { address, lesson } of found('funciones', 'es')) assert.ok(index[address].lessons.split(' ')[lesson])
})

test('every topic is found by its own name in its own language', () => {
    for (const language of ['eu', 'es', 'en', 'ar'] as const) {
        for (const { address, topic } of unitLinks) {
            const name = { eu: topic.nameEu, es: topic.name, en: topic.nameEn, ar: topic.nameAr }[language]
            assert.ok(searchAll(name, language).topics.some((result) => result.address === address), `${language}: ${name}`)
        }
    }
    assert.equal(findUnit(fractions)?.course.id, 'dbh2')
})

test('percentages are written as each language does', () => {
    assert.deepEqual(['eu', 'es', 'en', 'ar'].map((language) => formatPercent(35, language)), ['%35', '35\u00a0%', '35%', '\u206635%\u2069'])
})

test('the new texts exist in the four languages, with every plural form', () => {
    const forms = { eu: ['one', 'other'], es: ['one', 'other'], en: ['one', 'other'], ar: ['zero', 'one', 'two', 'few', 'many', 'other'] }
    for (const [language, plurals] of Object.entries(forms)) {
        const texts = json(`i18n/locales/${language}.json`)
        for (const plural of plurals) {
            assert.ok(texts.topics[`lessons_${plural}`], `${language} lessons_${plural}`)
            assert.ok(texts.finder[`count_${plural}`], `${language} count_${plural}`)
        }
        for (const key of ['label', 'placeholder', 'clear', 'topics', 'lessons', 'none', 'more']) assert.ok(texts.finder[key], `${language} finder.${key}`)
        assert.ok(texts.resume.title && texts.resume.lesson && texts.topics.done && texts.topics.completed)
        assert.ok(texts.finder.none.includes('{{query}}') && texts.topics.done.includes('{{percent}}'))
    }
})
