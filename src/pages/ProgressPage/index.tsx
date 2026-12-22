import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { copyText } from '../../components/common/ShareLink/copyText'
import { findUnit, nameIn } from '../../data/units'
import { useUnitIndex, type UnitIndex } from '../../features/unit-v2/overview'
import { addProgress, newInCode, progressCode, readProgressCode, savedUnits, type UnitCopy } from '../../features/unit-v2/progressCode'
import { normalizeUnitLanguage, pickText, type LocalizedText, type UnitLanguage } from '../../features/unit-v2/types'
import { linkInLanguage } from '../../i18n/language'
import { qrCode } from '../../utils/qrCode'
import './ProgressPage.css'

const t = {
    title: { eu: 'Eraman aurrerapena beste gailu batera', es: 'Lleva tu progreso a otro dispositivo', en: 'Take your progress to another device', ar: 'انقل تقدّمك إلى جهاز آخر' },
    intro: { eu: 'Zure aurrerapena nabigatzaile honetan bakarrik dago gordeta. Kode batekin beste ordenagailu edo mugikor batera eraman dezakezu, konturik sortu gabe.', es: 'Tu progreso está guardado solo en este navegador. Con un código puedes llevarlo a otro ordenador o móvil, sin crear ninguna cuenta.', en: 'Your progress is saved only in this browser. With a code you can take it to another computer or phone, without creating an account.', ar: 'تقدّمك محفوظ في هذا المتصفح فقط. يمكنك نقله برمز إلى حاسوب أو هاتف آخر دون إنشاء حساب.' },
    from: { eu: '1 · Aurrerapena duen gailuan', es: '1 · En el dispositivo que tiene el progreso', en: '1 · On the device that has the progress', ar: '1 · على الجهاز الذي فيه التقدّم' },
    nothing: { eu: 'Nabigatzaile honetan oraindik ez dago ezer gordeta. Zure aurrerapena beste gailu batean badago, ireki han orri hau.', es: 'En este navegador todavía no hay nada guardado. Si tu progreso está en otro dispositivo, abre allí esta página.', en: 'There is nothing saved in this browser yet. If your progress is on another device, open this page there.', ar: 'لا يوجد شيء محفوظ في هذا المتصفح بعد. إذا كان تقدّمك على جهاز آخر فافتح هذه الصفحة هناك.' },
    camera: { eu: 'Beste gailuak kamera badu, zuzendu irudi honetara eta ireki agertzen den esteka.', es: 'Si el otro dispositivo tiene cámara, apunta a este dibujo y abre el enlace que sale.', en: 'If the other device has a camera, point it at this picture and open the link that appears.', ar: 'إذا كان في الجهاز الآخر كاميرا فوجّهها إلى هذا الرسم وافتح الرابط الذي يظهر.' },
    qr: { eu: 'Zure aurrerapenaren QR kodea', es: 'Código QR con tu progreso', en: 'QR code with your progress', ar: 'رمز QR لتقدّمك' },
    orCopy: { eu: 'Edo kopiatu eta bidali zure buruari:', es: 'O cópialo y envíatelo:', en: 'Or copy it and send it to yourself:', ar: 'أو انسخه وأرسله إلى نفسك:' },
    onlyCopy: { eu: 'Kopiatu eta bidali zure buruari:', es: 'Cópialo y envíatelo:', en: 'Copy it and send it to yourself:', ar: 'انسخه وأرسله إلى نفسك:' },
    copyLink: { eu: 'Kopiatu esteka', es: 'Copiar el enlace', en: 'Copy the link', ar: 'انسخ الرابط' },
    copyCode: { eu: 'Kopiatu kodea bakarrik', es: 'Copiar solo el código', en: 'Copy only the code', ar: 'انسخ الرمز فقط' },
    copied: { eu: 'Kopiatuta', es: 'Copiado', en: 'Copied', ar: 'تم النسخ' },
    notCopied: { eu: 'Ezin izan dut kopiatu. Aukeratu kodea eta kopiatu zuk:', es: 'No he podido copiarlo. Selecciona el código y cópialo tú:', en: 'I could not copy it. Select the code and copy it yourself:', ar: 'تعذّر النسخ. حدّد الرمز وانسخه بنفسك:' },
    carries: { eu: 'Kodeak egindako ikasgaiak, ariketak eta erronkak baino ez ditu eramaten: ez izenik, ez idatzitako erantzunik, ez jokoetako markarik. Ez da gure zerbitzaritik pasatzen.', es: 'El código lleva solo qué lecciones, ejercicios y retos has hecho: ni nombres, ni las respuestas que escribiste, ni los récords de los juegos. No pasa por ningún servidor nuestro.', en: 'The code carries only which lessons, exercises and challenges you have done: no names, no answers you wrote and no game records. It does not go through any server of ours.', ar: 'لا يحمل الرمز سوى الدروس والتمارين والتحديات التي أنجزتها: لا أسماء ولا إجابات كتبتها ولا أرقامك القياسية في الألعاب. ولا يمرّ عبر أي خادم لنا.' },
    to: { eu: '2 · Beste gailuan', es: '2 · En el otro dispositivo', en: '2 · On the other device', ar: '2 · على الجهاز الآخر' },
    paste: { eu: 'Itsatsi hemen esteka edo kodea', es: 'Pega aquí el enlace o el código', en: 'Paste the link or the code here', ar: 'الصق الرابط أو الرمز هنا' },
    look: { eu: 'Ikusi zer dakarren', es: 'Ver qué trae', en: 'See what it brings', ar: 'اعرض محتواه' },
    empty: { eu: 'Itsatsi lehenik kodea.', es: 'Pega primero el código.', en: 'Paste the code first.', ar: 'الصق الرمز أولًا.' },
    broken: { eu: 'Ezin dut kode hori irakurri. Kopiatu osorik, hasieratik bukaeraraino.', es: 'No puedo leer ese código. Cópialo entero, desde el principio hasta el final.', en: 'I cannot read that code. Copy all of it, from beginning to end.', ar: 'لا أستطيع قراءة هذا الرمز. انسخه كاملًا من بدايته إلى نهايته.' },
    same: { eu: 'Gailu honek badu kode horrek dakarren guztia.', es: 'Este dispositivo ya tiene todo lo que trae ese código.', en: 'This device already has everything that code brings.', ar: 'في هذا الجهاز كل ما يحمله هذا الرمز.' },
    brings: { eu: 'Kodeak hau dakar, eta gailu honetan falta da:', es: 'El código trae esto, que en este dispositivo falta:', en: 'The code brings this, which this device does not have:', ar: 'يحمل الرمز ما يلي، وهو غير موجود في هذا الجهاز:' },
    adds: { eu: 'Hemen duzunari gehitzen zaio: ez da ezer ezabatzen.', es: 'Se suma a lo que ya tienes aquí: no se borra nada.', en: 'It is added to what you already have here: nothing is deleted.', ar: 'يُضاف إلى ما لديك هنا ولا يُحذف شيء.' },
    add: { eu: 'Gehitu gailu honi', es: 'Añadir a este dispositivo', en: 'Add to this device', ar: 'أضف إلى هذا الجهاز' },
    added: { eu: 'Eginda! Aurrerapena gailu honetan dago orain.', es: '¡Hecho! El progreso ya está en este dispositivo.', en: 'Done! The progress is now on this device.', ar: 'تم! أصبح التقدّم على هذا الجهاز.' },
    notSaved: { eu: 'Nabigatzaile honek ez du uzten ezer gordetzen (agian leiho pribatu bat da).', es: 'Este navegador no deja guardar nada (quizá es una ventana privada).', en: 'This browser does not allow anything to be saved (maybe it is a private window).', ar: 'لا يسمح هذا المتصفح بحفظ أي شيء (ربما هي نافذة خاصة).' },
    home: { eu: 'Joan hasierara', es: 'Ir al inicio', en: 'Go to the home page', ar: 'اذهب إلى الصفحة الرئيسية' }
} satisfies Record<string, LocalizedText>

