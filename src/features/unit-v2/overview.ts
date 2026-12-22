import { useEffect, useState } from 'react'
import { readUnitDone, unitProgress, type UnitGoals, type UnitProgress } from './progress.ts'
import { isSummaryDetail, parseUnitPath, unitPathFor } from './routing.ts'
import type { RecentPlace } from './recent.ts'

/** A line of src/data/unitIndex.json, made by scripts/unit-index.mjs */
interface IndexedUnit {
    prefix: string
    other: number
    games: string
    lab: string
    lessons: string
}

export type UnitIndex = Record<string, IndexedUnit>

/** '1-3,7' → 1, 2, 3, 7 */
export function idsIn(ranges: string): number[] {
    if (!ranges) return []
    return ranges.split(',').flatMap((range) => {
        const [from, to = from] = range.split('-').map(Number)
        return Array.from({ length: to - from + 1 }, (_, step) => from + step)
    })
}

export function goalsOf(unit: IndexedUnit): UnitGoals {
    return { lessons: unit.lessons.split(' '), games: idsIn(unit.games), lab: idsIn(unit.lab), other: unit.other }
}

export interface UnitOverview {
    lessons: string[]
    learned: unknown[]
    progress: UnitProgress
}

/** Lessons and progress of a unit, without loading the unit */
export function overviewOf(index: UnitIndex, address: string): UnitOverview | undefined {
    const unit = index[address]
    if (!unit) return undefined
    const goals = goalsOf(unit)
    const done = readUnitDone(unit.prefix)
    return { lessons: goals.lessons, learned: done.learned, progress: unitProgress(goals, done) }
}

/** What the home page offers to go on with: the last units visited and, if there is room, others already started */
export function placesToResume(index: UnitIndex, recent: RecentPlace[], limit: number): RecentPlace[] {
    const unfinished = (address: string) => (overviewOf(index, address)?.progress.percent ?? 100) < 100
    const places = recent.filter(({ unit }) => unfinished(unit)).slice(0, limit)
    if (places.length >= limit) return places
    // Whoever studied before the last place was remembered has progress and no place: the first lesson still to do
    const started = Object.keys(index)
        .filter((address) => !places.some(({ unit }) => unit === address))
        .map((address) => ({ address, overview: overviewOf(index, address)! }))
        .filter(({ overview }) => overview.progress.done > 0 && overview.progress.percent < 100)
        .sort((a, b) => b.overview.progress.done - a.overview.progress.done)
        .map(({ address, overview }) => {
            const lesson = overview.lessons.find((id) => !overview.learned.includes(id))
            return { unit: address, place: lesson ? unitPathFor(address, 'learn', lesson) : address }
        })
    return [...places, ...started].slice(0, limit)
}

export type PlaceName = { kind: 'lesson'; number: number } | { kind: 'summary' } | { kind: 'section'; section: ReturnType<typeof parseUnitPath>['section'] }

/** What a place is, to say it on the card */
export function describePlace(index: UnitIndex, { unit, place }: RecentPlace): PlaceName {
    const { section, detail } = parseUnitPath(place)
    if (section !== 'learn') return { kind: 'section', section }
    if (isSummaryDetail(detail)) return { kind: 'summary' }
    // «teoria» on its own opens the first lesson
    return { kind: 'lesson', number: Math.max(0, index[unit].lessons.split(' ').indexOf(detail ?? '')) + 1 }
}

let loading: Promise<UnitIndex> | undefined
let loaded: UnitIndex | undefined

function loadUnitIndex(): Promise<UnitIndex> {
    loading ??= import('../../data/unitIndex.json').then((module) => {
        loaded = module.default as UnitIndex
        return loaded
    }, (error: unknown) => {
        loading = undefined
        throw error
    })
    return loading
}

/** The index of the units, undefined until it arrives; it is asked for only once */
export function useUnitIndex(): UnitIndex | undefined {
    const [index, setIndex] = useState(loaded)
    useEffect(() => {
        if (index) return
        let current = true
        loadUnitIndex().then((value) => { if (current) setIndex(value) }, () => { /* Without it the cards just do not show the progress */ })
        return () => { current = false }
    }, [index])
    return index
}
