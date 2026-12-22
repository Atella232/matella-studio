import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { languageInAddress, linkInLanguage, withoutLanguage } from '../src/i18n/language.ts'
import type { UnitIndex } from '../src/features/unit-v2/overview.ts'
import { goalsOf, overviewOf } from '../src/features/unit-v2/overview.ts'
import { addProgress, newInCode, progressCode, readProgressCode, savedUnits, shortHash } from '../src/features/unit-v2/progressCode.ts'
import { qrCode } from '../src/utils/qrCode.ts'

const root = path.resolve(import.meta.dirname, '..')
const index = JSON.parse(fs.readFileSync(path.join(root, 'src/data/unitIndex.json'), 'utf8')) as UnitIndex

/** A browser of its own for each device */
const device = (saved: Record<string, unknown> = {}) => new Map(Object.entries(saved).map(([key, value]) => [key, JSON.stringify(value)]))
let current = device()
const use = (next: Map<string, string>) => { current = next }
Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
        getItem: (key: string) => current.get(key) ?? null,
        setItem: (key: string, value: string) => { current.set(key, value) },
        removeItem: (key: string) => { current.delete(key) }
    }
})
const list = (key: string) => JSON.parse(current.get(key) ?? 'null') as unknown

const fractions = index['/matematika/dbh2/zatikiak']
const integers = index['/matematika/dbh2/numeros-enteros']
const studied = () => device({
    [`${fractions.prefix}-learned`]: ['meaning', 'ordering', 'gone-lesson'],
    [`${fractions.prefix}-diagnostic`]: [1, 2, 3, 4],
    [`${fractions.prefix}-diagnostic-correct`]: [1, 3],
    [`${fractions.prefix}-exercise-bank`]: [1, 2, 3, 101, 105, 402],
    [`${fractions.prefix}-lab`]: goalsOf(fractions).lab.slice(0, 5),
    [`${integers.prefix}-play`]: goalsOf(integers).games,
    [`${integers.prefix}-practice`]: [],
    i18nextLng: 'es'
})

test('a link can ask for one of the four languages, and nothing else', () => {
    for (const language of ['eu', 'es', 'en', 'ar'] as const) {
        const link = new URL(linkInLanguage('/matematika/dbh2/zatikiak', language))
        assert.equal(link.origin, 'https://matella.net')
        assert.equal(link.hash, '#/matematika/dbh2/zatikiak')
        assert.equal(languageInAddress(link.search), language)
        assert.equal(withoutLanguage(link), '/#/matematika/dbh2/zatikiak')
    }
    assert.equal(languageInAddress('?lang=ES'), 'es')
    for (const search of ['', '?lang=', '?lang=fr', '?lang=<script>', '?idioma=es']) assert.equal(languageInAddress(search), undefined, search)
    // Whatever else the address had stays (what Instagram or WhatsApp add)
    assert.equal(withoutLanguage({ pathname: '/', search: '?fbclid=1&lang=ar', hash: '#/x' }), '/?fbclid=1#/x')
})

test('the short names of units and lessons are all different', () => {
    const units = Object.values(index)
    assert.equal(new Set(units.map((unit) => shortHash(unit.prefix, 4))).size, units.length)
    for (const unit of units) {
        const lessons = unit.lessons.split(' ')
        assert.equal(new Set(lessons.map((id) => shortHash(id, 3))).size, lessons.length, unit.prefix)
    }
})

test('the progress of one device reaches another one whole', () => {
    use(studied())
    const code = progressCode(index, savedUnits(index))
    const link = linkInLanguage(`/progreso/${code}`, 'es')
    const before = overviewOf(index, '/matematika/dbh2/zatikiak')!.progress
    assert.ok(before.done > 0)
    assert.match(code, /^M1~[0-9a-z]{5}~[0-9a-z._~-]*[0-9a-z]$/, 'it can go inside a link and end a sentence')

    // Alone, as a link, inside a message, cut in lines by the mail and in capitals
    for (const pasted of [code, link, `Hola: ${link}. Gracias`, code.replace(/(.{20})/g, '$1\n'), ` ${code} `]) {
        use(device())
        const reading = readProgressCode(index, pasted)
        assert.equal(reading.kind, 'ready', pasted)
        if (reading.kind !== 'ready') return
        assert.equal(addProgress(index, reading.units), true)
        assert.deepEqual(overviewOf(index, '/matematika/dbh2/zatikiak')!.progress, before)
        assert.deepEqual(list(`${fractions.prefix}-learned`), ['meaning', 'ordering'])
        assert.deepEqual(list(`${fractions.prefix}-exercise-bank`), [1, 2, 3, 101, 105, 402])
        assert.deepEqual(list(`${fractions.prefix}-diagnostic-correct`), [1, 3])
        assert.deepEqual(list(`${integers.prefix}-play`), goalsOf(integers).games)
        assert.equal(newInCode(index, reading.units).length, 0, 'the second time there is nothing new')
    }
})

