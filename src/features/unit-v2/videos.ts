import type { UnitLanguage } from './types.ts'

/** An explanatory video of @MatellaStudio on YouTube; there is one per stage of the unit */
export interface StageVideo {
    /** The id in the YouTube address */
    id: string
    title: string
    /** Its length, as m:ss */
    length: string
    /** The cover, in public/bideoak (288 × 512, webp) */
    cover: string
}

/**
 * Unit → stage → language. A video shows only in the language it speaks. To add one: upload it to YouTube, put
 * its cover in public/bideoak and write its line here (docs/claude-notes/mejoras-web.md, block 3).
 */
export const stageVideos: Record<string, Record<string, Partial<Record<UnitLanguage, StageVideo>>>> = {
    '/matematika/dbh2/numeros-enteros': {
        integers: { eu: { id: 'cqmiE9EnMVA', title: 'Zertarako dira zenbaki negatiboak?', length: '1:25', cover: '2dbh-zenbaki-osoak-1-eu' } },
        absolute: { eu: { id: 'MbLt9W6rwvA', title: 'Zer da balio absolutua?', length: '1:25', cover: '2dbh-zenbaki-osoak-2-eu' } },
        ordering: { eu: { id: 'Ci0wZhiCj04', title: '−2 ala −4: zein da handiagoa?', length: '1:33', cover: '2dbh-zenbaki-osoak-3-eu' } },
        addsub: { eu: { id: 'Cz_L0tKq0EI', title: 'Zenbat da (−5) − (−9)?', length: '1:55', cover: '2dbh-zenbaki-osoak-4-eu' } },
        muldiv: { eu: { id: 'vgiPZWKuyY0', title: '(−) · (−) = +. Zergatik?', length: '2:05', cover: '2dbh-zenbaki-osoak-5-eu' } }
    },
    '/matematika/dbh2/divisibilidad': {
        multiples: { eu: { id: 'fBDAwLtLyEA', title: 'Zer da multiploa?', length: '1:47', cover: '2dbh-zatigarritasuna-1-eu' } },
        criteria: { eu: { id: 'cPWoAS9vkcM', title: 'Zatigarritasun irizpideak', length: '1:52', cover: '2dbh-zatigarritasuna-2-eu' } },
        primes: { eu: { id: 'qEAZZrEmQTE', title: 'Zer da zenbaki lehena?', length: '1:59', cover: '2dbh-zatigarritasuna-3-eu' } },
        'gcd-lcm': { eu: { id: 'oykhaa3RQ9A', title: 'ZKH ala MKT?', length: '1:31', cover: '2dbh-zatigarritasuna-4-eu' } },
        problems: { eu: { id: 'HVOpzkKu_Mg', title: 'Noiz elkartuko dira berriro?', length: '1:46', cover: '2dbh-zatigarritasuna-5-eu' } }
    },
    '/matematika/dbh2/zatikiak': {
        meaning: { eu: { id: 'Kvw99FMNJl4', title: 'Zer adierazten du zatiki batek?', length: '2:05', cover: '2dbh-zatikiak-1-eu' } },
        equivalence: { eu: { id: '6M6XgUmX1Gc', title: 'Zatiki baliokideak', length: '1:52', cover: '2dbh-zatikiak-2-eu' } },
        ordering: { eu: { id: 'Zsq9aIwbFxY', title: 'Zein zatiki da handiagoa?', length: '1:35', cover: '2dbh-zatikiak-3-eu' } },
        operations: { eu: { id: 'SPorK55rryU', title: 'Nola batzen dira zatikiak?', length: '2:05', cover: '2dbh-zatikiak-4-eu' } },
        proportionality: { eu: { id: '6pGQLBVeJdg', title: 'Ehunekoak eta proportzionaltasuna', length: '2:01', cover: '2dbh-zatikiak-5-eu' } }
    }
}

export function stageVideo(address: string, stage: string, language: UnitLanguage): StageVideo | undefined {
    return stageVideos[address]?.[stage]?.[language]
}
