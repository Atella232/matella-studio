import { goalsOf, type UnitIndex } from './overview.ts'
import { readList } from './storage.ts'

/**
 * The progress of this browser as a short code, to carry it to another device without accounts or servers.
 *
 *   M1~<check>~<unit>~<unit>…     unit = <4 letters of the unit><3 letters per lesson>.<list>.<list>…
 *
 * Lessons and units go as short hashes of their ids, never as positions, so the code still works when the site
 * gains lessons. A list of numbers goes in base 36, each one as the distance to the one before: 5_1-3 is 5, 6, 7, 8, 9.
 * Only letters, digits and . _ - ~ appear, so the code also fits inside a link.
 */
const VERSION = 'M1'
const LISTS = ['diagnostic', 'diagnostic-correct', 'practice', 'exercise-bank', 'challenges', 'play', 'lab'] as const
type ListName = typeof LISTS[number]

/** What is saved of one unit */
export interface UnitCopy {
    address: string
    learned: string[]
    lists: Record<ListName, number[]>
}

export type CodeReading = { kind: 'ready'; units: UnitCopy[] } | { kind: 'none' } | { kind: 'broken' }

/** Short name of a text, always the same in every browser */
export function shortHash(text: string, length: number): string {
    let hash = 0x811c9dc5
    for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0)!, 0x01000193) >>> 0
    hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b) >>> 0
    hash = (hash ^ (hash >>> 13)) >>> 0
    return hash.toString(36).padStart(7, '0').slice(-length)
}

const isId = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value < 10_000_000

function writeNumbers(ids: number[]): string {
    const sorted = [...new Set(ids)].sort((a, b) => a - b)
    const groups: Array<[number, number]> = []
    for (const id of sorted) {
        const last = groups.at(-1)
        if (last && last[1] === id - 1) last[1] = id
        else groups.push([id, id])
    }
    let before = 0
    return groups.map(([from, to]) => {
        const text = `${(from - before).toString(36)}${to > from ? `-${(to - from).toString(36)}` : ''}`
        before = to
        return text
    }).join('_')
}

/** The numbers of a list, or undefined if it is not one; no list of the site comes near 500 */
function readNumbers(text: string): number[] | undefined {
    const ids: number[] = []
    let before = 0
    for (const group of text ? text.split('_') : []) {
        const match = group.match(/^([0-9a-z]{1,6})(?:-([0-9a-z]{1,2}))?$/)
        if (!match) return undefined
        const from = before + parseInt(match[1], 36)
        const to = from + (match[2] ? parseInt(match[2], 36) : 0)
        if (!isId(to) || ids.length + to - from >= 500) return undefined
        for (let id = from; id <= to; id += 1) ids.push(id)
        before = to
    }
    return ids
}

/** Everything this browser has saved, unit by unit; units with nothing done are left out */
export function savedUnits(index: UnitIndex): UnitCopy[] {
    return Object.entries(index).map(([address, unit]) => {
        const read = (list: string, fallback?: string) => readList(`${unit.prefix}-${list}`, fallback && `${unit.prefix}-${fallback}`)
        const known = unit.lessons.split(' ')
        return {
            address,
            learned: read('learned').filter((id): id is string => typeof id === 'string' && known.includes(id)),
            // The first units saved only which questions were answered: UnitPage reads them in the same way
            lists: Object.fromEntries(LISTS.map((list) => [list, read(list, list === 'diagnostic-correct' ? 'diagnostic' : undefined).filter(isId)])) as Record<ListName, number[]>
        }
    }).filter((unit) => unit.learned.length > 0 || LISTS.some((list) => unit.lists[list].length > 0))
}

