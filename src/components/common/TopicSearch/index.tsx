import { useDeferredValue, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLessonTexts } from '../../../data/lessons'
import type { SiteLanguage } from '../../../data/units'
import { useUnitIndex } from '../../../features/unit-v2/overview'
import { unitPathFor } from '../../../features/unit-v2/routing'
import { searchAll } from './search'
import './TopicSearch.css'

const TOPICS_SHOWN = 8
const LESSONS_SHOWN = 8
const languages: SiteLanguage[] = ['eu', 'es', 'en', 'ar']

/** Finds a topic or a lesson of any course; the results are plain links under the box */
export function TopicSearch() {
    const { t, i18n } = useTranslation()
    const id = useId()
    const input = useRef<HTMLInputElement>(null)
    const results = useRef<HTMLDivElement>(null)
    const [query, setQuery] = useState('')
    const [opened, setOpened] = useState(false)
    // The word of the textbook can be in another language: they are fetched only when the own one finds nothing
    const [everyLanguage, setEveryLanguage] = useState(false)
    const language = languages.find((item) => i18n.language.startsWith(item)) ?? 'eu'
    const texts = useLessonTexts(!opened ? [] : everyLanguage ? languages : [language])
    const index = useUnitIndex()

    const asked = useDeferredValue(query.trim())
    const searching = asked.length >= 2
    const shown = index ? texts[language] : undefined
    const found = useMemo(() => {
        if (!searching) return undefined
        const own = searchAll(asked, language, shown)
        if (own.topics.length + own.lessons.length > 0 || !shown) return own
        return searchAll(asked, language, shown, Object.values(texts))
    }, [asked, searching, language, shown, texts])
    const total = found ? found.topics.length + found.lessons.length : 0
    if (found && total === 0 && shown && !everyLanguage) setEveryLanguage(true)
    const waiting = opened && (!shown || (everyLanguage && languages.some((item) => !texts[item])))

    const clear = () => {
        setQuery('')
        input.current?.focus()
    }

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        // Enter goes to the first result, and on a phone it also puts the keyboard away
        const first = results.current?.querySelector('a')
        if (first) first.focus()
        else input.current?.blur()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && query) clear()
    }

    return (
        <section className="topic-search" onKeyDown={handleKeyDown}>
            <form role="search" onSubmit={handleSubmit}>
                <label htmlFor={id}>{t('finder.label')}</label>
                <div className="topic-search-box">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <circle cx="10.5" cy="10.5" r="6.5" />
                        <path d="m15.5 15.5 5 5" />
                    </svg>
                    <input
                        ref={input}
                        id={id}
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        maxLength={80}
                        placeholder={t('finder.placeholder')}
                        value={query}
                        onFocus={() => setOpened(true)}
                        onChange={(event) => { setOpened(true); setQuery(event.target.value) }}
                    />
                    {query && (
                        <button type="button" onClick={clear} aria-label={t('finder.clear')}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
                        </button>
                    )}
                </div>
            </form>
            <p className="topic-search-status" role="status">
                {found && (total > 0 ? t('finder.count', { count: total }) : !waiting && t('finder.none', { query: asked }))}
            </p>
            {found && total > 0 && (
                <div className="topic-search-results" ref={results}>
                    {found.topics.length > 0 && (
                        <>
                            <h2>{t('finder.topics')}</h2>
                            <ul>
                                {found.topics.slice(0, TOPICS_SHOWN).map((topic) => (
                                    <li key={topic.address}>
                                        <Link to={topic.address} className="topic-search-result">
                                            <span className="topic-search-icon" style={{ '--card-color': topic.color } as React.CSSProperties} aria-hidden="true">{topic.icon}</span>
                                            <span><strong>{topic.title}</strong><small>{topic.course}</small></span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                    {index && found.lessons.length > 0 && (
                        <>
                            <h2>{t('finder.lessons')}</h2>
                            <ul>
                                {found.lessons.slice(0, LESSONS_SHOWN).map((lesson) => (
                                    <li key={`${lesson.address}-${lesson.lesson}`}>
                                        <Link to={unitPathFor(lesson.address, 'learn', index[lesson.address]?.lessons.split(' ')[lesson.lesson])} className="topic-search-result">
                                            <span className="topic-search-icon" style={{ '--card-color': lesson.color } as React.CSSProperties} aria-hidden="true">{lesson.lesson + 1}</span>
                                            <span><strong>{lesson.title}</strong><small>{lesson.topic} · {lesson.course}</small></span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                    {(found.topics.length > TOPICS_SHOWN || found.lessons.length > LESSONS_SHOWN) && <p className="topic-search-more">{t('finder.more')}</p>}
                </div>
            )}
        </section>
    )
}
