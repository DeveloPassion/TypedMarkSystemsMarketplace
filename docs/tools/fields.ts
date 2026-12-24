// One field of a note type, in the words of the site.
import type { Field } from '../src/lib/systems.ts'

export type Data = Record<string, unknown>
export const isData = (value: unknown): value is Data => typeof value === 'object' && value !== null && !Array.isArray(value)

/** `storedAs` is the pattern of the path: a note has no file name without the fields in it. */
export function fieldOf(name: string, definition: Data, storedAs: string): Field {
    const items = isData(definition['items']) ? definition['items'] : undefined
    const inner = items ?? definition
    const targets = Array.isArray(inner['targets']) ? inner['targets'].map(String) : []
    const kind = String(inner['type'] ?? 'text')
    const link = targets.length > 0 ? ` to ${targets.join(' or ')}` : ''
    const allowed = inner['allowed_values']
    const inPath = new RegExp(`\\{${name}[}|:]`, 'u').test(storedAs)
    return {
        name,
        type: items === undefined ? `${kind}${link}` : `list of ${kind === 'text' ? 'text' : `${kind}s`}${link}`,
        required: !('default_value' in definition) && (definition['nullable'] !== true || inPath),
        values: Array.isArray(allowed) ? allowed.map(String) : [],
        ...(typeof definition['description'] === 'string' ? { description: definition['description'] } : {})
    }
}
