// One field of a note type, in the words of the site.
import type { Field } from '../src/lib/systems.ts'

export type Data = Record<string, unknown>
export const isData = (value: unknown): value is Data => typeof value === 'object' && value !== null && !Array.isArray(value)

export type Storage = { readonly folder: string; readonly name: string; readonly titleIsName: boolean }

const pattern = (affix: unknown): string => (isData(affix) && typeof affix['pattern'] === 'string' ? affix['pattern'] : '')

/** The pattern of the path of a note, with its prefix, its suffix and its own folder. */
export function storageOf(storage: Data): Storage {
    const text = (key: string): string => (typeof storage[key] === 'string' ? storage[key] : '')
    const name = `${pattern(storage['note_name_prefix'])}${text('note_name_pattern') || '{title}'}${pattern(storage['note_name_suffix'])}`
    return { folder: [text('folder_pattern'), storage['note_folder'] === 'required' ? text('note_name_pattern') || '{title}' : ''].filter((part) => part !== '').join('/'), name, titleIsName: (text('note_name_pattern') || '{title}') === '{title}' }
}

/**
 * A field is required when it cannot be empty, or when the path uses it. A
 * `title` that is the whole name of the note is the exception: the name gives it (NTS-192).
 */
export function fieldOf(name: string, definition: Data, storage: Storage, vocabularies: Data = {}): Field {
    const items = isData(definition['items']) ? definition['items'] : undefined
    const inner = items ?? definition
    const targets = Array.isArray(inner['targets']) ? inner['targets'].map(String) : []
    const kind = String(inner['type'] ?? 'text')
    const link = targets.length > 0 ? ` to ${targets.join(' or ')}` : ''
    const vocabulary = definition['allowed_values_from'] ?? inner['allowed_values_from']
    const allowed = definition['allowed_values'] ?? inner['allowed_values'] ?? (isData(vocabularies[String(vocabulary)]) ? (vocabularies[String(vocabulary)] as Data)['values'] : undefined)
    const inPath = new RegExp(`\\{${name}[}|:]`, 'u').test(`${storage.folder}/${storage.name}`) && !(name === 'title' && storage.titleIsName)
    return {
        name,
        type: items === undefined ? `${kind}${link}` : `list of ${kind === 'text' ? 'text' : `${kind}s`}${link}`,
        required: !('default_value' in definition) && (definition['nullable'] !== true || inPath),
        values: Array.isArray(allowed) ? allowed.map(String) : [],
        ...(typeof definition['description'] === 'string' ? { description: definition['description'] } : {})
    }
}
