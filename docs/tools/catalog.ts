// The rules of the catalog: the JSON Schema of the specification, the rules
// that a schema cannot express (SCE-34, SCE-35, SCE-38), and the policy of
// this marketplace (https, a tag, safe characters: the site prints these
// values in shell commands).

import { Ajv2020 } from 'ajv/dist/2020.js'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface CatalogEntry {
    readonly name: string
    readonly version: string
    readonly label?: string
    readonly description?: string
    readonly keywords?: readonly string[]
    readonly audiences?: readonly string[]
    readonly publisher?: { readonly name: string }
    readonly license?: string
    readonly source: { readonly path?: string; readonly repository?: string; readonly ref?: string }
}

export interface Catalog {
    readonly specification_version: string
    readonly label?: string
    readonly description?: string
    readonly systems: readonly CatalogEntry[]
}

/** The name of a system without its scope: the address of its page. */
export const slugOf = (name: string): string => name.slice(name.lastIndexOf('/') + 1)

export function shapeFindings(catalog: unknown, schemaDirectory: string): string[] {
    const read = (file: string): object => JSON.parse(readFileSync(join(schemaDirectory, file), 'utf8')) as object
    const ajv = new Ajv2020({ allErrors: true, strict: false })
    ajv.addSchema(read('defs.schema.json'))
    const validate = ajv.compile(read('marketplace.schema.json'))
    if (validate(catalog)) return []
    return (validate.errors ?? []).map((error) => `marketplace.json${error.instancePath}: ${error.message ?? 'invalid'}`)
}

export function policyFindings(catalog: Catalog): string[] {
    const findings: string[] = []
    const releases = new Set<string>()
    const names = new Map<string, string>()
    for (const { name, version, source } of catalog.systems) {
        const release = `${name}@${version}`
        if (releases.has(release)) findings.push(`${release}: listed twice (SCE-34)`)
        releases.add(release)
        const slug = slugOf(name)
        const owner = names.get(slug)
        if (owner !== undefined && owner !== name) findings.push(`${release}: ${owner} already has the page address "${slug}"`)
        names.set(slug, name)
        if (source.repository === undefined || !/^https:\/\/[A-Za-z0-9][\w.-]*(?:\/[\w.-]+)+$/u.test(source.repository)) {
            findings.push(`${release}: source.repository must be a plain https address`)
        }
        if (source.ref === undefined || !/^[A-Za-z0-9][\w./-]*$/u.test(source.ref) || source.ref.includes('..')) {
            findings.push(`${release}: source.ref must name a tag`)
        }
        if (source.path !== undefined && !/^[A-Za-z0-9][\w ./-]*$/u.test(source.path)) {
            findings.push(`${release}: source.path has a character that is not allowed`)
        }
    }
    return findings
}

/** The fields of an entry that differ from the `typedmark.md` of its system. */
export function descriptorFindings(entry: CatalogEntry, descriptor: Readonly<Record<string, unknown>>): string[] {
    const release = `${entry.name}@${entry.version}`
    const findings: string[] = []
    for (const key of ['label', 'description', 'publisher', 'license']) {
        if (descriptor[key] === undefined) findings.push(`${release}: typedmark.md needs ${key} (CONTRIBUTING.md)`)
    }
    for (const key of ['name', 'version', 'label', 'description', 'keywords', 'audiences', 'publisher', 'license'] as const) {
        if (key !== 'name' && key !== 'version' && entry[key] === undefined) continue
        if (!Bun.deepEquals(entry[key], descriptor[key])) {
            findings.push(`${release}: ${key} is ${JSON.stringify(entry[key])} in the catalog and ${JSON.stringify(descriptor[key])} in the system`)
        }
    }
    return findings
}

/** The page of a release at its host; the repository itself for a host whose addresses are not known. */
export function sourceLink({ source }: CatalogEntry): string {
    const repository = (source.repository ?? '').replace(/\.git$/u, '')
    const path = source.path === undefined ? '' : `/${source.path.split('/').map(encodeURIComponent).join('/')}`
    const tree: Readonly<Record<string, string>> = { 'github.com': 'tree', 'gitlab.com': '-/tree', 'codeberg.org': 'src/tag' }
    const folder = tree[new URL(repository).hostname]
    return folder === undefined ? repository : `${repository}/${folder}/${source.ref ?? ''}${path}`
}

/** The releases of each system, the newest first; systems keep the order of the catalog. */
export function bySystem(catalog: Catalog): CatalogEntry[][] {
    const groups = new Map<string, CatalogEntry[]>()
    for (const entry of catalog.systems) groups.set(entry.name, [...(groups.get(entry.name) ?? []), entry])
    return [...groups.values()].map((entries) => entries.sort((a, b) => Bun.semver.order(b.version, a.version)))
}
