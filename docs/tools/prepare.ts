// Fetches every release of the catalog, validates it with the reference
// tooling, and writes what the site needs: `.generated/systems.json` and the
// ZIP files of `public/downloads/`. A finding stops the build.
//
// The tooling and the specification are checkouts beside this repository, or
// the folders of TYPEDMARK_TOOLING and TYPEDMARK_SPECIFICATION.
//
// `--check` validates only and writes nothing.

import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { zipSync, type Zippable } from 'fflate'
import { parse } from 'yaml'
import type { NoteType, SystemPage, View } from '../src/lib/systems.ts'
import { bySystem, descriptorFindings, policyFindings, shapeFindings, slugOf, type Catalog, type CatalogEntry } from './catalog.ts'
import { fieldOf, isData, type Data } from './fields.ts'

const DOCS = resolve(import.meta.dir, '..')
const ROOT = resolve(DOCS, '..')
const BESIDE = resolve(ROOT, '..')
const TOOLING = resolve(process.env['TYPEDMARK_TOOLING'] ?? join(BESIDE, 'TypedMark'))
const SPECIFICATION = resolve(process.env['TYPEDMARK_SPECIFICATION'] ?? join(BESIDE, 'TypedMarkSpecification'))
const SCHEMAS = join(SPECIFICATION, 'schema', 'json-schema')
const CACHE = join(DOCS, '.cache')
const GENERATED = join(DOCS, '.generated')
const DOWNLOADS = join(DOCS, 'public', 'downloads')

/** The systems to learn from: the site lists them apart. */
const LEARN = new Set(['@developassion/typedmark-example'])

