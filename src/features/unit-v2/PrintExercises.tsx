import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { MathText } from '../../components/MathText'
import { pickText, type ExerciseItem, type LocalizedText, type UnitDefinition, type UnitLanguage } from './types'
import './PrintExercises.css'

/** The exercises on screen, on paper: with room to work and, if asked, the solutions on a sheet of their own */
export function PrintExercises({ unit, title, items, language }: { unit: UnitDefinition; title: LocalizedText; items: ExerciseItem[]; language: UnitLanguage }) {
    const l = (text: LocalizedText) => pickText(language, text)
    const [withSolutions, setWithSolutions] = useState(false)
    // Each press prints once. The sheet stays afterwards: some phones say they have finished before drawing it
    const [presses, setPresses] = useState(0)

    useEffect(() => {
        if (presses === 0) return
        let current = true
        // The solutions may bring letters of the formulas that the page had not needed yet
        const frame = requestAnimationFrame(() => void document.fonts.ready.then(() => { if (current) window.print() }))
        return () => {
            current = false
            cancelAnimationFrame(frame)
        }
    }, [presses])

    if (items.length === 0) return null
    return (
        <div className="print-exercises">
            <button type="button" className="fraction-v2-secondary" onClick={() => setPresses((times) => times + 1)}>
                {l({ eu: 'Inprimatu ariketa hauek', es: 'Imprimir estos ejercicios', en: 'Print these exercises', ar: 'اطبع هذه التمارين' })}
            </button>
            <label>
                <input type="checkbox" checked={withSolutions} onChange={(event) => setWithSolutions(event.target.checked)} />
                {l({ eu: 'Ebazpenekin, aparteko orri batean', es: 'Con las soluciones, en una hoja aparte', en: 'With the solutions, on a separate sheet', ar: 'مع الحلول في ورقة منفصلة' })}
            </label>
            {presses > 0 && createPortal(
                <div className="fraction-v2 print-sheet" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} aria-hidden="true">
                    <header>
                        <div>
                            <small>{l(unit.courseTitle)} · {l(unit.title)}</small>
                            <h1>{l(title)}</h1>
                        </div>
                        <p>
                            <span>{l({ eu: 'Izena', es: 'Nombre', en: 'Name', ar: 'الاسم' })}</span>
                            <span>{l({ eu: 'Data', es: 'Fecha', en: 'Date', ar: 'التاريخ' })}</span>
                        </p>
                    </header>
                    <ol>
                        {items.map((item) => (
                            <li key={item.id} data-difficulty={item.difficulty}>
                                <b>{item.id}</b>
                                <div>
                                    <MathText text={l(item.question)} />
                                    {item.figure && <div className="fraction-v2-task-figure">{item.figure(language)}</div>}
                                </div>
                            </li>
                        ))}
                    </ol>
                    {withSolutions && (
                        <section>
                            <h1>{l({ eu: 'Ebazpenak', es: 'Soluciones', en: 'Solutions', ar: 'الحلول' })} · {l(title)}</h1>
                            <ol>
                                {items.map((item) => (
                                    <li key={item.id}>
                                        <b>{item.id}</b>
                                        <div>
                                            <MathText text={l(item.solution)} />
                                            {item.solutionFigure && <div className="fraction-v2-task-figure">{item.solutionFigure(language)}</div>}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}
                    <footer>matella.net</footer>
                </div>,
                document.body
            )}
        </div>
    )
}
