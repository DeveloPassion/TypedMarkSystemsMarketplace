import { describe, expect, test } from 'bun:test'
import { bySystem, descriptorFindings, policyFindings, slugOf, sourceLink, type Catalog, type CatalogEntry } from './catalog.ts'

const entry = (change: Partial<CatalogEntry> = {}): CatalogEntry => ({
    name: '@acme/notes',
    version: '1.0.0',
    source: { repository: 'https://github.com/acme/notes', ref: '1.0.0' },
    ...change
})
const catalog = (...systems: CatalogEntry[]): Catalog => ({ specification_version: '0.1.0', systems })

describe('policy', () => {
    test('accepts a pinned https source', () => {
        expect(policyFindings(catalog(entry()))).toEqual([])
    })
    test.each([
        ['ext::sh -c id'],
        ['http://github.com/a/b'],
        ['https://github.com/a/b;id'],
        ['https://github.com/a/$(id)'],
        ['https://user@github.com/a/b']
    ])('refuses the repository %s', (repository) => {
        expect(policyFindings(catalog(entry({ source: { repository, ref: '1.0.0' } })))).toHaveLength(1)
    })
    test.each([[undefined], ['--upload-pack=id'], ['a b'], ['a..b'], ['$(id)']])('refuses the ref %p', (ref) => {
        const source = { repository: 'https://github.com/acme/notes', ...(ref === undefined ? {} : { ref }) }
        expect(policyFindings(catalog(entry({ source })))).toHaveLength(1)
    })
    test('refuses one release twice, and one page address for two systems', () => {
        expect(policyFindings(catalog(entry(), entry()))).toHaveLength(1)
        expect(policyFindings(catalog(entry(), entry({ name: '@other/notes' })))).toHaveLength(1)
        expect(policyFindings(catalog(entry(), entry({ version: '1.1.0' })))).toEqual([])
    })
})

test('an entry must repeat what the system says', () => {
    const system = { name: '@acme/notes', version: '1.0.0', label: 'Notes', description: 'Notes.', license: 'MIT', publisher: { name: 'Acme' } }
    expect(descriptorFindings(entry({ label: 'Notes', publisher: { name: 'Acme' } }), system)).toEqual([])
    expect(descriptorFindings(entry({ label: 'Other' }), system)).toHaveLength(1)
    expect(descriptorFindings(entry({ version: '2.0.0' }), system)).toHaveLength(1)
})

test('a system must say what the catalog shows', () => {
    expect(descriptorFindings(entry(), { name: '@acme/notes', version: '1.0.0' })).toHaveLength(4)
})

test.each([
    ['https://github.com/a/b.git', 'https://github.com/a/b/tree/1.0.0/my%20systems/m'],
    ['https://codeberg.org/a/b', 'https://codeberg.org/a/b/src/tag/1.0.0/my%20systems/m'],
    ['https://git.example.com/a/b', 'https://git.example.com/a/b']
])('links to the source at %s', (repository, link) => {
    expect(sourceLink(entry({ source: { repository, ref: '1.0.0', path: 'my systems/m' } }))).toBe(link)
})

test('the newest release comes first, by version and not by text', () => {
    const versions = ['0.9.0', '0.10.0', '0.10.0-beta.1'].map((version) => entry({ version }))
    expect(bySystem(catalog(...versions))[0]?.map(({ version }) => version)).toEqual(['0.10.0', '0.10.0-beta.1', '0.9.0'])
})

test('the page address has no scope', () => {
    expect(slugOf('@acme/notes')).toBe('notes')
    expect(slugOf('notes')).toBe('notes')
})
