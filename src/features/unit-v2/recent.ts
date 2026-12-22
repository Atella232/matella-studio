import { parseUnitPath, unitBasePath } from './routing.ts'
import { unitV2Paths } from './paths.ts'
import { readList } from './storage.ts'

/** The last place visited in each of the last units, newest first; it stays in this browser */
const RECENT_KEY = 'matella-recent'
const RECENT_LIMIT = 4

export interface RecentPlace {
    unit: string
    place: string
}

const save = (places: RecentPlace[]) => {
    try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(places.map(({ place }) => place)))
    } catch {
        // Storage can be unavailable (private mode): the home page then has nothing to resume
    }
}

/** Only addresses of units that exist: anything else in the browser's storage is ignored */
export function readRecent(): RecentPlace[] {
    const places: RecentPlace[] = []
    for (const place of readList(RECENT_KEY)) {
        if (typeof place !== 'string') continue
        const unit = unitBasePath(place)
        if (unitV2Paths.includes(unit) && !places.some((item) => item.unit === unit)) places.push({ unit, place })
    }
    return places.slice(0, RECENT_LIMIT)
}

/** Remembers a place inside a unit. The front page of the unit is no place: it would hide the last lesson */
export function rememberPlace(pathname: string) {
    if (parseUnitPath(pathname).section === 'route') return
    const unit = unitBasePath(pathname)
    if (!unitV2Paths.includes(unit)) return
    save([{ unit, place: pathname }, ...readRecent().filter((item) => item.unit !== unit)].slice(0, RECENT_LIMIT))
}

export function forgetUnit(unit: string) {
    save(readRecent().filter((item) => item.unit !== unit))
}

