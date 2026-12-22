import { useEffect, useSyncExternalStore } from 'react'
import type { SiteLanguage } from './units.ts'

/** Per unit address, its lessons in order: title and, apart, the words of its vocabulary and definitions */
export type LessonTexts = Record<string, Array<[title: string, words: string]>>

/** Made by scripts/unit-index.mjs; about 30 KB each, so they only travel when they are needed */
const files: Record<SiteLanguage, () => Promise<{ default: unknown }>> = {
    eu: () => import('./lessons/eu.json'),
    es: () => import('./lessons/es.json'),
    en: () => import('./lessons/en.json'),
    ar: () => import('./lessons/ar.json')
}

type Loaded = Partial<Record<SiteLanguage, LessonTexts>>

let loaded: Loaded = {}
const requested = new Set<SiteLanguage>()
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
}

function request(language: SiteLanguage) {
    if (requested.has(language)) return
    requested.add(language)
    files[language]().then((module) => {
        loaded = { ...loaded, [language]: module.default as LessonTexts }
        listeners.forEach((listener) => listener())
    }, () => {
        // Without them the topics can still be searched; the next visit tries again
        requested.delete(language)
    })
}

/** The lesson texts that have already arrived; it asks for the languages given */
export function useLessonTexts(languages: SiteLanguage[]): Loaded {
    const asked = languages.join(' ')
    useEffect(() => {
        if (asked) (asked.split(' ') as SiteLanguage[]).forEach(request)
    }, [asked])
    return useSyncExternalStore(subscribe, () => loaded)
}
