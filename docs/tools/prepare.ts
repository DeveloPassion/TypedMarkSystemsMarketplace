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
import { bySystem, descriptorFindings, policyFindings, shapeFindings, slugOf, sourceLink, type Catalog, type CatalogEntry } from './catalog.ts'
import { fieldOf, isData, storageOf, type Data } from './fields.ts'

const DOCS = resolve(import.meta.dir, '..')
const ROOT = resolve(DOCS, '..')
const BESIDE = resolve(ROOT, '..')
const TOOLING = resolve(process.env['TYPEDMARK_TOOLING'] ?? join(BESIDE, 'TypedMark'))
const SPECIFICATION = resolve(process.env['TYPEDMARK_SPECIFICATION'] ?? join(BESIDE, 'TypedMarkSpecification'))
const SCHEMAS = join(SPECIFICATION, 'schema', 'json-schema')
const CACHE = join(DOCS, '.cache')
const GENERATED = join(DOCS, '.generated')
const DOWNLOADS = join(DOCS, 'public', 'downloads')

/** The names of license files, as the tooling reads them. */
const LICENSES = ['license', 'licence', 'notice', 'copying', 'copyright', 'authors', 'attribution']
const isLicense = (name: string): boolean => /^(?:licen[cs]es?|notices?|copying|copyright|authors|attribution)(?:$|[._-])/iu.test(name)
const licensesIn = (folder: string): string[] => readdirSync(folder).filter((name) => isLicense(name) && lstatSync(join(folder, name)).isFile())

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

