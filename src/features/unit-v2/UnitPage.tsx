import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MathText } from '../../components/MathText'
import { ShareLink } from '../../components/common/ShareLink'
import { DiagnosticQuiz } from './Diagnostic'
import { Icon } from './icons'
import { FitMath, LessonCases, LessonFigure, LessonMistakeBox, LessonSteps } from './LessonExtras'
import { LessonCheckCard } from './LessonCheck'
import { LessonNeeds } from './LessonNeeds'
import { LessonVideo } from './LessonVideo'
import { LessonDefinitions, LessonExample } from './LessonTexts'
import { LessonVocabulary, LessonWhyBox } from './LessonWords'
import { UnitSummary } from './UnitSummary'
import { stageVideo } from './videos'
import { PracticeArea, PracticeDeck } from './Practice'
import { isSummaryDetail, parseUnitPath, summarySlugs, summaryTitle, unitBasePath, unitPathFor, type PracticeMode } from './routing'
import { unitProgress } from './progress'
import { forgetUnit, rememberPlace } from './recent'
import { useStoredIds, useStoredTopics } from './storage'
import {
    availableSections,
    exerciseBankSize,
    normalizeUnitLanguage,
    pickMaybeText,
    pickText,
    totalGoals,
    unitSections,
    type LocalizedText,
    type UnitDefinition,
    type UnitSection
} from './types'
import './UnitPage.css'

