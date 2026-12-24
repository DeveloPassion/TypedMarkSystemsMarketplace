import { expect, test } from 'bun:test'
import { modeOf } from './theme.ts'

test('the query wins, then the stored choice, then the system', () => {
    expect(modeOf('light', 'dark', false)).toBe('light')
    expect(modeOf(null, 'light', false)).toBe('light')
    expect(modeOf('blue', 'blue', true)).toBe('light')
    expect(modeOf(null, null, false)).toBe('dark')
})