/** The files and the empty folders (`name/`) of a folder. */
function filesOf(folder: string, base = ''): string[] {
    return readdirSync(join(folder, base))
        .sort()
        .filter((name) => name !== '.git')
        .flatMap((name) => {
            const path = base === '' ? name : `${base}/${name}`
            if (!lstatSync(join(folder, path)).isDirectory()) return [path]
            const inside = filesOf(folder, path)
            // An empty folder of the scaffold keeps its place in the ZIP file.
            return inside.length === 0 ? [`${path}/`] : inside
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
    for (const path of filesOf(folder)) content[`${root}/${path}`] = path.endsWith('/') ? new Uint8Array(0) : readFileSync(join(folder, path))
    writeFileSync(target, zipSync(content, { level: 9, mtime: new Date(2026, 0, 1) }))
}

async function fetchRelease(entry: CatalogEntry): Promise<{ root: string; folder: string }> {
    const root = mkdtempSync(join(CACHE, `${slugOf(entry.name)}-`))
    await run(['git', 'init', '--quiet'], root)
    await run(['git', 'config', 'core.autocrlf', 'false'], root)
    // Git writes a symbolic link as a text file, so nothing here can read a file outside the clone.
    await run(['git', 'config', 'core.symlinks', 'false'], root)
    // `refs/tags/`: a branch with the same name does not count as a release.
    await run(['git', 'fetch', '--quiet', '--depth', '1', entry.source.repository ?? '', `refs/tags/${entry.source.ref ?? ''}`], root)
    await run(['git', 'checkout', '--quiet', '--detach', 'FETCH_HEAD'], root)
    const path = entry.source.path ?? '.'
    const links = (await run(['git', 'ls-files', '--stage', '--', path, ...LICENSES.map((name) => `:(icase,glob)${name}*`)], root)).split('\n').filter((line) => /^1[26]0000 /u.test(line))
    if (links.length > 0) throw new Error(`${entry.name}@${entry.version}: symbolic links and submodules are not allowed\n${links.join('\n')}`)
    return { root, folder: join(root, path) }
}

function assertValid(report: string, what: string): void {
    const result = JSON.parse(report) as { valid?: boolean; evaluation?: string; results?: unknown[] }
    if (result.valid !== true || result.evaluation !== 'complete' || result.results?.length !== 0) {
        throw new Error(`${what} does not validate:\n${report}`)
    }
}

async function noteType(collection: string, name: string, vocabularies: Data): Promise<NoteType> {
    const schema = JSON.parse(await typedmark('effective-schema', collection, name)) as Data
    if (!isData(schema['fields'])) throw new Error(`${name}: the effective schema has no fields`)
    // Every note has the core fields (id, aliases, ...): the page shows the ones that the system declares.
    const own = Object.entries(schema['fields']).flatMap(([field, value]): [string, Data][] =>
        isData(value) && isData(value['definition']) && !(isData(value['origin']) && value['origin']['kind'] === 'core')
            ? [[field, value['definition']]]
            : []
    )
    const storage = storageOf(isData(schema['storage']) ? schema['storage'] : {})
    const headings = isData(schema['headings']) && Array.isArray(schema['headings']['required_h2']) ? schema['headings']['required_h2'] : []
    const label = typeof schema['label'] === 'string' && schema['label'] !== name ? schema['label'] : name.charAt(0).toUpperCase() + name.slice(1).replaceAll('_', ' ')
    return {
        name,
        label,
        ...(typeof schema['description'] === 'string' ? { description: schema['description'] } : {}),
        storedAs: [storage.folder, storage.name].filter((part) => part !== '').join('/'),
        fields: own.map(([field, definition]) => fieldOf(field, definition, storage, vocabularies)),
        sections: headings.map((heading) => (isData(heading) ? String(heading['text']) : String(heading)))
    }
}

async function viewOf(collection: string, metadata: string, id: string): Promise<View> {
    const [json, text] = await Promise.all([typedmark('view', collection, id, '--format', 'json'), typedmark('view', collection, id)])
    const view = JSON.parse(json) as Omit<View, 'id' | 'text' | 'description'>
    const { description } = frontmatter(join(collection, metadata, 'views', `${id}.md`))
    return { ...view, id, text, ...(typeof description === 'string' ? { description } : {}) }
}

/** The names of the artifacts of one kind. */
const artifacts = (system: string, metadata: string, kind: string): string[] => {
    const folder = join(system, metadata, kind)
    return existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.md')).sort().map((file) => file.slice(0, -3)) : []
}

async function checkRelease(entry: CatalogEntry): Promise<{ root: string; folder: string; descriptor: Data }> {
    const { root, folder } = await fetchRelease(entry)
    const descriptor = frontmatter(join(folder, 'typedmark.md'))
    const findings = descriptorFindings(entry, descriptor)
    if (findings.length > 0) throw new Error(findings.join('\n'))
    assertValid(await typedmark('validate', folder, '--mode', 'system_definition'), `${entry.name}@${entry.version}`)
    return { root, folder, descriptor }
}

async function prepare(entries: readonly CatalogEntry[], checkOnly: boolean): Promise<{ page: SystemPage; folder: string } | undefined> {
    const [checked] = await Promise.all(entries.map(checkRelease))
    const [entry] = entries
    if (checkOnly || checked === undefined || entry === undefined) return undefined
    const { root, folder, descriptor } = checked
    const slug = slugOf(entry.name)
    const metadata = typeof descriptor['metadata_directory'] === 'string' ? descriptor['metadata_directory'] : '.typedmark'

    const ready = join(mkdtempSync(join(CACHE, `${slug}-ready-`)), slug)
    const created = JSON.parse(await typedmark('instantiate', folder, ready, '--name', slug)) as { created_paths?: string[] }
    // The licenses travel with both files, also when only the repository holds them.
    const own = licensesIn(folder)
    const inherited = root === folder ? [] : licensesIn(root).filter((name) => !own.some((file) => file.toLowerCase() === name.toLowerCase()))
    for (const name of inherited) writeFileSync(join(folder, name), readFileSync(join(root, name)))
    const licenses = join(ready, metadata, 'licenses', ...entry.name.split('/'))
    for (const name of [...own, ...inherited]) {
        mkdirSync(licenses, { recursive: true })
        writeFileSync(join(licenses, name), readFileSync(join(folder, name)))
    }
    assertValid(await typedmark('validate', ready, '--mode', 'instantiated_collection'), `The collection of ${entry.name}@${entry.version}`)

    const concrete = artifacts(folder, metadata, 'schemas').filter((name) => frontmatter(join(folder, metadata, 'schemas', `${name}.md`))['abstract'] !== true)
    const [types, views] = await Promise.all([
        Promise.all(concrete.map((name) => noteType(ready, name, isData(descriptor['vocabularies']) ? descriptor['vocabularies'] : {}))),
        Promise.all(artifacts(ready, metadata, 'views').map((id) => viewOf(ready, metadata, id)))
    ])
    const readyName = `${slug}-${entry.version}.zip`
    const sourceName = `${slug}-${entry.version}-source.zip`
    zip(ready, slug, join(DOWNLOADS, readyName))
    zip(folder, `${slug}-${entry.version}-source`, join(DOWNLOADS, sourceName))
    const text = (key: string): string | undefined => (typeof descriptor[key] === 'string' ? descriptor[key] : undefined)
    const list = (key: string): string[] => (Array.isArray(descriptor[key]) ? descriptor[key].map(String) : [])
    const publisher = isData(descriptor['publisher']) ? String(descriptor['publisher']['name']) : undefined
    const declaredLicense = text('license')
    const page: SystemPage = {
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
        releases: entries.map((release) => ({
            version: release.version,
            href: sourceLink(release)
        }))
    }
    return { page, folder }
}

/**
 * The systems that the Combine page starts with: each one that composes with
 * the ones before it. Two valid systems can disagree, for example on a time zone (SCE-54).
 */
async function workTogether(systems: readonly { page: SystemPage; folder: string }[]): Promise<string[]> {
    const chosen: { page: SystemPage; folder: string }[] = []
    for (const [index, system] of systems.entries()) {
        const next = [...chosen, system]
        const target = join(CACHE, `combined-${index}`)
        if (next.length > 1) await typedmark('compose', target, '--name', 'combined', '--description', 'Check', ...next.flatMap(({ folder }) => ['--source', folder]))
        if (next.length === 1 || existsSync(join(target, 'typedmark.md'))) chosen.push(system)
    }
    return chosen.map(({ page }) => page.slug)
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
    writeFileSync(join(GENERATED, 'systems.json'), `${JSON.stringify(systems.map(({ page }) => page), null, 2)}\n`)
    writeFileSync(join(GENERATED, 'combine.json'), `${JSON.stringify(await workTogether(systems))}\n`)
}
rmSync(CACHE, { recursive: true, force: true })
console.log(`${(raw as Catalog).systems.length} releases checked${checkOnly ? '' : ', site data written'}`)
