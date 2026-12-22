import katex from 'katex'
import { englishLatex } from '../../utils/latexLanguage'

/** Splits a text into plain pieces and formulas ($…$ and $$…$$) */
export function parseMath(text: string): Array<{ type: 'text' | 'math'; value: string; display?: boolean }> {
    const pieces: Array<{ type: 'text' | 'math'; value: string; display?: boolean }> = []
    const pattern = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g
    let lastIndex = 0

    for (const match of text.matchAll(pattern)) {
        const index = match.index ?? 0
        if (index > lastIndex) {
            pieces.push({ type: 'text', value: text.slice(lastIndex, index) })
        }
        const displayValue = match[1] ?? match[2]
        const inlineValue = match[3] ?? match[4]
        pieces.push({
            type: 'math',
            value: (displayValue ?? inlineValue ?? '').trim(),
            display: displayValue !== undefined
        })
        lastIndex = index + match[0].length
    }

    if (lastIndex < text.length) {
        pieces.push({ type: 'text', value: text.slice(lastIndex) })
    }

    if (pieces.length === 0) {
        pieces.push({ type: 'text', value: text })
    }

    return pieces
}

/** 'mathml' leaves out the drawing with KaTeX letters: much smaller, for the pages that search engines read */
export function renderMath(latex: string, display: boolean, language: string, output: 'htmlAndMathml' | 'mathml' = 'htmlAndMathml'): string {
    const withOperators = latex
        .replace(/(^|[^\\])->/g, '$1\\to ')
        .replace(/(^|[^\\])<=/g, '$1\\le ')
        .replace(/(^|[^\\])>=/g, '$1\\ge ')
        .replace(/(^|[^\\])\*/g, '$1\\cdot ')
        // \mathbin{:} keeps the colon used for division in Basque and Spanish textbooks
        .replace(/(^|[^\\{]):/g, '$1\\div ')

    const withRecoveredCommands = withOperators
        .replace(/(^|[^\\])cdot(?=[^a-zA-Z]|$)/g, '$1\\cdot ')
        .replace(/(^|[^\\])times(?=[^a-zA-Z]|$)/g, '$1\\times ')
        .replace(/(^|[^\\])div(?=[^a-zA-Z]|$)/g, '$1\\div ')
        .replace(/(^|[^\\])to(?=[^a-zA-Z]|$)/g, '$1\\to ')
        .replace(/(^|[^\\])quadtext\{/g, '$1\\quad \\text{')
        // Recover a lost backslash, but leave \qquad and other commands alone
        .replace(/(^|[^\\a-zA-Z])quad(?=[^a-zA-Z]|$)/g, '$1\\quad ')
        .replace(/(^|[^\\])text\{/g, '$1\\text{')
        // Only as words of their own: \parallel has an «le» inside
        .replace(/(^|[^\\a-zA-Z])(le|ge)(?=[^a-zA-Z]|$)/g, '$1\\$2 ')

    const normalized = withRecoveredCommands.replace(/\s{2,}/g, ' ').trim()
    const localized = language.startsWith('en') ? englishLatex(normalized) : normalized

    return katex.renderToString(localized, {
        throwOnError: false,
        strict: 'ignore',
        displayMode: display,
        trust: false,
        output
    })
}
