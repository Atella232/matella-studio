import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import 'katex/dist/katex.min.css'
import { fixMaybeText } from '../../utils/fixText'
import { parseMath, renderMath } from './mathHtml'
import './MathText.css'

type RenderPiece =
    | { type: 'text'; key: string; value: string }
    | { type: 'math'; key: string; html: string; display: boolean }

interface MathTextProps {
    text: string
    className?: string
    inline?: boolean
}

export function MathText({ text, className, inline = false }: MathTextProps) {
    const { i18n } = useTranslation()
    const language = i18n.language

    const content = useMemo<RenderPiece[]>(() => {
        const parsed = parseMath(fixMaybeText(text))
        const onlyMath = parsed.length === 1 && parsed[0].type === 'math' && !inline

        return parsed.map((piece, index) => {
            const key = `${piece.type}-${index}`
            if (piece.type === 'text') return { type: 'text', key, value: piece.value }
            const display = piece.display || onlyMath
            return {
                type: 'math',
                key,
                html: renderMath(piece.value, display, language),
                display
            }
        })
    }, [text, inline, language])

    return (
        <span className={['math-text', className].filter(Boolean).join(' ')}>
            {content.map((piece) =>
                piece.type === 'text' ? (
                    <span key={piece.key}>{piece.value}</span>
                ) : (
                    <span
                        key={piece.key}
                        className={`math-token ${piece.display ? 'display' : 'inline'}`}
                        dangerouslySetInnerHTML={{ __html: piece.html }}
                    />
                )
            )}
        </span>
    )
}
