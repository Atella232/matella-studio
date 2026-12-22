import { useTranslation } from 'react-i18next'
import './AccessibilityPage.css'

export function AccessibilityPage() {
    const { t } = useTranslation()
    const list = (key: string) => t(`accessibility.${key}`, { returnObjects: true }) as string[]

    return (
        <div className="accessibility-page">
            <div className="container">
                <header className="page-header">
                    <h1>{t('accessibility.title')}</h1>
                    <p className="page-description">{t('accessibility.description')}</p>
                </header>

                <section className="dua-section glass">
                    <h2>{t('accessibility.dua.title')}</h2>
                    <p>{t('accessibility.dua.description')}</p>

                    <div className="dua-principles">
                        <article className="principle-card">
                            <div className="principle-icon" aria-hidden="true">👁️</div>
                            <h3>{t('accessibility.dua.perception.title')}</h3>
                            <ul>
                                {list('dua.perception.items').map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </article>

                        <article className="principle-card">
                            <div className="principle-icon" aria-hidden="true">✍️</div>
                            <h3>{t('accessibility.dua.action.title')}</h3>
                            <ul>
                                {list('dua.action.items').map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </article>

                        <article className="principle-card">
                            <div className="principle-icon" aria-hidden="true">🎯</div>
                            <h3>{t('accessibility.dua.engagement.title')}</h3>
                            <ul>
                                {list('dua.engagement.items').map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </article>
                    </div>
                </section>

                <section className="wcag-section glass">
                    <h2>{t('accessibility.wcag.title')}</h2>
                    <p>{t('accessibility.wcag.description')}</p>

                    <ul className="feature-list">
                        {list('wcag.items').map((item) => <li key={item}>{item}</li>)}
                    </ul>
                </section>

                <section className="multilingual-section glass">
                    <h2>{t('accessibility.multilingual.title')}</h2>
                    <ul className="feature-list">
                        {list('multilingual.items').map((item) => <li key={item}>{item}</li>)}
                    </ul>
                </section>

                <section className="keyboard-section glass">
                    <h2>{t('accessibility.keyboard.title')}</h2>
                    <table className="keyboard-table">
                        <thead>
                            <tr>
                                <th scope="col">{t('accessibility.keyboard.shortcut')}</th>
                                <th scope="col">{t('accessibility.keyboard.function')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><kbd>Tab</kbd></td>
                                <td>{t('accessibility.keyboard.tab')}</td>
                            </tr>
                            <tr>
                                <td><kbd>Shift</kbd> + <kbd>Tab</kbd></td>
                                <td>{t('accessibility.keyboard.shiftTab')}</td>
                            </tr>
                            <tr>
                                <td><kbd>Enter</kbd> / <kbd>{t('accessibility.keyboard.spaceKey')}</kbd></td>
                                <td>{t('accessibility.keyboard.enter')}</td>
                            </tr>
                            <tr>
                                <td><kbd>Esc</kbd></td>
                                <td>{t('accessibility.keyboard.escape')}</td>
                            </tr>
                            <tr>
                                <td><kbd>←</kbd> <kbd>→</kbd></td>
                                <td>{t('accessibility.keyboard.arrows')}</td>
                            </tr>
                        </tbody>
                    </table>
                </section>

                <section className="contact-section glass">
                    <h2>{t('accessibility.help.title')}</h2>
                    <p>{t('accessibility.help.description')}</p>
                </section>
            </div>
        </div>
    )
}
