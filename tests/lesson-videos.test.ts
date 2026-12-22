import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { stageVideo, stageVideos } from '../src/features/unit-v2/videos.ts'
import { unitV2Paths } from '../src/features/unit-v2/paths.ts'

const root = path.resolve(import.meta.dirname, '..')
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')
/** Where each unit with videos writes its stages */
const stageFiles: Record<string, string> = {
    '/matematika/dbh2/numeros-enteros': 'src/pages/dbh2-zenbaki-osoak/lessons.tsx',
    '/matematika/dbh2/divisibilidad': 'src/pages/dbh2-zatigarritasuna/lessons.tsx',
    '/matematika/dbh2/zatikiak': 'src/pages/dbh2-zatikiak-prototype/content.ts'
}
const videos = Object.entries(stageVideos).flatMap(([address, stages]) => Object.entries(stages)
    .flatMap(([stage, languages]) => Object.entries(languages).map(([language, video]) => ({ address, stage, language, video }))))

test('Every video belongs to a stage that exists, in the order of the unit', () => {
    for (const [address, stages] of Object.entries(stageVideos)) {
        assert.ok(unitV2Paths.includes(address), address)
        // The list of stages ends at the first bracket that closes at the start of a line
        const list = read(stageFiles[address]).match(/tages: \w*Stage\[\] = \[([\s\S]*?)\n\]/)?.[1] ?? ''
        const ids = [...list.matchAll(/^(?: {4}\{ | {8})id: '([\w-]+)'/gm)].map((match) => match[1])
        assert.deepEqual(Object.keys(stages), ids, address)
    }
})

test('Every video has its own YouTube id, its length and a light cover', () => {
    assert.equal(videos.length, 15)
    assert.equal(new Set(videos.map(({ video }) => video.id)).size, videos.length)
    for (const { address, stage, video } of videos) {
        assert.match(video.id, /^[\w-]{11}$/, `${address} ${stage}`)
        assert.match(video.length, /^\d:[0-5]\d$/)
        const cover = path.join(root, 'public/bideoak', `${video.cover}.webp`)
        assert.ok(fs.existsSync(cover), video.cover)
        assert.ok(fs.statSync(cover).size < 20_000, video.cover)
        // A suffix is never written next to a number in Basque
        assert.doesNotMatch(video.title, /\d[a-z]/i)
    }
    assert.equal(fs.readdirSync(path.join(root, 'public/bideoak')).filter((file) => file.endsWith('.webp')).length, videos.length)
})

test('A video shows only in the language it speaks', () => {
    assert.equal(stageVideo('/matematika/dbh2/zatikiak', 'meaning', 'eu')?.id, 'Kvw99FMNJl4')
    for (const language of ['es', 'en', 'ar'] as const) assert.equal(stageVideo('/matematika/dbh2/zatikiak', 'meaning', language), undefined)
    assert.equal(stageVideo('/matematika/dbh1/zatikiak', 'meaning', 'eu'), undefined)
})

test('YouTube is asked for nothing until the video is pressed, and the privacy notice says so', () => {
    const component = read('src/features/unit-v2/LessonVideo.tsx')
    assert.match(component, /if \(playing\)[\s\S]*youtube-nocookie\.com/)
    // Neither the page nor any other file names YouTube's servers
    assert.doesNotMatch(read('index.html'), /youtube|ytimg/)
    assert.equal(read('src/pages/LegalPages/index.tsx').match(/YouTube \(Google\)|YouTube ‏\(Google\)|YouTubek \(Google\)/g)?.length, 4)
})
