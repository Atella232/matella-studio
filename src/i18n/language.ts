export const siteLanguages = ['eu', 'es', 'en', 'ar'] as const

export type LinkLanguage = typeof siteLanguages[number]

const isSiteLanguage = (value: string | null): value is LinkLanguage => siteLanguages.includes(value as LinkLanguage)

/** The language a shared link asks for: https://matella.net/?lang=es#/matematika/dbh2/zatikiak */
export function languageInAddress(search: string): LinkLanguage | undefined {
    const asked = new URLSearchParams(search).get('lang')?.toLowerCase() ?? null
    return isSiteLanguage(asked) ? asked : undefined
}

/** The same address without the language, so a reload does not undo a later change of language */
export function withoutLanguage(address: { pathname: string; search: string; hash: string }): string {
    const params = new URLSearchParams(address.search)
    params.delete('lang')
    const rest = params.toString()
    return `${address.pathname}${rest ? `?${rest}` : ''}${address.hash}`
}

/** The link to give away: whoever opens it sees that page in that language */
export function linkInLanguage(place: string, language: LinkLanguage, origin = 'https://matella.net'): string {
    return `${origin}/?lang=${language}#${place}`
}
