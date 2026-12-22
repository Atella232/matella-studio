// The pages that search engines read: one per unit, course and language, written into dist/ after «vite build».
//   node scripts/static-pages.mjs            writes them in dist/
//   node scripts/static-pages.mjs <folder>   writes them in another folder (tests/static-pages.test.ts)
// The site itself lives behind the # of its address, which Google does not see. These pages are plain HTML, without
// scripts: what each lesson teaches, and links that open the interactive unit in the same language. Nothing here
// changes the addresses of the site. They are not kept in git: they come out of the units every time.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { loadUnits } from './load-units.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] ?? path.join(root, 'dist'))
const site = 'https://matella.net'
const languages = ['eu', 'es', 'en', 'ar']
const languageNames = { eu: 'Euskara', es: 'Castellano', en: 'English', ar: 'العربية' }

const { units, extra: { parseMath, renderMath, fixMaybeText, courses, unitLinks, linkInLanguage, unitPathFor } } = await loadUnits(`
export { parseMath, renderMath } from './src/components/MathText/mathHtml'
export { fixMaybeText } from './src/utils/fixText'
export { courses } from './src/data/courses'
export { unitLinks } from './src/data/units'
export { linkInLanguage } from './src/i18n/language'
export { unitPathFor } from './src/features/unit-v2/routing'`)
const unitAt = new Map(units.map(({ address, unit }) => [address, unit]))

const texts = {
    slogan: { eu: 'Matematika zentzuz ikasteko', es: 'Matemáticas con sentido', en: 'Maths that makes sense', ar: 'رياضيات لها معنى' },
    homeTitle: { eu: 'DBHko eta Batxilergoko matematika', es: 'Matemáticas de ESO y Bachillerato', en: 'Maths for ESO and Bachillerato', ar: 'رياضيات المرحلة الثانوية' },
    homeText: {
        eu: 'Ikasgai laburrak, laborategi interaktiboa, ariketak ebazpenekin, erronkak eta jokoak. Doan, konturik sortu gabe eta lau hizkuntzatan.',
        es: 'Lecciones cortas, laboratorio interactivo, ejercicios con solución, retos y juegos. Gratis, sin crear una cuenta y en cuatro idiomas.',
        en: 'Short lessons, an interactive lab, exercises with solutions, challenges and games. Free, without an account and in four languages.',
        ar: 'دروس قصيرة ومختبر تفاعلي وتمارين مع حلولها وتحديات وألعاب. مجانًا ودون إنشاء حساب وبأربع لغات.'
    },
    openSite: { eu: 'Ireki Matella', es: 'Abrir Matella', en: 'Open Matella', ar: 'افتح Matella' },
    openUnit: { eu: 'Ireki unitate interaktiboa', es: 'Abrir la unidad interactiva', en: 'Open the interactive unit', ar: 'افتح الوحدة التفاعلية' },
    openLesson: { eu: 'Ikusi ikasgaia', es: 'Ver la lección', en: 'See the lesson', ar: 'شاهد الدرس' },
    units: { eu: 'Gaiak', es: 'Temas', en: 'Topics', ar: 'المواضيع' },
    moreUnits: { eu: 'Maila bereko beste gaiak', es: 'Otros temas del curso', en: 'Other topics in this course', ar: 'مواضيع أخرى في هذا الصف' },
    definitions: { eu: 'Definizioak', es: 'Definiciones', en: 'Definitions', ar: 'تعريفات' },
    keyIdea: { eu: 'Gogoratu', es: 'Idea clave', en: 'Key idea', ar: 'الفكرة الأساسية' },
    mistake: { eu: 'Ohiko akatsa', es: 'Error típico', en: 'Common mistake', ar: 'خطأ شائع' },
    right: { eu: 'Zuzen', es: 'Lo correcto', en: 'The right way', ar: 'الصواب' },
    skip: { eu: 'Joan edukira', es: 'Saltar al contenido', en: 'Skip to content', ar: 'انتقل إلى المحتوى' },
    languages: { eu: 'Hizkuntzak', es: 'Idiomas', en: 'Languages', ar: 'اللغات' },
    path: { eu: 'Non zaude', es: 'Dónde estás', en: 'Where you are', ar: 'أين أنت' },
    sections: { eu: 'Unitatearen atalak', es: 'Partes de la unidad', en: 'Parts of the unit', ar: 'أقسام الوحدة' }
}
const sections = [
    { id: 'learn', label: { eu: 'Ikasi', es: 'Aprende', en: 'Learn', ar: 'تعلّم' } },
    { id: 'lab', label: { eu: 'Laborategia', es: 'Laboratorio', en: 'Lab', ar: 'المختبر' } },
    { id: 'practice', label: { eu: 'Ariketak', es: 'Ejercicios', en: 'Exercises', ar: 'التمارين' } },
    { id: 'challenges', label: { eu: 'Erronkak', es: 'Retos', en: 'Challenges', ar: 'التحديات' } },
    { id: 'play', label: { eu: 'Jokoak', es: 'Juegos', en: 'Games', ar: 'الألعاب' } }
]

