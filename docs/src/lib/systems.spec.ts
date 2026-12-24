import { expect, test } from 'bun:test'
import { display, plural } from './systems.ts'

test.each([
    ['[[People/Alex Martin]]', 'Alex Martin'],
    ['[[People/Alex Martin|Alex]]', 'Alex'],
    [['[[A/B]]', '[[C]]'], 'B, C'],
    [null, ''],
    [3, '3'],
    [false, 'false']
])('shows %p as %p', (value, text) => {
    expect(display(value)).toBe(text)
})

test('counts', () => {
    expect(plural(1, 'view')).toBe('1 view')
    expect(plural(4, 'note type')).toBe('4 note types')
})
