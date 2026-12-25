import { describe, expect, test } from 'bun:test'
import { checkCommands, combineCommands, installCommands, validName, type SystemSource } from './commands.ts'

const meetings: SystemSource = { slug: 'meetings', label: 'Meetings', repository: 'https://example.com/m', ref: 'm-1.0.0', path: 'systems/m' }
const root: SystemSource = { slug: 'root', label: 'Say "hi" $(now)', repository: 'https://example.com/r', ref: '1.0.0', path: '' }

describe('commands', () => {
    test('a system at the root of its repository is the clone itself', () => {
        expect(installCommands(root, '0.1.0', undefined)).toContain('instantiate _system-root my-root --name my-root')
    })
    test('the view is printed only when the system has one', () => {
        expect(installCommands(meetings, '0.1.0', 'by-date')).toContain('view my-meetings by-date')
        expect(installCommands(meetings, '0.1.0', undefined)).not.toContain(' view ')
    })
    test('sources keep the order of the selection, because a later one wins', () => {
        const text = combineCommands([root, meetings], '0.1.0', 'mine')
        expect(text).toContain('--source _system-root --source _system-meetings/systems/m')
        expect(combineCommands([meetings, root], '0.1.0', 'mine')).toContain('--source _system-meetings/systems/m --source _system-root')
    })
    test('a label cannot leave its quotes', () => {
        expect(combineCommands([root, meetings], '0.1.0', 'mine')).toContain('--description "Combines: Say hi (now), Meetings"')
    })
    test('a curly quote ends a string in PowerShell, so it is left out', () => {
        const label = 'Notes\u201d; Write-Output INJECTED; echo \u201cx'
        expect(combineCommands([{ ...root, label }, meetings], '0.1.0', 'mine')).toContain('"Combines: Notes Write-Output INJECTED echo x, Meetings"')
    })
    test('fetches the tag, not a branch with the same name', () => {
        expect(installCommands(meetings, '0.1.0', undefined)).toContain('fetch --quiet --depth 1 https://example.com/m refs/tags/m-1.0.0')
    })
    test('no clone has a name that a collection can have', () => {
        const folders = [...combineCommands([root, meetings], '0.1.0', 'mine').matchAll(/^git (?:clone|init) .*?(\S+)$/gmu)].map(([, folder = '']) => folder)
        expect(folders).toHaveLength(4)
        expect(folders.filter(validName)).toEqual([])
    })
    test('a path with a space is quoted', () => {
        expect(installCommands({ ...meetings, path: 'my systems/m' }, '0.1.0', undefined)).toContain('"_system-meetings/my systems/m"')
    })
    test('refuses one system and a bad name', () => {
        expect(() => combineCommands([root], '0.1.0', 'mine')).toThrow()
        expect(() => combineCommands([root, meetings], '0.1.0', 'a; rm -rf b')).toThrow()
    })
    test.each([['my-notes', true], ['a.b_c', true], ['', false], ['-x', false], ['My', false], ['a/b', false], ['..', false], ['a.', false]])(
        'the name %p is valid: %p',
        (name, valid) => {
            expect(validName(name)).toBe(valid)
        }
    )
})

describe('the tooling', () => {
    test('is a release, because its main branch changes', () => {
        const clone = /^git clone --depth 1 --branch \d+\.\d+\.\d+ https:\/\/github\.com\/DeveloPassion\/TypedMark _tooling$/mu
        expect(installCommands(meetings, '0.1.0', undefined)).toMatch(clone)
        expect(combineCommands([root, meetings], '0.1.0', 'mine')).toMatch(clone)
    })
    test('CONTRIBUTING.md shows the same commands', async () => {
        const guide = await Bun.file(new URL('../../../CONTRIBUTING.md', import.meta.url)).text()
        const shown = guide.split(/\r?\n/u).map((line) => line.trim())
        for (const line of checkCommands('0.1.0').split('\n')) expect(shown).toContain(line)
    })
})