const unitTitle = (unit, language) => ({
    eu: `${unit.title.eu} (${unit.courseTitle.eu}): teoria eta ariketak`,
    es: `${unit.title.es} (${unit.courseTitle.es}): teoría y ejercicios`,
    en: `${unit.title.en} (${unit.courseTitle.en}): theory and exercises`,
    ar: `${unit.title.ar} (${unit.courseTitle.ar}): شرح وتمارين`
})[language]
const unitDescription = (unit, language) => {
    const lessons = unit.topics.length
    const exercises = unit.exerciseBank.reduce((total, section) => total + section.items.length, 0)
    return {
        eu: `${unit.title.eu}, ${unit.courseTitle.eu}: ${lessons} ikasgai, laborategi interaktiboa, ${exercises} ariketa ebazpenekin, erronkak eta jokoak. Doan eta konturik sortu gabe.`,
        es: `${unit.title.es}, ${unit.courseTitle.es}: ${lessons} lecciones, laboratorio interactivo, ${exercises} ejercicios con solución, retos y juegos. Gratis y sin crear una cuenta.`,
        en: `${unit.title.en}, ${unit.courseTitle.en}: ${lessons} lessons, an interactive lab, ${exercises} exercises with solutions, challenges and games. Free, no account needed.`,
        ar: `${unit.title.ar}، ${unit.courseTitle.ar}. عدد الدروس: ${lessons}، وعدد التمارين مع حلولها: ${exercises}، مع مختبر تفاعلي وتحديات وألعاب. مجانًا ودون إنشاء حساب.`
    }[language]
}
const courseTitle = (course) => unitAt.get(`/matematika/${course.id}/${course.topics.find((topic) => topic.active).id}`).courseTitle
const coursePageTitle = (course, language) => ({
    eu: `${courseTitle(course).eu}: matematika`,
    es: `Matemáticas de ${courseTitle(course).es}`,
    en: `${courseTitle(course).en}: maths`,
    ar: `الرياضيات: ${courseTitle(course).ar}`
})[language]

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** The formula as MathML: the browser draws it with no letters or styles of KaTeX */
const formula = (latex, display, language) => renderMath(latex, display, language, 'mathml')
    .replace(/<annotation[\s\S]*?<\/annotation>/g, '')
    .replace(/ xmlns="[^"]*"/g, '')
    // A sign that opens a number (−3, not 5 − 3) goes next to it: after an opening, a comma or another sign
    .replace(/(<(?:mrow|mtd|mstyle|msqrt)[^>]*>|<mo[^>]*>[^<)\]}|!%]*<\/mo>)(<mspace[^>]*>(?:<\/mspace>)?)?<mo>([−+±])<\/mo>/g, '$1$2<mo form="prefix" lspace="0" rspace="0">$3</mo>')
    // The arrow of a vector: the browsers put the loose mark of KaTeX out of its place
    .replace(/<mo>⃗<\/mo>/g, '<mo stretchy="false" mathsize="60%">→</mo>')
// The browsers do not break a formula in two lines: one that may not fit a phone slides sideways
const sliding = (html) => html.replace(/<[^>]*>/g, '').length > 24 ? html.replace('class="katex"', 'class="wide"') : html
const rich = (text, language) => parseMath(fixMaybeText(text)).map((piece) => piece.type === 'text' ? escape(piece.value) : sliding(formula(piece.value, Boolean(piece.display), language))).join('')

