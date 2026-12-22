// Index of every V2 unit, taken from the units themselves: what the home page, the topic cards and the search
// need to know without downloading the units (each one weighs around 200 KB).
//   node scripts/unit-index.mjs           writes src/data/unitIndex.json and src/data/lessons/<language>.json
//   node scripts/unit-index.mjs --check   only says whether they are up to date (tests/unit-index.test.ts runs it)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const languages = ['eu', 'es', 'en', 'ar']
const router = fs.readFileSync(path.join(root, 'src/router/index.tsx'), 'utf8')

// The router says which component draws each address, and from which folder it comes
const pages = new Map([...router.matchAll(/const (\w+) = lazy\(\(\) => import\('\.\.\/pages\/([^']+)'\)\.then\(\(module\) => \(\{ default: module\.(\w+) \}\)\)\)/g)]
    .map(([, component, folder, name]) => [component, { folder, name }]))
const routes = [...router.matchAll(/path: '(matematika\/[^':]+)\/\*',\s*element: <(\w+) \/>/g)]
    .map(([, address, component]) => {
        const page = pages.get(component)
        if (!page) throw new Error(`${component} has no lazy import in the router`)
        return { address: `/${address}`, ...page }
    })

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'matella-index-'))
let units
try {
    const outfile = path.join(temporary, 'units.cjs')
    await build({
        stdin: {
            contents: routes.map(({ address, folder, name }, index) => `import { ${name} as Page${index} } from './src/pages/${folder}'\nexport const unit${index} = [${JSON.stringify(address)}, Page${index}]`).join('\n'),
            resolveDir: root,
            loader: 'ts'
        },
        bundle: true,
        platform: 'node',
        format: 'cjs',
        jsx: 'automatic',
        outfile,
        logLevel: 'error',
        define: { 'import.meta.env': '{"BASE_URL":"/"}' },
        loader: { '.css': 'empty', '.woff2': 'empty', '.woff': 'empty', '.ttf': 'empty', '.svg': 'empty', '.png': 'empty' }
    })
    // Each page is a component without hooks that returns <UnitPage unit={…} />: calling it gives the unit
    units = Object.values(createRequire(import.meta.url)(outfile)).map(([address, Page]) => ({ address, unit: Page().props.unit }))
} finally {
    fs.rmSync(temporary, { recursive: true, force: true })
}

/** 1, 2, 3, 7 → '1-3,7' */
function ranges(ids) {
    const sorted = [...new Set(ids)].sort((a, b) => a - b)
    const groups = []
    for (const id of sorted) {
        const last = groups.at(-1)
        if (last && last[1] === id - 1) last[1] = id
        else groups.push([id, id])
    }
    return groups.map(([from, to]) => from === to ? `${from}` : `${from}-${to}`).join(',')
}

const size = (list) => list?.length ?? 0
units.sort((a, b) => a.address < b.address ? -1 : 1)

const index = Object.fromEntries(units.map(({ address, unit }) => [address, {
    prefix: unit.storagePrefix,
    // Goals other than lessons, games and lab: diagnostic, guided practice, exercise bank and challenges
    other: size(unit.diagnostic) + size(unit.guidedPractice) + (unit.exerciseBank ?? []).reduce((total, section) => total + section.items.length, 0) + size(unit.challenges),
    games: ranges(unit.games?.progressIds ?? []),
    lab: ranges(unit.lab?.progressIds ?? []),
    lessons: unit.topics.map((topic) => topic.id).join(' ')
}]))

/** Per lesson: its title and, after it, the words of its vocabulary and definitions, only for the search */
const lessonsIn = (language) => Object.fromEntries(units.map(({ address, unit }) => [address, unit.topics.map((topic) => {
    const title = topic.title[language]
    const words = [...(topic.vocabulary ?? []), ...(topic.definitions ?? []).map((definition) => definition.term)]
        .map((word) => typeof word === 'string' ? word : word[language])
        .filter((word) => !/[$\\]/.test(word) && word !== title)
    return [title, [...new Set(words)].join(', ')]
})]))

// One unit per line in the index and one lesson per line in the texts, so changes read well in git
const write = (data, line) => `{\n${Object.entries(data).map(([key, value]) => `${JSON.stringify(key)}: ${line(value)}`).join(',\n')}\n}\n`
const files = new Map([
    ['src/data/unitIndex.json', write(index, (unit) => JSON.stringify(unit))],
    ...languages.map((language) => [`src/data/lessons/${language}.json`, write(lessonsIn(language), (lessons) => `[\n${lessons.map((lesson) => JSON.stringify(lesson)).join(',\n')}\n]`)])
])

const stale = [...files].filter(([file, text]) => !fs.existsSync(path.join(root, file)) || fs.readFileSync(path.join(root, file), 'utf8') !== text).map(([file]) => file)
if (process.argv.includes('--check')) {
    if (stale.length > 0) {
        console.error(`Out of date: ${stale.join(', ')}. Run «npm run index» and commit the result.`)
        process.exit(1)
    }
} else {
    for (const file of stale) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
        fs.writeFileSync(path.join(root, file), files.get(file))
    }
}
console.log(`${units.length} units, ${units.reduce((total, { unit }) => total + unit.topics.length, 0)} lessons${stale.length > 0 ? `; written: ${stale.join(', ')}` : '; up to date'}`)
