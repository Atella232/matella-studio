import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { availableNaturaCourses, getNaturaCourseById } from '../src/data/naturaCourses.ts'
import { pageTitle } from '../src/components/common/Layout/pageTitle.ts'

const root = path.resolve(import.meta.dirname, '..')
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')
const languages = ['eu', 'es', 'en', 'ar'] as const
const locales = Object.fromEntries(languages.map((language) => [language, JSON.parse(read(`src/i18n/locales/${language}.json`))]))
const translate = (language: string) => (key: string): string => {
    const value = key.split('.').reduce((node, part) => node?.[part], locales[language])
    assert.equal(typeof value, 'string', `${language}: ${key}`)
    return value
}
const shape = (node: unknown): unknown => Array.isArray(node)
    ? node.length
    : node && typeof node === 'object' ? Object.fromEntries(Object.entries(node).sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => [key, shape(value)])) : typeof node

test('No page asks Google for its fonts, and every local font file exists', () => {
    const natura = fs.readdirSync(path.join(root, 'public/natura/bioaniztasuna')).filter((file) => file.endsWith('.html')).map((file) => `public/natura/bioaniztasuna/${file}`)
    assert.equal(natura.length, 4)
    for (const file of ['index.html', 'src/index.css', 'src/styles/fonts.css', ...natura]) assert.doesNotMatch(read(file), /fonts\.(googleapis|gstatic)\.com/, file)
    for (const [css, base] of [['src/styles/fonts.css', 'node_modules'], ['public/natura/bioaniztasuna/fonts/fonts.css', 'public/natura/bioaniztasuna/fonts']]) {
        const files = [...read(css).matchAll(/url\('([^']+)'\)/g)].map((match) => match[1])
        assert.ok(files.length >= 8, css)
        for (const file of files) assert.ok(fs.existsSync(path.join(root, base, file)), `${css}: ${file}`)
    }
})

test('The icon and the image for shared links are in the site', () => {
    const html = read('index.html')
    for (const [, file] of html.matchAll(/(?:href|content)="(?:https:\/\/matella\.net)?\/([\w-]+\.(?:svg|png))"/g)) assert.ok(fs.existsSync(path.join(root, 'public', file)), file)
    assert.match(html, /property="og:image" content="https:\/\/matella\.net\/og\.png"/)
    // Width and height are in the header of the PNG file
    const png = fs.readFileSync(path.join(root, 'public/og.png'))
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
})

test('Natura shows only what has content', () => {
    assert.ok(availableNaturaCourses.length > 0)
    for (const course of availableNaturaCourses) {
        assert.ok(course.topics.length > 0, course.id)
        assert.ok(course.topics.every((topic) => topic.active), course.id)
    }
    assert.equal(getNaturaCourseById('dbh1')?.topics.some((topic) => topic.id === 'biosfera'), true)
    assert.equal(getNaturaCourseById('batx2'), undefined)
})

test('The accessibility page says the same things in the four languages', () => {
    for (const language of languages) assert.deepEqual(shape(locales[language].accessibility), shape(locales.eu.accessibility), language)
})

test('Every page of the site has its own title in the four languages', () => {
    for (const language of languages) {
        const titles = ['/', '/matematika', '/matematika/dbh1', '/matematika/dbh2', '/natura/dbh1', '/natura/dbh1/biosfera', '/accesibilidad', '/privacidad', '/creditos']
            .map((pathname) => pageTitle(pathname, language, translate(language)))
        assert.equal(new Set(titles).size, titles.length, titles.join('\n'))
        for (const title of titles) assert.match(title, /Matella/)
        assert.doesNotMatch(titles.join(' '), /undefined/)
    }
})
