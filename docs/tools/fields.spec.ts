import { expect, test } from 'bun:test'
import { fieldOf, storageOf } from './fields.ts'

const path = { folder: 'Meetings', name: '{meeting_date} - {title}', titleIsName: false }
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
test('the name of the note gives a title that is the whole name', () => {
    expect(fieldOf('title', { type: 'text', nullable: true }, storageOf({ folder_pattern: 'People', note_name_pattern: '{title}', note_name_suffix: { pattern: ' (P)' } })).required).toBe(false)
})
test('reads the allowed values of a list, and the ones of a vocabulary', () => {
    expect(fieldOf('a', { type: 'list', items: { type: 'text' }, allowed_values: ['x', 'y'] }, path).values).toEqual(['x', 'y'])
    expect(fieldOf('a', { type: 'text', allowed_values_from: 'levels' }, path, { levels: { values: ['low', 'high'] } }).values).toEqual(['low', 'high'])
})
test('a path has its prefix, its suffix and its own folder', () => {
    expect(storageOf({ folder_pattern: 'Notes', note_name_pattern: '{title}', note_name_prefix: { pattern: 'N - ' }, note_name_suffix: { pattern: ' (Note)' } })).toEqual({
        folder: 'Notes',
        name: 'N - {title} (Note)',
        titleIsName: true
    })
    expect(storageOf({ folder_pattern: 'Projects', note_name_pattern: '{title}', note_folder: 'required' }).folder).toBe('Projects/{title}')
})
