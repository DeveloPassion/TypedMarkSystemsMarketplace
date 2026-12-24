import { expect, test } from 'bun:test'
import { fieldOf } from './fields.ts'

const path = 'Meetings/{meeting_date} - {title}'
test('a field is required when it cannot be empty, or when the file name uses it', () => {
    expect(fieldOf('meeting', { type: 'link', nullable: false }, path).required).toBe(true)
    expect(fieldOf('title', { type: 'text', nullable: true }, path).required).toBe(true)
    expect(fieldOf('role', { type: 'text', nullable: true }, path).required).toBe(false)
    expect(fieldOf('status', { type: 'text', nullable: false, default_value: 'open' }, path).required).toBe(false)
})
test('names the type of a list and the target of a link', () => {
    expect(fieldOf('a', { type: 'list', items: { type: 'link', targets: ['person'] } }, path).type).toBe('list of links to person')
    expect(fieldOf('a', { type: 'link', targets: ['person', 'team'] }, path).type).toBe('link to person or team')
    expect(fieldOf('a', { type: 'list', items: { type: 'text' } }, path).type).toBe('list of text')
})