test('the code is added to what the other device already had: nothing is lost', () => {
    use(studied())
    const code = progressCode(index, savedUnits(index))
    // Without «diagnostic-correct», as the first units saved it: all four count as right
    use(device({ [`${fractions.prefix}-learned`]: ['powers', 'meaning'], [`${fractions.prefix}-exercise-bank`]: [7, 1], [`${fractions.prefix}-diagnostic`]: [5] }))
    const reading = readProgressCode(index, code)
    assert.ok(reading.kind === 'ready' && addProgress(index, reading.units))
    assert.deepEqual(list(`${fractions.prefix}-learned`), ['powers', 'meaning', 'ordering'])
    assert.deepEqual(list(`${fractions.prefix}-exercise-bank`), [7, 1, 2, 3, 101, 105, 402])
    assert.deepEqual(list(`${fractions.prefix}-diagnostic`), [5, 1, 2, 3, 4])
    assert.deepEqual(list(`${fractions.prefix}-diagnostic-correct`), [5, 1, 3])
})

test('a code that is cut, changed or made up is not read', () => {
    use(studied())
    const code = progressCode(index, savedUnits(index))
    for (const wrong of [code.slice(0, -3), code.replace(/.$/, (letter) => letter === 'a' ? 'b' : 'a'), 'M1~aaaaa~bbbb', 'hola', '<img src=x>']) assert.equal(readProgressCode(index, wrong).kind, 'broken', wrong)
    for (const empty of ['', '  \n']) assert.equal(readProgressCode(index, empty).kind, 'none')
    // Well signed but absurd: too many numbers, or units, lessons and games that do not exist
    const signed = (body: string) => `M1~${shortHash(body, 5)}~${body}`
    const unit = shortHash(fractions.prefix, 4)
    assert.equal(readProgressCode(index, signed(`${unit}.1-zz`)).kind, 'broken')
    const strange = readProgressCode(index, signed(`zzzz.1~${unit}zzz.......1-5`))
    assert.ok(strange.kind === 'ready')
    assert.deepEqual(strange.units.map(({ address, learned, lists }) => [address, learned, lists.play, lists.lab]), [['/matematika/dbh2/zatikiak', [], [], []]])
})

test('with nothing done there is no code, and five finished units still fit in the drawing', () => {
    use(device({ [`${fractions.prefix}-learned`]: [], [`${fractions.prefix}-diagnostic`]: [] }))
    assert.equal(progressCode(index, savedUnits(index)), '')

    const course = Object.entries(index).filter(([address]) => address.startsWith('/matematika/dbh2/')).slice(0, 5)
    use(device(Object.fromEntries(course.flatMap(([, unit]) => {
        const goals = goalsOf(unit)
        const some = (count: number) => Array.from({ length: count }, (_, step) => step + 1)
        return [
            [`${unit.prefix}-learned`, goals.lessons], [`${unit.prefix}-play`, goals.games], [`${unit.prefix}-lab`, goals.lab],
            [`${unit.prefix}-diagnostic`, some(8)], [`${unit.prefix}-practice`, some(12)], [`${unit.prefix}-challenges`, some(10)],
            [`${unit.prefix}-exercise-bank`, [1, 2, 3, 5, 8, 101, 102, 104, 201, 202, 207, 301, 305, 401]]
        ]
    }))))
    const link = linkInLanguage(`/progreso/${progressCode(index, savedUnits(index))}`, 'es')
    assert.equal(course.length, 5)
    // With more, the page gives only the link and the code
    assert.ok(qrCode(link), `${link.length} letters`)
})

test('the QR drawing keeps its size and its three corners', () => {
    // Read back with the QR reader of macOS on 2026-12-22, in 12 sizes, the ones used among them
    for (const [text, size] of [['hola', 21], ['https://matella.net/', 25], ['x'.repeat(858), 97]] as const) {
        const rows = qrCode(text)!
        assert.equal(rows.length, size)
        const corner = (x: number, y: number) => rows.slice(y, y + 7).map((row) => row.slice(x, x + 7).map(Number).join('')).join('/')
        for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) assert.equal(corner(x, y), '1111111/1000001/1011101/1011101/1011101/1000001/1111111')
    }
    assert.equal(qrCode('x'.repeat(859)), undefined)
})