export function UnitPage({ unit }: { unit: UnitDefinition }) {
    const { t, i18n } = useTranslation()
    const location = useLocation()
    const language = normalizeUnitLanguage(i18n.language)
    const isRtl = language === 'ar'
    const l = (text: LocalizedText) => pickText(language, text)
    const sections = availableSections(unit)
    const goTo = useNavigate()
    const basePath = unitBasePath(location.pathname)
    const place = parseUnitPath(location.pathname)
    const section: UnitSection = sections.includes(place.section) ? place.section : 'route'
    const topicInPath = unit.topics.find((topic) => topic.id === place.detail)?.id
    // The lesson last opened, so the Learn tab and the practice keep their context
    const [lastTopicId, setLastTopicId] = useState(unit.topics[0].id)
    const topicId = section === 'learn' && topicInPath ? topicInPath : lastTopicId
    const practiceTopic = section === 'practice' ? unit.topics.find((topic) => topic.id === place.detail) : undefined
    const labTool = section === 'lab' ? place.detail ?? null : null
    const [moreOpen, setMoreOpen] = useState(false)
    const key = (suffix: string) => `${unit.storagePrefix}-${suffix}`
    const learned = useStoredTopics(key('learned'), unit.topics.map((topic) => topic.id))
    const diagnosticProgress = useStoredIds(key('diagnostic'))
    const diagnosticCorrect = useStoredIds(key('diagnostic-correct'), key('diagnostic'))
    const practiceProgress = useStoredIds(key('practice'))
    const bankProgress = useStoredIds(key('exercise-bank'))
    const challengeProgress = useStoredIds(key('challenges'))
    const playProgress = useStoredIds(key('play'))
    const labProgress = useStoredIds(key('lab'))

    useEffect(() => {
        document.documentElement.lang = language
        document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
    }, [isRtl, language])

    useEffect(() => {
        const previousTitle = document.title
        document.title = `${pickText(language, unit.documentTitle)} | Matella`
        return () => { document.title = previousTitle }
    }, [language, unit.documentTitle])

    // The home page offers to go on from here
    useEffect(() => rememberPlace(location.pathname), [location.pathname])

    const scrollToTop = () => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    }

    /** Every move inside the unit changes the address, so reload, Back and shared links keep the place */
    const navigate = (next: UnitSection, detail?: string, practiceMode?: PracticeMode) => {
        const nextDetail = detail ?? (next === 'learn' ? topicId : undefined)
        // Only a lesson is remembered: back in Learn, the summary gives way to the last lesson
        if (next === 'learn' && nextDetail && unit.topics.some((topic) => topic.id === nextDetail)) setLastTopicId(nextDetail)
        goTo(unitPathFor(basePath, next, nextDetail, practiceMode))
        scrollToTop()
    }

    const stageOf = (id: string) => unit.stages.find((stage) => stage.id === id) ?? unit.stages[0]

    const resetAllProgress = () => {
        const confirmed = window.confirm(l({ eu: 'Unitate honetako aurrerapen guztia ezabatu nahi duzu?', es: '¿Quieres borrar todo el progreso de esta unidad?', en: 'Do you want to delete all the progress in this unit?', ar: 'هل تريد حذف كل التقدم في هذه الوحدة؟' }))
        if (!confirmed) return
        diagnosticProgress.reset()
        diagnosticCorrect.reset()
        learned.reset()
        practiceProgress.reset()
        bankProgress.reset()
        challengeProgress.reset()
        playProgress.reset()
        labProgress.reset()
        forgetUnit(basePath)
        if (unit.games?.recordsKey) {
            try {
                localStorage.removeItem(unit.games.recordsKey)
            } catch {
                // Storage unavailable: nothing to clear
            }
        }
    }

    const gameIds = unit.games?.progressIds ?? []
    const labIds = unit.lab?.progressIds ?? []
    const { done: completedGoals, percent: progress } = unitProgress({
        lessons: unit.topics.map((topic) => topic.id),
        games: gameIds,
        lab: labIds,
        other: totalGoals(unit) - unit.topics.length - gameIds.length - labIds.length
    }, {
        diagnostic: diagnosticProgress.ids,
        learned: learned.ids,
        practice: practiceProgress.ids,
        bank: bankProgress.ids,
        challenges: challengeProgress.ids,
        play: playProgress.ids,
        lab: labProgress.ids
    })
    const recommendedTopic = unit.topics.find((topic) => !learned.ids.includes(topic.id)) ?? unit.topics[unit.topics.length - 1]

    const unitTitle = l(unit.title)
    const courseTitle = l(unit.courseTitle)
    const mobilePrimarySections = (['route', 'learn', 'lab', 'practice'] as UnitSection[]).filter((id) => sections.includes(id))
    const navSections = unitSections.filter((item) => sections.includes(item.id))
    const mobileMoreSections = navSections.filter((item) => !mobilePrimarySections.includes(item.id))
    const moreIsActive = mobileMoreSections.some((item) => item.id === section)

    return (
        <div className="fraction-v2" dir={isRtl ? 'rtl' : 'ltr'}>
            <header className="fraction-v2-header" onKeyDown={(event) => {
                // Esc closes the «More» menu and goes back to its button
                if (event.key !== 'Escape' || !moreOpen) return
                setMoreOpen(false)
                event.currentTarget.querySelector<HTMLButtonElement>('.fraction-v2-nav-more')?.focus()
            }}>
                <div className="fraction-v2-topbar">
                    <Link className="fraction-v2-brand" to="/" aria-label={l({ eu: 'Matella, hasiera', es: 'Matella, inicio', en: 'Matella, home', ar: 'Matella، الصفحة الرئيسية' })}>
                        <span className="fraction-v2-brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
                        <span className="fraction-v2-brand-name">Matella</span>
                    </Link>
                    <Link className="fraction-v2-mobile-back" to={unit.coursePath} aria-label={`${l({ eu: 'Itzuli', es: 'Volver a', en: 'Back to', ar: 'العودة إلى' })} ${courseTitle}`}>
                        <Icon name="back" size={22} className="fraction-v2-icon-flip" />
                    </Link>
                    <nav className="fraction-v2-breadcrumb" aria-label={l({ eu: 'Kokapena', es: 'Ruta de navegación', en: 'Breadcrumb', ar: 'مسار التنقل' })}>
                        <Link to="/matematika">{l({ eu: 'Matematika', es: 'Matemáticas', en: 'Mathematics', ar: 'الرياضيات' })}</Link>
                        <span aria-hidden="true">/</span>
                        <Link to={unit.coursePath}>{courseTitle}</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">{unitTitle}</span>
                    </nav>
                    <span className="fraction-v2-mobile-title">{unitTitle}</span>
                    <div className="fraction-v2-language" role="group" aria-label={l({ eu: 'Hizkuntza', es: 'Idioma', en: 'Language', ar: 'اللغة' })}>
                        {([['eu', 'EU'], ['es', 'ES'], ['en', 'EN'], ['ar', 'عربي']] as const).map(([code, label]) => (
                            <button type="button" lang={code} aria-pressed={language === code} onClick={() => void i18n.changeLanguage(code)} key={code}>{label}</button>
                        ))}
                    </div>
                </div>
                <nav className="fraction-v2-nav" aria-label={l({ eu: 'Unitateko atalak', es: 'Secciones de la unidad', en: 'Unit sections', ar: 'أقسام الوحدة' })}>
                    {navSections.map((item) => (
                        <button
                            type="button"
                            className={`${section === item.id ? 'active' : ''} ${mobilePrimarySections.includes(item.id) ? 'primary' : 'secondary'}`}
                            aria-current={section === item.id ? 'page' : undefined}
                            onClick={() => { setMoreOpen(false); navigate(item.id) }}
                            key={item.id}
                        >
                            <Icon name={item.id} size={20} />
                            <span>{l(item.label)}</span>
                        </button>
                    ))}
                    {mobileMoreSections.length > 0 && (
                        <button
                            type="button"
                            className={`fraction-v2-nav-more ${moreIsActive ? 'active' : ''}`}
                            aria-expanded={moreOpen}
                            aria-controls="fraction-v2-more-menu"
                            onClick={() => setMoreOpen((open) => !open)}
                        >
                            <Icon name={moreOpen ? 'close' : 'more'} size={20} />
                            <span>{l({ eu: 'Gehiago', es: 'Más', en: 'More', ar: 'المزيد' })}</span>
                        </button>
                    )}
                </nav>
                {moreOpen && (
                    <div className="fraction-v2-more-menu" id="fraction-v2-more-menu">
                        {mobileMoreSections.map((item) => (
                            <button type="button" className={section === item.id ? 'active' : ''} aria-current={section === item.id ? 'page' : undefined} onClick={() => { setMoreOpen(false); navigate(item.id) }} key={item.id}>
                                <Icon name={item.id} size={22} />
                                {l(item.label)}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            <main className="fraction-v2-main" id="main-content" tabIndex={-1}>
                {section === 'route' && renderRoute()}
                {section === 'diagnostic' && (
                    <DiagnosticQuiz
                        unit={unit}
                        answeredIds={diagnosticProgress.ids}
                        correctIds={diagnosticCorrect.ids}
                        onAnswer={(id, correct) => {
                            diagnosticProgress.addId(id)
                            if (correct) diagnosticCorrect.addId(id)
                        }}
                        onRestart={() => { diagnosticProgress.reset(); diagnosticCorrect.reset() }}
                        language={language}
                        onStartLearning={openTopic}
                    />
                )}
                {section === 'learn' && renderLearn()}
                {section === 'lab' && unit.lab?.render({
                    language,
                    tool: labTool,
                    onToolChange: (tool) => goTo(unitPathFor(basePath, 'lab', tool), { replace: true }),
                    completedIds: labProgress.ids,
                    onComplete: labProgress.addId,
                    onOpenLesson: openTopic
                })}
                {section === 'practice' && (
                    <PracticeArea
                        unit={unit}
                        language={language}
                        mode={place.practiceMode}
                        onModeChange={(mode) => goTo(unitPathFor(basePath, 'practice', practiceTopic?.id, mode), { replace: true })}
                        focusStage={practiceTopic?.stage}
                        guidedCompletedIds={practiceProgress.ids}
                        onGuidedComplete={practiceProgress.addId}
                        bankCompletedIds={bankProgress.ids}
                        onBankComplete={bankProgress.addId}
                    />
                )}
                {section === 'challenges' && (
                    <PracticeDeck
                        unit={unit}
                        items={unit.challenges ?? []}
                        completedIds={challengeProgress.ids}
                        onComplete={challengeProgress.addId}
                        language={language}
                        challengeMode
                    />
                )}
                {section === 'play' && unit.games?.render({
                    language,
                    pathname: location.pathname,
                    openGame: (slug) => navigate('play', slug ?? undefined),
                    completedIds: playProgress.ids,
                    onComplete: playProgress.addId
                })}
                <div className="fraction-v2-page-tools"><ShareLink language={language} /></div>
            </main>
        </div>
    )

    function lessonsLabel(count: number) {
        return count === 1
            ? l({ eu: 'Ikasgai 1', es: '1 lección', en: '1 lesson', ar: 'درس واحد' })
            : l({ eu: `${count} ikasgai`, es: `${count} lecciones`, en: `${count} lessons`, ar: `${count} دروس` })
    }

    function openTopic(nextTopic: string) {
        navigate('learn', nextTopic)
    }

    function renderRoute() {
        const recommendedIndex = unit.topics.findIndex((topic) => topic.id === recommendedTopic.id)
        const recommendedStageIndex = unit.stages.findIndex((stage) => stage.id === recommendedTopic.stage)
        const recommendedTone = stageOf(recommendedTopic.stage).tone
        const hasStarted = completedGoals > 0
        const diagnosticCount = unit.diagnostic?.length ?? 0
        const diagnosticPending = diagnosticCount > 0 && diagnosticProgress.ids.length < diagnosticCount
        const guidedCount = unit.guidedPractice?.length ?? 0
        const bankCount = exerciseBankSize(unit)
        const tools: Array<{ id: UnitSection; title: LocalizedText; description: LocalizedText }> = []
        if (unit.lab) tools.push({ id: 'lab', title: { eu: 'Laborategia', es: 'Laboratorio', en: 'Lab', ar: 'المختبر' }, description: unit.lab.description })
        if (sections.includes('practice')) {
            tools.push({
                id: 'practice',
                title: { eu: 'Praktika', es: 'Práctica', en: 'Practice', ar: 'التدريب' },
                description: bankCount > 0
                    ? { eu: `${guidedCount} jarduera gidatu eta ${bankCount} ariketa zailtasunaren arabera.`, es: `${guidedCount} actividades guiadas y ${bankCount} ejercicios por dificultad.`, en: `${guidedCount} guided activities and ${bankCount} exercises by difficulty.`, ar: `${guidedCount} أنشطة موجّهة و${bankCount} تمرينًا حسب الصعوبة.` }
                    : { eu: `${guidedCount} jarduera gidatu, pistekin.`, es: `${guidedCount} actividades guiadas, con pistas.`, en: `${guidedCount} guided activities, with hints.`, ar: `${guidedCount} أنشطة موجّهة مع تلميحات.` }
            })
        }
        if (unit.challenges?.length) tools.push({ id: 'challenges', title: { eu: 'Erronkak', es: 'Retos', en: 'Challenges', ar: 'التحديات' }, description: { eu: `Bizitza errealeko ${unit.challenges.length} problema ikasitakoa aplikatzeko.`, es: `${unit.challenges.length} problemas de la vida real para aplicar lo aprendido.`, en: `${unit.challenges.length} real-life problems to apply what you have learnt.`, ar: `${unit.challenges.length} مسألة من الحياة الواقعية لتطبيق ما تعلّمته.` } })
        if (unit.games) tools.push({ id: 'play', title: { eu: 'Jokoak', es: 'Juegos', en: 'Games', ar: 'الألعاب' }, description: unit.games.description })

        return (
            <div className="fraction-v2-route">
                <section className="fraction-v2-hero" aria-labelledby="fraction-v2-unit-title">
                    <div className="fraction-v2-hero-copy">
                        <span className="fraction-v2-chip fraction-v2-chip-coral">{courseTitle} · {l({ eu: 'Matematika', es: 'Matemáticas', en: 'Mathematics', ar: 'الرياضيات' })}</span>
                        <h1 id="fraction-v2-unit-title" style={{ '--hero-letters': Math.max(...unitTitle.split(/\s+/).map((word) => word.length)) } as CSSProperties}>{unitTitle}</h1>
                        <p>{l(unit.tagline)}</p>
                        <div className="fraction-v2-hero-actions">
                            <button type="button" className="fraction-v2-primary" onClick={() => diagnosticPending ? navigate('diagnostic') : openTopic(recommendedTopic.id)}>
                                {diagnosticPending
                                    ? l({ eu: 'Hasi diagnostikoarekin', es: 'Empezar con el diagnóstico', en: 'Start with the diagnostic', ar: 'ابدأ بالتشخيص' })
                                    : hasStarted
                                        ? l({ eu: 'Jarraitu hurrengo urratsarekin', es: 'Seguir con el siguiente paso', en: 'Continue with the next step', ar: 'تابع إلى الخطوة التالية' })
                                        : l({ eu: 'Hasi lehen ikasgaiarekin', es: 'Empezar la primera lección', en: 'Start the first lesson', ar: 'ابدأ الدرس الأول' })}
                                <Icon name="arrow" size={18} strokeWidth={2.4} className="fraction-v2-icon-flip" />
                            </button>
                            {unit.lab && (
                                <button type="button" className="fraction-v2-secondary" onClick={() => navigate('lab')}>
                                    {l({ eu: 'Ireki laborategia', es: 'Abrir el laboratorio', en: 'Open the lab', ar: 'افتح المختبر' })}
                                </button>
                            )}
                        </div>
                        {diagnosticPending && (
                            <p className="fraction-v2-hero-note">{l({ eu: `${diagnosticCount} galdera, notarik gabe. Nondik hastea komeni zaizun esango dizugu.`, es: `${diagnosticCount} preguntas, sin nota. Te diremos por dónde te conviene empezar.`, en: `${diagnosticCount} questions, not graded. We'll tell you where it's best to start.`, ar: `${diagnosticCount} أسئلة بلا علامة. سنقترح عليك من أين تبدأ.` })}</p>
                        )}
                    </div>
                    {unit.heroArt}
                </section>

                <section className="fraction-v2-continue" aria-label={l({ eu: 'Zure aurrerapena', es: 'Tu progreso', en: 'Your progress', ar: 'تقدمك' })}>
                    <div className="fraction-v2-ring" style={{ '--progress': `${progress}%` } as CSSProperties} role="img" aria-label={`${progress}%`}>
                        <span>{progress}%</span>
                    </div>
                    <div className="fraction-v2-continue-text">
                        <span>{hasStarted
                            ? l({ eu: 'Jarraitu utzi zenuen lekutik', es: 'Continúa donde lo dejaste', en: 'Continue where you left off', ar: 'تابع من حيث توقفت' })
                            : l({ eu: 'Hasi hemendik', es: 'Empieza por aquí', en: 'Start here', ar: 'ابدأ من هنا' })}</span>
                        <strong>{l({ eu: 'Ikasgaia', es: 'Lección', en: 'Lesson', ar: 'الدرس' })} {recommendedIndex + 1} · {l(recommendedTopic.title)}</strong>
                    </div>
                    <span className="fraction-v2-chip" data-stage={recommendedTopic.stage} data-tone={recommendedTone}>{l({ eu: `${recommendedStageIndex + 1}. etapa`, es: `Etapa ${recommendedStageIndex + 1}`, en: `Stage ${recommendedStageIndex + 1}`, ar: `المرحلة ${recommendedStageIndex + 1}` })}</span>
                    <button type="button" className="fraction-v2-stage-button" data-stage={recommendedTopic.stage} data-tone={recommendedTone} onClick={() => openTopic(recommendedTopic.id)}>
                        {hasStarted ? l({ eu: 'Jarraitu', es: 'Continuar', en: 'Continue', ar: 'تابع' }) : l({ eu: 'Hasi', es: 'Empezar', en: 'Start', ar: 'ابدأ' })}
                    </button>
                </section>

                <section className="fraction-v2-overview" aria-labelledby="fraction-v2-path-title">
                    <div className="fraction-v2-section-heading">
                        <h2 id="fraction-v2-path-title">{l({ eu: 'Zure ibilbidea', es: 'Tu ruta', en: 'Your path', ar: 'مسارك' })}</h2>
                        <p>{l(unit.pathSubtitle)}</p>
                    </div>
                    <ol className="fraction-v2-path-grid" style={{ '--stages': unit.stages.length } as CSSProperties}>
                        {unit.stages.map((stage, index) => {
                            const stageTopics = unit.topics.filter((topic) => topic.stage === stage.id)
                            const learnedCount = stageTopics.filter((topic) => learned.ids.includes(topic.id)).length
                            const complete = stageTopics.length > 0 && learnedCount === stageTopics.length
                            const current = !complete && stage.id === recommendedTopic.stage
                            return (
                                <li key={stage.id}>
                                    <button
                                        type="button"
                                        className={`fraction-v2-path-card ${complete ? 'complete' : ''} ${current ? 'current' : ''}`}
                                        data-stage={stage.id}
                                        data-tone={stage.tone}
                                        aria-current={current ? 'step' : undefined}
                                        onClick={() => openTopic((stageTopics.find((topic) => !learned.ids.includes(topic.id)) ?? stageTopics[0]).id)}
                                    >
                                        <span className="fraction-v2-stage-badge">{complete ? <Icon name="check" size={18} strokeWidth={3} /> : index + 1}</span>
                                        <strong>{l(stage.title)}</strong>
                                        {current && (
                                            <span className="fraction-v2-meter"><span style={{ width: `${(learnedCount / stageTopics.length) * 100}%` }} /></span>
                                        )}
                                        <small>{complete
                                            ? `${l({ eu: 'Osatuta', es: 'Completada', en: 'Completed', ar: 'مكتملة' })} · ${lessonsLabel(stageTopics.length)}`
                                            : current
                                                ? `${l({ eu: 'Martxan', es: 'En curso', en: 'In progress', ar: 'قيد التقدم' })} · ${learnedCount} / ${stageTopics.length}`
                                                : lessonsLabel(stageTopics.length)}</small>
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                </section>

                {tools.length > 0 && (
                    <section className="fraction-v2-tools" aria-labelledby="fraction-v2-tools-title">
                        <div className="fraction-v2-section-heading">
                            <h2 id="fraction-v2-tools-title">{l({ eu: 'Ikasteko beste modu batzuk', es: 'Más formas de aprender', en: 'More ways to learn', ar: 'طرق أخرى للتعلّم' })}</h2>
                        </div>
                        <div className="fraction-v2-tools-grid">
                            {tools.map((tool) => (
                                <button type="button" className="fraction-v2-tool-card" data-tool={tool.id} onClick={() => navigate(tool.id)} key={tool.id}>
                                    <span className="fraction-v2-tool-icon"><Icon name={tool.id} size={24} strokeWidth={1.9} /></span>
                                    <strong>{l(tool.title)}</strong>
                                    <span>{l(tool.description)}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                <div className="fraction-v2-route-footer">
                    <nav aria-label={l({ eu: 'Informazio legala', es: 'Información legal', en: 'Legal information', ar: 'معلومات قانونية' })}>
                        <Link to="/progreso">{t('footer.progress')}</Link>
                        <Link to="/accesibilidad">{t('footer.accessibility')}</Link>
                        <Link to="/privacidad">{t('footer.privacy')}</Link>
                        <Link to="/creditos">{t('footer.credits')}</Link>
                    </nav>
                    <button type="button" onClick={resetAllProgress}>{l({ eu: 'Aurrerapena berrezarri', es: 'Reiniciar el progreso', en: 'Reset progress', ar: 'إعادة ضبط التقدم' })}</button>
                </div>
            </div>
        )
    }

    function renderLearn() {
        const currentIndex = Math.max(0, unit.topics.findIndex((topic) => topic.id === topicId))
        const currentTopic = unit.topics[currentIndex]
        const currentStageIndex = unit.stages.findIndex((stage) => stage.id === currentTopic.stage)
        const currentTone = stageOf(currentTopic.stage).tone
        const nextTopic = unit.topics[currentIndex + 1]
        const isLearned = learned.ids.includes(currentTopic.id)
        const stepsKind = currentTopic.stepsKind ?? 'steps'
        const figure = currentTopic.figure && <LessonFigure language={language}>{currentTopic.figure(language)}</LessonFigure>
        // A drawing of the solved exercise waits after the steps, so it does not give the answer away
        const figureAfterSteps = Boolean(currentTopic.figureAfterSteps && currentTopic.steps)
        const labToolId = unit.lab?.toolForTopic[currentTopic.id]
        // One video per stage: it opens the first lesson of the stage
        const opensStage = unit.topics.find((topic) => topic.stage === currentTopic.stage)?.id === currentTopic.id
        const video = opensStage ? stageVideo(basePath, currentTopic.stage, language) : undefined
        const selectTopic = (id: string) => navigate('learn', id)
        // teoria/laburpena: the whole unit on one page instead of a lesson
        const showSummary = isSummaryDetail(place.detail)
        const lastTone = unit.stages[unit.stages.length - 1].tone

        return (
            <section className="fraction-v2-learning">
                <nav className="fraction-v2-lesson-index" aria-label={l({ eu: 'Ikasgaiak', es: 'Lecciones', en: 'Lessons', ar: 'الدروس' })}>
                    {unit.stages.map((stage, stageIndex) => (
                        <div className="fraction-v2-lesson-group" data-stage={stage.id} data-tone={stage.tone} key={stage.id}>
                            <span className="fraction-v2-lesson-group-title"><span aria-hidden="true" />{stageIndex + 1} · {l(stage.title)}</span>
                            {unit.topics.map((topic, index) => topic.stage !== stage.id ? null : (
                                <button
                                    type="button"
                                    className={`${!showSummary && topic.id === currentTopic.id ? 'active' : ''} ${learned.ids.includes(topic.id) ? 'done' : ''}`}
                                    aria-current={!showSummary && topic.id === currentTopic.id ? 'step' : undefined}
                                    onClick={() => selectTopic(topic.id)}
                                    key={topic.id}
                                >
                                    <span className="fraction-v2-lesson-number">{learned.ids.includes(topic.id) && (showSummary || topic.id !== currentTopic.id) ? <Icon name="check" size={14} strokeWidth={3.2} /> : index + 1}</span>
                                    {l(topic.title)}
                                </button>
                            ))}
                        </div>
                    ))}
                    <div className="fraction-v2-lesson-group" data-tone={lastTone}>
                        <button
                            type="button"
                            className={showSummary ? 'active' : ''}
                            aria-current={showSummary ? 'step' : undefined}
                            onClick={() => selectTopic(summarySlugs[0])}
                        >
                            <span className="fraction-v2-lesson-number"><Icon name="learn" size={14} strokeWidth={2.6} /></span>
                            {l(summaryTitle)}
                        </button>
                    </div>
                </nav>

                <label className="fraction-v2-lesson-jump" data-stage={showSummary ? undefined : currentTopic.stage} data-tone={showSummary ? lastTone : currentTone}>
                    <span>{l({ eu: 'Joan ikasgaira', es: 'Ir a la lección', en: 'Go to lesson', ar: 'انتقل إلى الدرس' })}</span>
                    <select value={showSummary ? summarySlugs[0] : currentTopic.id} onChange={(event) => selectTopic(event.target.value)}>
                        {unit.stages.map((stage, stageIndex) => (
                            <optgroup label={`${stageIndex + 1} · ${l(stage.title)}`} key={stage.id}>
                                {unit.topics.filter((topic) => topic.stage === stage.id).map((topic) => (
                                    <option value={topic.id} key={topic.id}>
                                        {unit.topics.indexOf(topic) + 1}. {l(topic.title)}{learned.ids.includes(topic.id) ? ' ✓' : ''}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                        <option value={summarySlugs[0]}>{l(summaryTitle)}</option>
                    </select>
                </label>

                {showSummary ? (
                    <UnitSummary unit={unit} address={basePath} language={language} learnedIds={learned.ids} onOpenTopic={selectTopic} />
                ) : (
                <article className="fraction-v2-lesson" data-stage={currentTopic.stage} data-tone={currentTone} aria-labelledby="fraction-v2-lesson-title">
                    <div className="fraction-v2-lesson-meta">
                        <span className="fraction-v2-chip" data-stage={currentTopic.stage} data-tone={currentTone}>{l({ eu: `${currentStageIndex + 1}. etapa`, es: `Etapa ${currentStageIndex + 1}`, en: `Stage ${currentStageIndex + 1}`, ar: `المرحلة ${currentStageIndex + 1}` })} · {l(unit.stages[currentStageIndex].title)}</span>
                        <span>{l({ eu: `${currentIndex + 1}. ikasgaia / ${unit.topics.length}`, es: `Lección ${currentIndex + 1} de ${unit.topics.length}`, en: `Lesson ${currentIndex + 1} of ${unit.topics.length}`, ar: `الدرس ${currentIndex + 1} من ${unit.topics.length}` })}</span>
                    </div>
                    <h1 id="fraction-v2-lesson-title">{l(currentTopic.title)}</h1>
                    <p className="fraction-v2-lesson-goal"><strong>{l({ eu: 'Helburua:', es: 'Objetivo:', en: 'Goal:', ar: 'الهدف:' })}</strong> <MathText text={l(currentTopic.goal)} /></p>
                    {video && <LessonVideo key={`video-${currentTopic.id}`} video={video} language={language} />}
                    {currentTopic.needs && currentTopic.needs.length > 0 && <LessonNeeds needs={currentTopic.needs} language={language} coursePath={unit.coursePath} />}
                    {currentTopic.definitions && <LessonDefinitions key={`definitions-${currentTopic.id}`} definitions={currentTopic.definitions} language={language} translatable />}
                    {currentTopic.vocabulary && <LessonVocabulary key={`vocabulary-${currentTopic.id}`} words={currentTopic.vocabulary} language={language} />}
                    <p className="fraction-v2-lesson-body"><MathText text={l(currentTopic.explanation)} /></p>
                    {currentTopic.cases && <LessonCases cases={currentTopic.cases} language={language} />}
                    {/* The drawing right under the explanation it illustrates, before the worked exercise */}
                    {!figureAfterSteps && figure}
                    {currentTopic.problem && (
                        <div className="fraction-v2-lesson-problem">
                            <span role="heading" aria-level={2}>{l({ eu: 'Ebatz dezagun', es: 'Vamos a resolver', en: 'Let\'s solve', ar: 'لنحلّ' })}</span>
                            <p><MathText text={l(currentTopic.problem)} /></p>
                        </div>
                    )}
                    {currentTopic.steps && (
                        <LessonSteps
                            // Keys of siblings must differ: with the same one React duplicates them
                            key={`steps-${currentTopic.id}`}
                            steps={currentTopic.steps}
                            kind={stepsKind}
                            // One step at a time only when they solve «Let's solve», and until the lesson is understood
                            progressive={Boolean(currentTopic.problem) && stepsKind === 'steps' && !isLearned}
                            language={language}
                            solution={figureAfterSteps ? figure : undefined}
                        />
                    )}
                    {currentTopic.examplePrompt
                        ? <LessonExample prompt={currentTopic.examplePrompt} example={currentTopic.example} answer={currentTopic.exampleAnswer} another={Boolean(currentTopic.problem)} language={language} />
                        : <FitMath as="figure" className="fraction-v2-example" text={pickMaybeText(language, currentTopic.example)} />}
                    {currentTopic.mistake && <LessonMistakeBox mistake={currentTopic.mistake} language={language} />}
                    <aside className="fraction-v2-takeaway">
                        <span className="fraction-v2-takeaway-icon"><Icon name="bulb" size={22} /></span>
                        <div>
                            <span role="heading" aria-level={2}>{l({ eu: 'Ideia nagusia', es: 'Idea clave', en: 'Key idea', ar: 'الفكرة الأساسية' })}</span>
                            <p><MathText text={l(currentTopic.takeaway)} /></p>
                        </div>
                    </aside>
                    {currentTopic.why && <LessonWhyBox key={`why-${currentTopic.id}`} why={currentTopic.why} language={language} />}
                    {currentTopic.check && (
                        <LessonCheckCard
                            key={`check-${currentTopic.id}`}
                            check={currentTopic.check}
                            language={language}
                            learned={isLearned}
                            hasMistake={Boolean(currentTopic.mistake)}
                            onPass={() => learned.addId(currentTopic.id)}
                        />
                    )}
                    <div className="fraction-v2-lesson-actions">
                        {/* With a quick question, the lesson is understood when it is answered right */}
                        {(!currentTopic.check || isLearned) && (
                            <button type="button" className={`fraction-v2-primary ${isLearned ? 'done' : ''}`} onClick={() => learned.addId(currentTopic.id)} disabled={isLearned}>
                                {isLearned && <Icon name="check" size={18} strokeWidth={3} />}
                                {isLearned
                                    ? l({ eu: 'Ulertuta', es: 'Entendido', en: 'Got it', ar: 'تم الفهم' })
                                    : l({ eu: 'Ulertu dut', es: 'Lo he entendido', en: 'I understand', ar: 'فهمت' })}
                            </button>
                        )}
                        {sections.includes('practice') && (
                            <button type="button" className="fraction-v2-secondary" onClick={() => { setLastTopicId(currentTopic.id); navigate('practice', currentTopic.id) }}>
                                {l({ eu: 'Praktikatu', es: 'Practicar', en: 'Practice', ar: 'تدرّب' })}
                            </button>
                        )}
                        {labToolId && (
                            <button type="button" className="fraction-v2-secondary" onClick={() => { setLastTopicId(currentTopic.id); navigate('lab', labToolId) }}>
                                <Icon name="lab" size={18} />
                                {l({ eu: 'Esperimentatu laborategian', es: 'Experimentar en el laboratorio', en: 'Experiment in the lab', ar: 'جرّب في المختبر' })}
                            </button>
                        )}
                        {nextTopic ? (
                            <button type="button" className="fraction-v2-next" data-stage={nextTopic.stage} data-tone={stageOf(nextTopic.stage).tone} onClick={() => selectTopic(nextTopic.id)}>
                                <span>{l({ eu: 'Hurrengoa:', es: 'Siguiente:', en: 'Next:', ar: 'التالي:' })} {l(nextTopic.title)}</span>
                                <Icon name="arrow" size={18} strokeWidth={2.4} className="fraction-v2-icon-flip" />
                            </button>
                        ) : (
                            <button type="button" className="fraction-v2-next" data-tone={lastTone} onClick={() => selectTopic(summarySlugs[0])}>
                                <span>{l({ eu: 'Hurrengoa:', es: 'Siguiente:', en: 'Next:', ar: 'التالي:' })} {l(summaryTitle)}</span>
                                <Icon name="arrow" size={18} strokeWidth={2.4} className="fraction-v2-icon-flip" />
                            </button>
                        )}
                    </div>
                </article>
                )}
            </section>
        )
    }
}
