import { readList } from './storage.ts'

/** What can be completed in a unit. Lessons, games and lab count by id; the rest only by number */
export interface UnitGoals {
    lessons: string[]
    games: number[]
    lab: number[]
    /** Diagnostic, guided practice, exercise bank and challenges */
    other: number
}

/** The lists of completed ids, one per part of the unit */
export interface UnitDone {
    diagnostic: unknown[]
    learned: unknown[]
    practice: unknown[]
    bank: unknown[]
    challenges: unknown[]
    play: unknown[]
    lab: unknown[]
}

export interface UnitProgress {
    done: number
    total: number
    /** Whole number; 0 only when nothing is done and 100 only when everything is */
    percent: number
}

/** The progress of a unit: the ring of the unit and the cards outside it say the same because both ask here */
export function unitProgress(goals: UnitGoals, stored: UnitDone): UnitProgress {
    const among = (ids: unknown[], valid: unknown[]) => ids.filter((id) => valid.includes(id)).length
    const total = goals.lessons.length + goals.games.length + goals.lab.length + goals.other
    const done = stored.diagnostic.length + stored.practice.length + stored.bank.length + stored.challenges.length
        + among(stored.learned, goals.lessons) + among(stored.play, goals.games) + among(stored.lab, goals.lab)
    if (done === 0 || total === 0) return { done: 0, total, percent: 0 }
    if (done >= total) return { done: total, total, percent: 100 }
    return { done, total, percent: Math.min(99, Math.max(1, Math.round((done / total) * 100))) }
}

/** What a unit has saved in this browser, read from outside it */
export function readUnitDone(prefix: string): UnitDone {
    const read = (suffix: string) => readList(`${prefix}-${suffix}`)
    return {
        diagnostic: read('diagnostic'),
        learned: read('learned'),
        practice: read('practice'),
        bank: read('exercise-bank'),
        challenges: read('challenges'),
        play: read('play'),
        lab: read('lab')
    }
}
