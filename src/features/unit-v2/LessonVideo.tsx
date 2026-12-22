import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import { pickText, type UnitLanguage } from './types'
import type { StageVideo } from './videos'
import './LessonVideo.css'

/** The video of the stage. Until it is pressed there is only our own cover: nothing is asked of YouTube */
export function LessonVideo({ video, language }: { video: StageVideo; language: UnitLanguage }) {
    const [playing, setPlaying] = useState(false)
    const frame = useRef<HTMLIFrameElement>(null)
    const opener = useRef<HTMLButtonElement>(null)
    const l = (eu: string, es: string, en: string, ar: string) => pickText(language, { eu, es, en, ar })

    useEffect(() => { if (playing) frame.current?.focus() }, [playing])

    const close = () => {
        setPlaying(false)
        requestAnimationFrame(() => opener.current?.focus())
    }

    if (playing) {
        return (
            <section className="lesson-video playing" aria-label={video.title}>
                <iframe
                    ref={frame}
                    src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1&hl=${language}`}
                    title={video.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
                <button type="button" className="fraction-v2-secondary" onClick={close}>{l('Itxi bideoa', 'Cerrar el vídeo', 'Close the video', 'أغلق الفيديو')}</button>
            </section>
        )
    }
    return (
        <button type="button" ref={opener} className="lesson-video" onClick={() => setPlaying(true)}>
            <span className="lesson-video-cover">
                <img src={`/bideoak/${video.cover}.webp`} alt="" width="288" height="512" loading="lazy" decoding="async" />
                <span className="lesson-video-play"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg></span>
            </span>
            <span className="lesson-video-text">
                <small>{l('Etapa honetako bideoa', 'El vídeo de esta etapa', 'The video of this stage', 'فيديو هذه المرحلة')}</small>
                <strong>{video.title}</strong>
                <span>{video.length} · YouTube</span>
            </span>
            <Icon name="arrow" size={22} strokeWidth={2.4} className="lesson-video-arrow" />
        </button>
    )
}
