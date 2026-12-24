// The built site: every page, every link inside it, and the ZIP files.
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { unzipSync } from 'fflate'
import systems from '../.generated/systems.json'
import { BASE, INDEXABLE } from '../src/site.ts'

const DIST = resolve(import.meta.dir, '../dist')
const pages = readdirSync(DIST, { recursive: true }).map(String).filter((file) => file.endsWith('.html')).map((file) => file.replaceAll('\\', '/'))
const html = new Map(pages.map((page) => [page, readFileSync(join(DIST, page), 'utf8')]))

/** The file that GitHub Pages serves for a path of the site. */
function fileOf(path: string): string {
    const local = decodeURI(path.slice(BASE.length)).replace(/^\//u, '')
    return local === '' || local.endsWith('/') ? `${local}index.html` : local
}

test('has every page', () => {
    const expected = ['404.html', 'combine/index.html', 'index.html', 'propose/index.html', ...systems.map(({ slug }) => `systems/${slug}/index.html`)]
    expect(pages.toSorted()).toEqual(expected.toSorted())
})

describe.each(pages)('%s', (page) => {
    const text = html.get(page) ?? ''
    test('asks search engines to stay away until the launch (issue 6)', () => {
        expect(text.includes('<meta name="robots" content="noindex">')).toBe(!INDEXABLE)
    })
    test('has one h1, a title and a description', () => {
        expect(text.match(/<h1[\s>]/gu)).toHaveLength(1)
        expect(text).toMatch(/<title>[^<]+ \| TypedMark Systems<\/title>/u)
        expect(text).toMatch(/<meta name="description" content="[^"]+">/u)
    })
    // Astro drops this link without an error when the path of the folder has the wrong case (`C:\\WKS` for `C:\\wks`).
    test('links its style sheet', () => {
        expect(text).toMatch(/<link rel="stylesheet" href="[^"]+\.css">/u)
    })
    test('every link and file inside the site exists', () => {
        const broken: string[] = []
        for (const [, address = ''] of text.matchAll(/\s(?:href|src)="([^"]+)"/gu)) {
            if (/^https?:/u.test(address)) continue
            const [path = '', anchor] = address.split('#')
            const target = path === '' ? page : path === BASE || path.startsWith(`${BASE}/`) ? fileOf(path) : undefined
            if (target === undefined || !existsSync(join(DIST, target)) || !statSync(join(DIST, target)).isFile()) broken.push(address)
            else if (anchor !== undefined && !(html.get(target) ?? '').includes(`id="${anchor}"`)) broken.push(address)
        }
        expect(broken).toEqual([])
    })
    test('has no duplicate id', () => {
        const ids = [...text.matchAll(/\sid="([^"]+)"/gu)].map(([, id]) => id)
        expect(ids).toEqual([...new Set(ids)])
    })
})

test('the cover image is there', () => {
    expect(existsSync(join(DIST, 'images/cover.png'))).toBe(true)
})

describe.each(systems)('the files of $name', ({ slug, version, downloads, notes, types }) => {
    const read = (file: string): Record<string, Uint8Array> => unzipSync(readFileSync(join(DIST, 'downloads', file)))
    test('the collection holds the sample notes and no release data', () => {
        const files = read(downloads.ready)
        expect(Object.keys(files)).toEqual(expect.arrayContaining(notes.map(({ path }) => `${slug}/${path}`)))
        const config = new TextDecoder().decode(files[`${slug}/typedmark.md`])
        expect(config).toContain(slug)
        expect(config).not.toContain('scaffold:')
    })
    test('the source holds the system at its version', () => {
        const root = `${slug}-${version}-source`
        const files = read(downloads.source)
        expect(new TextDecoder().decode(files[`${root}/typedmark.md`])).toContain(`version: ${version}`)
        expect(Object.keys(files).some((path) => path.includes('/.git/'))).toBe(false)
    })
    test('every note type of a system shows its fields', () => {
        expect(types.length).toBeGreaterThan(0)
        for (const type of types) expect(type.fields.length).toBeGreaterThan(0)
    })
})
