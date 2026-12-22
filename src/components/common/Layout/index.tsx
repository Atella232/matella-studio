import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Navigation } from '../Navigation'
import { ShareLink } from '../ShareLink'
import { isUnitV2Path } from '../../../features/unit-v2/paths'
import { unitBasePath } from '../../../features/unit-v2/routing'
import { pageTitle } from './pageTitle'
import { usePageScroll } from './usePageScroll'
import './Layout.css'
import './SkipLink.css'

export function Layout() {
    const { t, i18n } = useTranslation()
    const location = useLocation()
    const isRTL = i18n.language === 'ar'
    const isPrototypeRoute = isUnitV2Path(location.pathname)
    const isImmersiveRoute = location.pathname.startsWith('/natura/dbh1/biosfera') || isPrototypeRoute
    // Natura keeps its original look; everything else uses "Cuaderno a color" (src/index.css)
    const isClassicTheme = location.pathname.startsWith('/natura')

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = isClassicTheme ? 'classic' : 'cuaderno'
    }, [isClassicTheme])

    useEffect(() => {
        const language = i18n.resolvedLanguage ?? i18n.language
        document.documentElement.lang = language
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    }, [i18n.language, i18n.resolvedLanguage])

    // The units write their own title
    useEffect(() => {
        if (!isPrototypeRoute) document.title = pageTitle(location.pathname, i18n.language, t)
    }, [isPrototypeRoute, location.pathname, i18n.language, t])

    // The progress page takes the code out of its address when it has used it: it is still the same page
    const isProgressPage = location.pathname.startsWith('/progreso')
    usePageScroll(isPrototypeRoute ? unitBasePath(location.pathname) : isImmersiveRoute ? 'natura' : isProgressPage ? '/progreso' : location.pathname)

    const content = (
        <Suspense fallback={<span className="sr-only" role="status" aria-live="polite">…</span>}>
            <Outlet />
        </Suspense>
    )
    const contentClass = `layout-main ${isImmersiveRoute ? 'immersive' : ''}`

    return (
        <div className="layout" dir={isRTL ? 'rtl' : 'ltr'}>
            {/* A button and not a link: the router reads the # of the address */}
            <button type="button" className="skip-link" onClick={() => document.getElementById('main-content')?.focus()}>
                {t('common.skipToContent')}
            </button>
            {!isPrototypeRoute && (
                <header className="layout-header glass">
                    <div className="container header-content">
                        <Link className="logo" to="/" aria-label="Matella">
                            {isClassicTheme ? (
                                <span className="logo-icon">Σ</span>
                            ) : (
                                <span className="logo-mark" aria-hidden="true"><span /><span /><span /><span /></span>
                            )}
                            <span className="logo-text">Matella</span>
                        </Link>
                        <Navigation />
                    </div>
                </header>
            )}

            {/* The units bring their own main, and a page has only one */}
            {isPrototypeRoute
                ? <div className={contentClass}>{content}</div>
                : <main className={contentClass} id="main-content" tabIndex={-1}>{content}</main>}

            {!isImmersiveRoute && (
                <footer className="layout-footer">
                    <div className="container">
                        <p>{t('footer.copyright')}</p>
                        <nav className="footer-nav" aria-label="Matella">
                            {!isClassicTheme && <Link to="/progreso">{t('footer.progress')}</Link>}
                            <Link to="/accesibilidad">{t('footer.accessibility')}</Link>
                            <Link to="/privacidad">{t('footer.privacy')}</Link>
                            <Link to="/creditos">{t('footer.credits')}</Link>
                        </nav>
                        {/* The address of this page would carry the code of whoever is reading it */}
                        {!isClassicTheme && !isProgressPage && <ShareLink language={i18n.language} />}
                    </div>
                </footer>
            )}
        </div>
    )
}
