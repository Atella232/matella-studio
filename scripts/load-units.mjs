// The units as plain data for the scripts: bundles the pages of the router with esbuild and asks each one for its unit
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Every V2 unit with its address and, in «extra», what other source files export
 * @param {string} [extra] lines of TypeScript with paths from the root: "export { courses } from './src/data/courses'"
 */
export async function loadUnits(extra = '') {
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

    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'matella-units-'))
    try {
        const outfile = path.join(temporary, 'units.cjs')
        await build({
            stdin: {
                contents: [
                    ...routes.map(({ folder, name }, index) => `import { ${name} as Page${index} } from './src/pages/${folder}'`),
                    `export const pages = [${routes.map(({ address }, index) => `[${JSON.stringify(address)}, Page${index}]`).join(', ')}] as const`,
                    extra
                ].join('\n'),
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
        const { pages: bundled, ...rest } = createRequire(import.meta.url)(outfile)
        // Each page is a component without hooks that returns <UnitPage unit={…} />: calling it gives the unit
        return { units: bundled.map(([address, Page]) => ({ address, unit: Page().props.unit })), extra: rest }
    } finally {
        fs.rmSync(temporary, { recursive: true, force: true })
    }
}