// The same letters as the site: their files change name with each build, so the names come from its style sheet
const siteStyles = fs.readdirSync(path.join(dist, 'assets')).filter((file) => /^index-.*\.css$/.test(file)).map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8')).join('\n')
const fonts = (siteStyles.match(/@font-face\s*\{[^}]*\}/g) ?? []).filter((face) => !/KaTeX/.test(face)).join('\n')
if (!fonts) throw new Error(`No letters found in ${dist}/assets: run «vite build» first`)
const styles = `${fonts}\n${fs.readFileSync(path.join(root, 'scripts/static-pages.css'), 'utf8')}`
const stylesPath = `/assets/pages-${createHash('sha256').update(styles).digest('hex').slice(0, 8)}.css`
fs.writeFileSync(path.join(dist, stylesPath), styles)

const pages = []

/** Writes one page in the four languages; «draw» gives the parts that change */
function addPages(address, draw) {
    for (const language of languages) {
        const t = (text) => escape(text[language])
        const place = (other) => `/${other}${address}/`
        const { title, description, trail, body, data } = draw(language, t)
        const url = `${site}${place(language)}`
        const crumbs = [{ name: 'Matella', at: `/${language}/` }, ...trail]
        const structured = [
            ...(data ? [{ '@context': 'https://schema.org', ...data, url, inLanguage: language, isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'Matella', url: `${site}/` } }] : []),
            ...(trail.length > 0 ? [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: `${site}${crumb.at}` })) }] : [])
        ]
        const html = `<!doctype html>
<html lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Matella</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
${languages.map((other) => `<link rel="alternate" hreflang="${other}" href="${site}${place(other)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${address ? `${site}${place('en')}` : `${site}/`}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Matella">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${site}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F6F1E7">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="${stylesPath}">
${structured.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>\n`).join('')}</head>
<body>
<a class="skip" href="#main">${t(texts.skip)}</a>
<header>
<a class="logo" href="/${language}/"><img src="/favicon.svg" alt="" width="40" height="40">Matella</a>
<nav aria-label="${t(texts.languages)}">${languages.map((other) => `<a href="${place(other)}" hreflang="${other}" lang="${other}"${other === language ? ' aria-current="page"' : ''}>${languageNames[other]}</a>`).join('')}</nav>
</header>
<main id="main" tabindex="-1">
${trail.length > 0 ? `<nav class="trail" aria-label="${t(texts.path)}">${crumbs.map((crumb, index) => index === crumbs.length - 1 ? `<span aria-current="page">${escape(crumb.name)}</span>` : `<a href="${crumb.at}">${escape(crumb.name)}</a>`).join('<i aria-hidden="true">/</i>')}</nav>\n` : ''}${body}
</main>
<footer><a href="${escape(linkInLanguage('/', language, ''))}">matella.net</a> · ${t(texts.slogan)}</footer>
</body>
</html>
`
        fs.mkdirSync(path.join(dist, place(language)), { recursive: true })
        fs.writeFileSync(path.join(dist, place(language), 'index.html'), html)
    }
    pages.push(address)
}

const topicList = (links, language) => `<ul class="topics">${links.map(({ address }) => {
    const unit = unitAt.get(address)
    return `<li><a href="/${language}${address}/">${escape(unit.title[language])}</a><p>${rich(unit.tagline[language], language)}</p></li>`
}).join('\n')}</ul>`
const openLink = (address, language, label, className) => `<a${className ? ` class="${className}"` : ''} href="${escape(linkInLanguage(address, language, ''))}">${label}</a>`

// Home of each language: every course with its topics
addPages('', (language, t) => ({
    title: texts.homeTitle[language],
    description: texts.homeText[language],
    trail: [],
    body: `<h1>${t(texts.homeTitle)}</h1>
<p class="lead">${t(texts.homeText)}</p>
<p>${openLink('/', language, t(texts.openSite), 'open')}</p>
${courses.map((course) => `<section>
<h2><a href="/${language}/matematika/${course.id}/">${t(courseTitle(course))}</a></h2>
<ul class="names">${unitLinks.filter((link) => link.course === course).map(({ address }) => `<li><a href="/${language}${address}/">${t(unitAt.get(address).title)}</a></li>`).join('')}</ul>
</section>`).join('\n')}`
}))