/** The code, or an empty text if there is nothing to carry */
export function progressCode(index: UnitIndex, units: UnitCopy[]): string {
    if (units.length === 0) return ''
    const body = units.map(({ address, learned, lists }) => [
        shortHash(index[address].prefix, 4) + learned.map((id) => shortHash(id, 3)).join(''),
        ...LISTS.map((list) => writeNumbers(lists[list]))
    ].join('.').replace(/\.+$/, '')).join('~')
    return `${VERSION}~${shortHash(body, 5)}~${body}`
}

function readBody(index: UnitIndex, body: string): UnitCopy[] | undefined {
    const byName = new Map(Object.entries(index).map(([address, unit]) => [shortHash(unit.prefix, 4), address]))
    const units: UnitCopy[] = []
    for (const text of body.split('~')) {
        const [head, ...parts] = text.split('.')
        if (!/^[0-9a-z]{4}([0-9a-z]{3})*$/.test(head) || parts.length > LISTS.length) return undefined
        const address = byName.get(head.slice(0, 4))
        // A unit this version of the site does not know is left out, not an error
        if (!address) continue
        const goals = goalsOf(index[address])
        const names = new Map(goals.lessons.map((id) => [shortHash(id, 3), id]))
        const lists = {} as Record<ListName, number[]>
        for (const [position, list] of LISTS.entries()) {
            const ids = readNumbers(parts[position] ?? '')
            if (!ids) return undefined
            const valid = list === 'play' ? goals.games : list === 'lab' ? goals.lab : undefined
            lists[list] = valid ? ids.filter((id) => valid.includes(id)) : ids
        }
        units.push({ address, learned: (head.slice(4).match(/.{3}/g) ?? []).flatMap((name) => names.get(name) ?? []), lists })
    }
    return units
}

/** Finds the code in whatever was pasted: the code alone, the link, or a message with one of them inside */
export function readProgressCode(index: UnitIndex, pasted: string): CodeReading {
    let found = false
    // Some mail programs cut long lines: the second try takes the spaces out
    for (const text of [pasted, pasted.replace(/\s+/g, '')]) {
        const match = text.match(/M1~([0-9a-z]{5})~([0-9a-z._~-]+)/i)
        if (!match) continue
        found = true
        const body = match[2].toLowerCase().replace(/[^0-9a-z]+$/, '')
        const units = shortHash(body, 5) === match[1].toLowerCase() ? readBody(index, body) : undefined
        if (units) return { kind: 'ready', units }
    }
    return { kind: found || pasted.trim() ? 'broken' : 'none' }
}

/** What the code has and this browser does not */
export function newInCode(index: UnitIndex, units: UnitCopy[]): UnitCopy[] {
    const saved = new Map(savedUnits(index).map((unit) => [unit.address, unit]))
    return units.map((unit) => {
        const here = saved.get(unit.address)
        return {
            address: unit.address,
            learned: unit.learned.filter((id) => !here?.learned.includes(id)),
            lists: Object.fromEntries(LISTS.map((list) => [list, unit.lists[list].filter((id) => !here?.lists[list].includes(id))])) as Record<ListName, number[]>
        }
    }).filter((unit) => unit.learned.length > 0 || LISTS.some((list) => unit.lists[list].length > 0))
}

/** Adds the progress of the code to the one already here: nothing is ever taken away. False if the browser does not save */
export function addProgress(index: UnitIndex, units: UnitCopy[]): boolean {
    try {
        for (const unit of newInCode(index, units)) {
            const { prefix } = index[unit.address]
            const add = (list: string, ids: unknown[], fallback?: string) => {
                const before = readList(`${prefix}-${list}`, fallback && `${prefix}-${fallback}`)
                localStorage.setItem(`${prefix}-${list}`, JSON.stringify([...before, ...ids]))
            }
            add('learned', unit.learned)
            // First, and even with nothing new: an old browser has no such list and reads it from «diagnostic»
            add('diagnostic-correct', unit.lists['diagnostic-correct'], 'diagnostic')
            for (const list of LISTS) if (list !== 'diagnostic-correct') add(list, unit.lists[list])
        }
        return true
    } catch {
        return false
    }
}