async function run(command: string[], cwd: string, accept: readonly number[] = [0]): Promise<string> {
    const child = Bun.spawn(command, { cwd, stdout: 'pipe', stderr: 'pipe', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
    const [out, error, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
    if (!accept.includes(code)) throw new Error(`${command.join(' ')}\nexit ${code}\n${error || out}`)
    return out
}
const typedmark = (...parts: string[]): Promise<string> =>
    run([process.execPath, join(TOOLING, 'src', 'cli.ts'), ...parts, '--schemas', SCHEMAS], TOOLING, [0, 1])

/** The files of a folder, with `/` in the paths. A link could leave the folder, so it is refused. */
function filesOf(folder: string, base = ''): string[] {
    return readdirSync(join(folder, base))
        .sort()
        .filter((name) => name !== '.git')
        .flatMap((name) => {
            const path = base === '' ? name : `${base}/${name}`
            const stat = lstatSync(join(folder, path))
            if (stat.isSymbolicLink()) throw new Error(`${path}: a system must not hold a symbolic link`)
            return stat.isDirectory() ? filesOf(folder, path) : [path]
        })
}

function frontmatter(file: string): Data {
    const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(readFileSync(file, 'utf8'))
    if (match === null) throw new Error(`${file}: no frontmatter`)
    return parse(match[1] ?? '') as Data
}

/** One ZIP file with one folder in it. The fixed date makes equal content give equal bytes. */
function zip(folder: string, root: string, target: string): void {
    const content: Zippable = {}
    for (const path of filesOf(folder)) content[`${root}/${path}`] = readFileSync(join(folder, path))
    writeFileSync(target, zipSync(content, { level: 9, mtime: new Date(2026, 0, 1) }))
}

async function fetchRelease(entry: CatalogEntry): Promise<{ root: string; folder: string }> {
    const root = mkdtempSync(join(CACHE, `${slugOf(entry.name)}-`))
    await run(['git', 'init', '--quiet'], root)
    await run(['git', 'config', 'core.autocrlf', 'false'], root)
    await run(['git', 'config', 'core.symlinks', 'true'], root)
    // `refs/tags/`: a branch with the same name does not count as a release.
    await run(['git', 'fetch', '--quiet', '--depth', '1', entry.source.repository ?? '', `refs/tags/${entry.source.ref ?? ''}`], root)
    await run(['git', 'checkout', '--quiet', '--detach', 'FETCH_HEAD'], root)
    return { root, folder: join(root, entry.source.path ?? '') }
}

function assertValid(report: string, what: string): void {
    const result = JSON.parse(report) as { valid?: boolean; evaluation?: string; results?: unknown[] }
    if (result.valid !== true || result.evaluation !== 'complete' || result.results?.length !== 0) {
        throw new Error(`${what} does not validate:\n${report}`)
    }
}

async function noteType(collection: string, name: string): Promise<NoteType> {
    const schema = JSON.parse(await typedmark('effective-schema', collection, name)) as Data
    if (!isData(schema['fields'])) throw new Error(`${name}: the effective schema has no fields`)
    // Every note has the core fields (id, aliases, ...): the page shows the ones that the system declares.
    const own = Object.entries(schema['fields']).flatMap(([field, value]): [string, Data][] =>
        isData(value) && isData(value['definition']) && !(isData(value['origin']) && value['origin']['kind'] === 'core')
            ? [[field, value['definition']]]
            : []
    )
    const storage = isData(schema['storage']) ? schema['storage'] : {}
    const storedAs = [storage['folder_pattern'], storage['note_name_pattern']].filter((part) => typeof part === 'string' && part !== '').join('/')
    const headings = isData(schema['headings']) && Array.isArray(schema['headings']['required_h2']) ? schema['headings']['required_h2'] : []
    const label = typeof schema['label'] === 'string' && schema['label'] !== name ? schema['label'] : name.charAt(0).toUpperCase() + name.slice(1).replaceAll('_', ' ')
    return {
        name,
        label,
        ...(typeof schema['description'] === 'string' ? { description: schema['description'] } : {}),
        storedAs,
        fields: own.map(([field, definition]) => fieldOf(field, definition, storedAs)),
        sections: headings.map((heading) => (isData(heading) ? String(heading['text']) : String(heading)))
    }
}

async function viewOf(collection: string, id: string): Promise<View> {
    const [json, text] = await Promise.all([typedmark('view', collection, id, '--format', 'json'), typedmark('view', collection, id)])
    const view = JSON.parse(json) as Omit<View, 'id' | 'text' | 'description'>
    const { description } = frontmatter(join(collection, '.typedmark', 'views', `${id}.md`))
    return { ...view, id, text, ...(typeof description === 'string' ? { description } : {}) }
}

/** The names of the artifacts of one kind. */
const artifacts = (system: string, kind: string): string[] => {
    const folder = join(system, '.typedmark', kind)
    return existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.md')).sort().map((file) => file.slice(0, -3)) : []
}

async function checkRelease(entry: CatalogEntry): Promise<{ root: string; folder: string; descriptor: Data }> {
    const { root, folder } = await fetchRelease(entry)
    filesOf(folder)
    const descriptor = frontmatter(join(folder, 'typedmark.md'))
    const findings = descriptorFindings(entry, descriptor)
    if (findings.length > 0) throw new Error(findings.join('\n'))
    assertValid(await typedmark('validate', folder, '--mode', 'system_definition'), `${entry.name}@${entry.version}`)
    return { root, folder, descriptor }
}

async function prepare(entries: readonly CatalogEntry[], checkOnly: boolean): Promise<SystemPage | undefined> {
    const [checked] = await Promise.all(entries.map(checkRelease))
    const [entry] = entries
    if (checkOnly || checked === undefined || entry === undefined) return undefined
    const { root, folder, descriptor } = checked
    const slug = slugOf(entry.name)

    const ready = join(mkdtempSync(join(CACHE, `${slug}-ready-`)), slug)
    const created = JSON.parse(await typedmark('instantiate', folder, ready, '--name', slug)) as { created_paths?: string[] }
    // The license travels with both files, also when only the repository holds it.
    const license = [join(folder, 'LICENSE'), join(root, 'LICENSE')].find((file) => existsSync(file))
    if (license !== undefined) {
        const licenses = join(ready, '.typedmark', 'licenses', ...entry.name.split('/'))
        mkdirSync(licenses, { recursive: true })
        writeFileSync(join(licenses, 'LICENSE'), readFileSync(license))
        if (!existsSync(join(folder, 'LICENSE'))) writeFileSync(join(folder, 'LICENSE'), readFileSync(license))
    }
    assertValid(await typedmark('validate', ready, '--mode', 'instantiated_collection'), `The collection of ${entry.name}@${entry.version}`)

    const names = artifacts(folder, 'schemas').filter((name) => frontmatter(join(folder, '.typedmark', 'schemas', `${name}.md`))['abstract'] !== true)
    const [types, views] = await Promise.all([
        Promise.all(names.map((name) => noteType(ready, name))),
        Promise.all(artifacts(ready, 'views').map((id) => viewOf(ready, id)))
    ])
    const readyName = `${slug}-${entry.version}.zip`
    const sourceName = `${slug}-${entry.version}-source.zip`
    zip(ready, slug, join(DOWNLOADS, readyName))
    zip(folder, `${slug}-${entry.version}-source`, join(DOWNLOADS, sourceName))
    const text = (key: string): string | undefined => (typeof descriptor[key] === 'string' ? descriptor[key] : undefined)
    const list = (key: string): string[] => (Array.isArray(descriptor[key]) ? descriptor[key].map(String) : [])
    const publisher = isData(descriptor['publisher']) ? String(descriptor['publisher']['name']) : undefined
    const declaredLicense = text('license')
    return {
        slug,
        name: entry.name,
        label: text('label') ?? slug,
        version: entry.version,
        specification: String(descriptor['specification_version']),
        description: text('description') ?? '',
        ...(declaredLicense === undefined ? {} : { license: declaredLicense }),
        ...(publisher === undefined ? {} : { publisher }),
        keywords: list('keywords'),
        audiences: list('audiences'),
        learn: LEARN.has(entry.name),
        repository: entry.source.repository ?? '',
        ref: entry.source.ref ?? '',
        path: entry.source.path ?? '',
        types,
        views,
        notes: (created.created_paths ?? [])
            .filter((path) => path.endsWith('.md') && path !== 'typedmark.md')
            .map((path) => ({ path, text: readFileSync(join(ready, path), 'utf8') })),
        downloads: { ready: readyName, source: sourceName },
        releases: entries.map(({ version, source }) => ({
            version,
            href: `${source.repository ?? ''}/tree/${source.ref ?? ''}${source.path === undefined ? '' : `/${source.path.split('/').map(encodeURIComponent).join('/')}`}`
        }))
    }
}

const checkOnly = process.argv.includes('--check')
for (const folder of [TOOLING, SCHEMAS]) {
    if (!existsSync(folder)) throw new Error(`${folder} does not exist: check out TypedMark and TypedMarkSpecification beside this repository`)
}
const raw: unknown = JSON.parse(readFileSync(join(ROOT, 'marketplace.json'), 'utf8'))
const shape = shapeFindings(raw, SCHEMAS)
const findings = shape.length > 0 ? shape : policyFindings(raw as Catalog)
if (findings.length > 0) {
    console.error(findings.join('\n'))
    process.exit(1)
}
rmSync(CACHE, { recursive: true, force: true })
mkdirSync(CACHE, { recursive: true })
if (!checkOnly) {
    rmSync(DOWNLOADS, { recursive: true, force: true })
    mkdirSync(DOWNLOADS, { recursive: true })
    mkdirSync(GENERATED, { recursive: true })
}
const results = await Promise.allSettled(bySystem(raw as Catalog).map((entries) => prepare(entries, checkOnly)))
const failed = results.filter((result) => result.status === 'rejected')
if (failed.length > 0) {
    for (const { reason } of failed) console.error(reason instanceof Error ? reason.message : reason)
    process.exit(1)
}
if (!checkOnly) {
    const systems = results.flatMap((result) => (result.status === 'fulfilled' && result.value !== undefined ? [result.value] : []))
    writeFileSync(join(GENERATED, 'systems.json'), `${JSON.stringify(systems, null, 2)}\n`)
}
rmSync(CACHE, { recursive: true, force: true })
console.log(`${(raw as Catalog).systems.length} releases checked${checkOnly ? '' : ', site data written'}`)
