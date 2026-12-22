import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { courses } from '../src/data/courses.ts'
import { unitLinks } from '../src/data/units.ts'

const root = path.resolve(import.meta.dirname, '..')
const languages = ['eu', 'es', 'en', 'ar']
const site = 'https://matella.net'
const addresses = ['', ...courses.map((course) => `/matematika/${course.id}`), ...unitLinks.map((unit) => unit.address)]
let folder = ''
const page = (language: string, address: string) => fs.readFileSync(path.join(folder, language, address, 'index.html'), 'utf8')
const all = () => languages.flatMap((language) => addresses.map((address) => ({ language, address, html: page(language, address) })))

before(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), 'matella-pages-'))
    // What «vite build» leaves and the script needs: the style sheet with the letters of the site
    fs.mkdirSync(path.join(folder, 'assets'))
    fs.writeFileSync(path.join(folder, 'assets/index-test.css'), '@font-face{font-family:Fraunces;src:url(/assets/f.woff2)}@font-face{font-family:KaTeX_Main;src:url(/assets/k.woff2)}')
    execFileSync(process.execPath, [path.join(root, 'scripts/static-pages.mjs'), folder])
})
after(() => fs.rmSync(folder, { recursive: true, force: true }))

test('every open unit and course has its page in the four languages, with a title and a description of its own', () => {
    const pages = all()
    for (const key of ['<title>', '<meta name="description" content="']) {
        const values = pages.map(({ html }) => html.slice(html.indexOf(key) + key.length).split(/<|">/)[0])
        assert.equal(new Set(values).size, pages.length, key)
        assert.ok(values.every((value) => value.length > 20), key)
    }
    for (const { language, address, html } of pages) {
        assert.ok(html.includes(`<html lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">`), address)
        assert.equal(html.match(/<h1>/g)?.length, 1, address)
        assert.ok(html.includes(`<link rel="canonical" href="${site}/${language}${address}/">`), address)
        // The four versions point at each other, and at themselves
        for (const other of languages) assert.ok(html.includes(`hreflang="${other}" href="${site}/${other}${address}/"`), `${language} ${address}`)
        assert.doesNotMatch(html, /undefined|\[object|NaN|\$\\|#cc0000|<script(?! type="application\/ld\+json")/, `${language} ${address}`)
    }
})

test('every link of the pages leads somewhere', () => {
    const router = fs.readFileSync(path.join(root, 'src/router/index.tsx'), 'utf8')
    for (const { language, address, html } of all()) {
        const links = [...html.matchAll(/<a[^>]* href="([^"]+)"/g)].map(([, link]) => link)
        assert.ok(links.length > 5)
        for (const link of new Set(links)) {
            if (link === '#main') {
                assert.ok(html.includes('<main id="main"'))
            } else if (link.startsWith('/?lang=')) {
                assert.ok(link.startsWith(`/?lang=${language}#/`), link)
                const place = link.split('#')[1]
                const unit = unitLinks.find((item) => place === item.address || place.startsWith(`${item.address}/`))
                assert.ok(place === '/' || courses.some((course) => place === `/matematika/${course.id}`) || (unit && router.includes(`'${unit.address.slice(1)}/*'`)), link)
                if (unit) assert.match(place.slice(unit.address.length), /^(\/(teoria\/[^/]+|teoria|laborategia|ariketak|erronkak|jokuak))?$/)
            } else {
                assert.ok(link.startsWith('/') && link.endsWith('/') && fs.existsSync(path.join(folder, link, 'index.html')), `${language} ${address}: ${link}`)
            }
        }
    }
})

test('the page of a unit tells its lessons', () => {
    const html = page('es', '/matematika/dbh2/zatikiak')
    assert.match(html, /<title>Fracciones \(2\.º ESO\): teoría y ejercicios \| Matella<\/title>/)
    assert.match(html, /<math>/)
    const lessons = JSON.parse(fs.readFileSync(path.join(root, 'src/data/unitIndex.json'), 'utf8'))['/matematika/dbh2/zatikiak'].lessons.split(' ') as string[]
    for (const id of lessons) assert.ok(html.includes(`href="/?lang=es#/matematika/dbh2/zatikiak/teoria/${id}"`), id)
})

test('the map of the site lists every page once, and the robots know where it is', () => {
    const map = fs.readFileSync(path.join(folder, 'sitemap.xml'), 'utf8')
    const places = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, place]) => place)
    assert.deepEqual(new Set(places), new Set([`${site}/`, ...languages.flatMap((language) => addresses.map((address) => `${site}/${language}${address}/`))]))
    assert.equal(places.length, new Set(places).size)
    assert.match(fs.readFileSync(path.join(folder, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/matella\.net\/sitemap\.xml/)
    assert.match(fs.readFileSync(path.join(folder, '404.html'), 'utf8'), /noindex/)
})

test('the home page of the site points at the four languages', () => {
    const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    assert.match(home, /<link rel="canonical" href="https:\/\/matella\.net\/" \/>/)
    for (const language of languages) {
        assert.ok(home.includes(`hreflang="${language}" href="${site}/${language}/"`))
        assert.ok(home.includes(`<a href="/${language}/"`))
    }
})
