import { describe, expect, test } from 'bun:test'
import { combineCommands, installCommands, validName, type SystemSource } from './commands.ts'

const meetings: SystemSource = { slug: 'meetings', label: 'Meetings', repository: 'https://example.com/m', ref: 'm-1.0.0', path: 'systems/m' }
const root: SystemSource = { slug: 'root', label: 'Say "hi" $(now)', repository: 'https://example.com/r', ref: '1.0.0', path: '' }

describe('commands', () => {
    test('a system at the root of its repository is the clone itself', () => {
        expect(installCommands(root, '0.1.0', undefined)).toContain('instantiate system-root my-root --name my-root')
    })
    test('the view is printed only when the system has one', () => {
        expect(installCommands(meetings, '0.1.0', 'by-date')).toContain('view my-meetings by-date')
        expect(installCommands(meetings, '0.1.0', undefined)).not.toContain(' view ')
    })
    test('sources keep the order of the selection, because a later one wins', () => {
        const text = combineCommands([root, meetings], '0.1.0', 'mine')
        expect(text).toContain('--source system-root --source system-meetings/systems/m')
        expect(combineCommands([meetings, root], '0.1.0', 'mine')).toContain('--source system-meetings/systems/m --source system-root')
    })
    test('a label cannot leave its quotes', () => {
        expect(combineCommands([root, meetings], '0.1.0', 'mine')).toContain('--description "Combines: Say hi (now), Meetings"')
    })
    test('a path with a space is quoted', () => {
        expect(installCommands({ ...meetings, path: 'my systems/m' }, '0.1.0', undefined)).toContain('"system-meetings/my systems/m"')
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