for (const course of courses) {
    const links = unitLinks.filter((link) => link.course === course)
    const address = `/matematika/${course.id}`
    addPages(address, (language, t) => ({
        title: coursePageTitle(course, language),
        description: `${links.map((link) => unitAt.get(link.address).title[language]).join(', ')}. ${texts.homeText[language]}`,
        trail: [{ name: courseTitle(course)[language], at: `/${language}${address}/` }],
        body: `<h1>${escape(coursePageTitle(course, language))}</h1>
<p class="lead">${t(texts.homeText)}</p>
<p>${openLink(address, language, t(texts.openSite), 'open')}</p>
<h2>${t(texts.units)}</h2>
${topicList(links, language)}`
    }))

    for (const link of links) {
        const unit = unitAt.get(link.address)
        const lesson = (topic, language, t) => `<article>
<h3>${rich(topic.title[language], language)}</h3>
<p>${rich(topic.goal[language], language)}</p>
${topic.definitions ? `<dl aria-label="${t(texts.definitions)}">${topic.definitions.map(({ term, meaning }) => `<dt>${rich(term[language], language)}</dt><dd>${rich(meaning[language], language)}</dd>`).join('')}</dl>\n` : ''}<p class="idea"><b>${t(texts.keyIdea)}</b> ${rich(topic.takeaway[language], language)}</p>
${topic.mistake ? `<p class="mistake"><b>${t(texts.mistake)}</b> <s>${rich(topic.mistake.wrong[language], language)}</s></p>\n<p class="right"><b>${t(texts.right)}</b> ${rich(topic.mistake.right[language], language)}</p>\n` : ''}<p>${openLink(unitPathFor(link.address, 'learn', topic.id), language, `${t(texts.openLesson)}<span class="hidden">: ${rich(topic.title[language], language)}</span>`)}</p>
</article>`
        addPages(link.address, (language, t) => ({
            title: unitTitle(unit, language),
            description: unitDescription(unit, language),
            trail: [{ name: unit.courseTitle[language], at: `/${language}${address}/` }, { name: unit.title[language], at: `/${language}${link.address}/` }],
            data: { '@type': 'LearningResource', name: `${unit.title[language]} · ${unit.courseTitle[language]}`, description: unitDescription(unit, language), educationalLevel: unit.courseTitle[language] },
            body: `<h1>${t(unit.title)}</h1>
<p class="lead">${rich(unit.tagline[language], language)}</p>
<p>${openLink(link.address, language, t(texts.openUnit), 'open')}</p>
<nav class="sections" aria-label="${t(texts.sections)}">${sections.map((section) => openLink(unitPathFor(link.address, section.id, undefined, 'bank'), language, t(section.label))).join('')}</nav>
${unit.stages.map((stage) => `<section class="${stage.tone}">
<h2>${rich(stage.title[language], language)}</h2>
${unit.topics.filter((topic) => topic.stage === stage.id).map((topic) => lesson(topic, language, t)).join('\n')}
</section>`).join('\n')}
<p>${openLink(link.address, language, t(texts.openUnit), 'open')}</p>
<h2>${t(texts.moreUnits)}</h2>
<ul class="names">${links.filter((other) => other !== link).map((other) => `<li><a href="/${language}${other.address}/">${t(unitAt.get(other.address).title)}</a></li>`).join('')}</ul>`
        }))
    }
}

fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${site}/</loc></url>
${pages.flatMap((address) => languages.map((language) => `<url><loc>${site}/${language}${address}/</loc>${languages.map((other) => `<xhtml:link rel="alternate" hreflang="${other}" href="${site}/${other}${address}/"/>`).join('')}</url>`)).join('\n')}
</urlset>
`)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)

// GitHub Pages shows this one for any address that does not exist
const lost = {
    eu: ['Orri hau ez dago', 'Joan hasierara'],
    es: ['Esta página no existe', 'Ir al inicio'],
    en: ['This page does not exist', 'Go to the home page'],
    ar: ['هذه الصفحة غير موجودة', 'اذهب إلى الصفحة الرئيسية']
}
fs.writeFileSync(path.join(dist, '404.html'), `<!doctype html>
<html lang="eu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${lost.eu[0]} | Matella</title>
<meta name="robots" content="noindex">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="${stylesPath}">
</head>
<body>
<header><a class="logo" href="/"><img src="/favicon.svg" alt="" width="40" height="40">Matella</a></header>
<main>
<h1>${lost.eu[0]}</h1>
<ul class="topics">${languages.map((language) => `<li lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}"><p>${lost[language][0]}</p><a href="${escape(linkInLanguage('/', language, ''))}">${lost[language][1]}</a></li>`).join('\n')}</ul>
</main>
</body>
</html>
`)

console.log(`${pages.length * languages.length} pages, sitemap.xml, robots.txt and 404.html in ${path.relative(process.cwd(), dist) || '.'}`)
