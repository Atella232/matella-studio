import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * A new page starts at the top, and Back returns to where the reader was. `page` names what counts as one page:
 * the units move inside themselves on their own, so all of a unit is one.
 */
export function usePageScroll(page: string) {
    const location = useLocation()
    // Every address that did not come from a link of the router has the same key, «default»
    const key = location.key === 'default' ? location.pathname : location.key
    const isBack = useNavigationType() === 'POP'
    const last = useRef({ page, key, top: 0 })
    const positions = useRef(new Map<string, number>())

    // Kept as the reader scrolls and at each click: when the page changes, the browser has already cut the
    // scroll to the new height
    useEffect(() => {
        const keepTop = () => { last.current.top = window.scrollY }
        window.addEventListener('scroll', keepTop, { passive: true })
        window.addEventListener('click', keepTop, true)
        return () => {
            window.removeEventListener('scroll', keepTop)
            window.removeEventListener('click', keepTop, true)
        }
    }, [])

    useLayoutEffect(() => {
        const previous = last.current
        if (previous.page === page) {
            previous.key = key
            return
        }
        positions.current.set(previous.key, previous.top)
        // After a reload there is nothing kept for the earlier pages: the browser still knows, so it is left alone
        const top = isBack ? positions.current.get(key) : 0
        if (top !== undefined) window.scrollTo({ top, behavior: 'instant' })
        last.current = { page, key, top: window.scrollY }
    }, [page, key, isBack])
}
