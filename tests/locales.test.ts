import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

type Texts = { [key: string]: string | string[] | Texts }

const source = path.resolve(import.meta.dirname, '../src')
const languages = ['eu', 'es', 'en', 'ar']
const plural = /_(zero|one|two|few|many|other)$/
const keysOf = (texts: Texts, prefix = ''): string[] => Object.entries(texts).flatMap(([key, value]) => typeof value === 'object' && !Array.isArray(value) ? keysOf(value, `${prefix}${key}.`) : [`${prefix}${key}`])
const keys = Object.fromEntries(languages.map((language) => [language, new Set(keysOf(JSON.parse(fs.readFileSync(path.join(source, `i18n/locales/${language}.json`), 'utf8')) as Texts).map((key) => key.replace(plural, '')))]))

const code = (fs.readdirSync(source, { recursive: true }) as string[])
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => fs.readFileSync(path.join(source, file), 'utf8'))
    .filter((text) => text.includes('i18next') || text.includes('footer.'))
    .join('\n')

test('the shared texts are the same in the four languages', () => {
    for (const language of languages) assert.deepEqual([...keys[language]].sort(), [...keys.eu].sort(), language)
})

test('every shared text that the code asks for exists', () => {
    const asked = [...code.matchAll(/\bt\((?:[^()'"`]*\? )?'([\w.]+)'(?: : '([\w.]+)')?/g)].flatMap(([, first, second]) => second ? [first, second] : [first])
    assert.ok(asked.length > 40)
    for (const key of asked) assert.ok(keys.eu.has(key), key)
})

test('no shared text is left without use: they all travel in the first visit', () => {
    // The accessibility page asks for its texts by parts: t(`accessibility.${key}`)
    const parts = [...code.matchAll(/'([\w.]+)'/g)].map(([, part]) => part)
    const asked = new Set([...parts, ...parts.map((part) => `accessibility.${part}`)])
    assert.deepEqual([...keys.eu].filter((key) => !asked.has(key)), [])
})