/** «3 cosas» of a unit: lessons, exercises, games… counted together */
const thingsIn = (unit: UnitCopy) => unit.learned.length + Object.entries(unit.lists).reduce((total, [list, ids]) => list === 'diagnostic-correct' ? total : total + ids.length, 0)

function thingsLabel(count: number, language: UnitLanguage): string {
    if (count === 1) return pickText(language, { eu: 'jarduera 1', es: '1 actividad', en: '1 activity', ar: 'نشاط واحد' })
    return pickText(language, { eu: `${count} jarduera`, es: `${count} actividades`, en: `${count} activities`, ar: `عدد الأنشطة: ${count}` })
}

function UnitList({ units, language }: { units: UnitCopy[]; language: UnitLanguage }) {
    return (
        <ul className="progress-units">
            {units.map((unit) => {
                const link = findUnit(unit.address)
                const count = thingsIn(unit)
                if (!link) return null
                return (
                    <li key={unit.address}>
                        <span aria-hidden="true">{link.topic.icon}</span>
                        <span><strong>{nameIn(language, link.topic)}</strong> <small>{nameIn(language, link.course)}</small></span>
                        {count > 0 && <em>{thingsLabel(count, language)}</em>}
                    </li>
                )
            })}
        </ul>
    )
}

/** The square, with the white margin the cameras need */
function QrDrawing({ text, label }: { text: string; label: string }) {
    const rows = useMemo(() => qrCode(text), [text])
    if (!rows) return null
    const side = rows.length + 8
    const path = rows.map((row, y) => row.map((dark, x) => dark ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('')
    // At least four points per square: a camera has to tell them apart
    return <svg className="progress-qr" style={{ width: Math.max(264, side * 4) }} viewBox={`0 0 ${side} ${side}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={path} /></svg>
}

function CodeToTake({ index, language }: { index: UnitIndex; language: UnitLanguage }) {
    const l = (text: LocalizedText) => pickText(language, text)
    const units = savedUnits(index)
    const code = progressCode(index, units)
    const [copied, setCopied] = useState<{ what: 'link' | 'code'; done: boolean }>()
    if (!code) return <p>{l(t.nothing)}</p>
    const link = linkInLanguage(`/progreso/${code}`, language, window.location.origin)
    const fits = Boolean(qrCode(link))
    const copy = (what: 'link' | 'code') => void copyText(what === 'link' ? link : code).then((done) => setCopied({ what, done }))
    return (
        <>
            <UnitList units={units} language={language} />
            <div className="progress-take">
                {fits && <QrDrawing text={link} label={l(t.qr)} />}
                <div>
                    {fits && <p>{l(t.camera)}</p>}
                    <p>{l(fits ? t.orCopy : t.onlyCopy)}</p>
                    <div className="progress-buttons">
                        <button type="button" className="progress-button main" onClick={() => copy('link')}>{l(t.copyLink)}</button>
                        <button type="button" className="progress-button" onClick={() => copy('code')}>{l(t.copyCode)}</button>
                    </div>
                    <p role="status" className="progress-copied">{copied && (copied.done ? l(t.copied) : l(t.notCopied))}</p>
                    {copied && !copied.done && <textarea readOnly dir="ltr" rows={4} aria-label={l(t.copyCode)} value={copied.what === 'link' ? link : code} onFocus={(event) => event.currentTarget.select()} />}
                </div>
            </div>
            <p className="progress-note">{l(t.carries)}</p>
        </>
    )
}

type Answer = { kind: 'message'; text: LocalizedText } | { kind: 'offer'; units: UnitCopy[] } | { kind: 'added' }

function answerTo(index: UnitIndex, text: string): Answer {
    const reading = readProgressCode(index, text)
    if (reading.kind === 'none') return { kind: 'message', text: t.empty }
    if (reading.kind === 'broken') return { kind: 'message', text: t.broken }
    const units = newInCode(index, reading.units)
    return units.length > 0 ? { kind: 'offer', units } : { kind: 'message', text: t.same }
}

function CodeToAdd({ index, language, given, onAdded }: { index: UnitIndex; language: UnitLanguage; given?: string; onAdded: () => void }) {
    const l = (text: LocalizedText) => pickText(language, text)
    const [text, setText] = useState(given ?? '')
    const [answer, setAnswer] = useState<Answer | undefined>(() => given ? answerTo(index, given) : undefined)
    const box = useRef<HTMLDivElement>(null)

    // Whoever comes from the link has this part further down: it is what they came for
    useEffect(() => { if (given) box.current?.scrollIntoView({ block: 'center' }) }, [given])
    // Once added, the first part grows above and would push the answer out of sight
    const added = answer?.kind === 'added'
    useEffect(() => { if (added) box.current?.scrollIntoView({ block: 'center' }) }, [added])

    return (
        <>
            <form onSubmit={(event) => { event.preventDefault(); setAnswer(answerTo(index, text)) }}>
                <label htmlFor="progress-code">{l(t.paste)}</label>
                <textarea id="progress-code" dir="ltr" rows={3} spellCheck={false} autoCapitalize="off" autoComplete="off" value={text} onChange={(event) => { setText(event.target.value); setAnswer(undefined) }} />
                <button type="submit" className="progress-button">{l(t.look)}</button>
            </form>
            <div role="status" ref={box} className="progress-answer">
                {answer?.kind === 'message' && <p>{l(answer.text)}</p>}
                {answer?.kind === 'offer' && (
                    <>
                        <p>{l(t.brings)}</p>
                        <UnitList units={answer.units} language={language} />
                        <p>{l(t.adds)}</p>
                        <button type="button" className="progress-button main" onClick={() => {
                            const saved = addProgress(index, answer.units)
                            setAnswer(saved ? { kind: 'added' } : { kind: 'message', text: t.notSaved })
                            if (saved) {
                                setText('')
                                onAdded()
                            }
                        }}>{l(t.add)}</button>
                    </>
                )}
                {answer?.kind === 'added' && <p><strong>{l(t.added)}</strong> <Link to="/">{l(t.home)}</Link></p>}
            </div>
        </>
    )
}

export function ProgressPage() {
    const { i18n } = useTranslation()
    const { code } = useParams()
    const navigate = useNavigate()
    const index = useUnitIndex()
    const language = normalizeUnitLanguage(i18n.language)
    const l = (text: LocalizedText) => pickText(language, text)
    const [additions, setAdditions] = useState(0)
    // The code of the address is read once: it leaves the address as soon as it is added
    const [given] = useState(code)

    return (
        <div className="progress-page">
            <div className="container">
                <h1>{l(t.title)}</h1>
                <p className="progress-intro">{l(t.intro)}</p>
                {index && (
                    <>
                        <section aria-labelledby="progress-from">
                            <h2 id="progress-from">{l(t.from)}</h2>
                            <CodeToTake key={additions} index={index} language={language} />
                        </section>
                        <section aria-labelledby="progress-to">
                            <h2 id="progress-to">{l(t.to)}</h2>
                            <CodeToAdd index={index} language={language} given={given} onAdded={() => {
                                setAdditions((times) => times + 1)
                                if (code) void navigate('/progreso', { replace: true })
                            }} />
                        </section>
                    </>
                )}
            </div>
        </div>
    )
}
