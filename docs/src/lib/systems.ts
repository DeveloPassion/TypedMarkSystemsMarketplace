// The shape of `.generated/systems.json`, which `tools/prepare.ts` writes.

import type { SystemSource } from './commands.ts'

export interface Field {
    readonly name: string
    readonly type: string
    readonly required: boolean
    readonly values: readonly string[]
    readonly description?: string
}
export interface NoteType {
    readonly name: string
    readonly label: string
    readonly description?: string
    readonly storedAs: string
    readonly fields: readonly Field[]
    readonly sections: readonly string[]
}
export interface ViewRow {
    readonly path: string
    readonly values: Readonly<Record<string, unknown>>
}
export interface View {
    readonly id: string
    readonly label: string
    readonly description?: string
    readonly layout: string
    readonly fields: readonly { readonly column: string; readonly label: string }[]
    readonly rows?: readonly ViewRow[]
    readonly lanes?: readonly { readonly label: string; readonly columns: readonly { readonly label: string; readonly rows: readonly ViewRow[] }[] }[]
    /** What the tooling prints: the site shows it for a layout that it cannot draw. */
    readonly text: string
}
export interface SystemPage extends SystemSource {
    readonly name: string
    readonly version: string
    readonly specification: string
    readonly description: string
    readonly license?: string
    readonly publisher?: string
    readonly keywords: readonly string[]
    readonly audiences: readonly string[]
    /** `true` for a system to learn from, not to use. */
    readonly learn: boolean
    readonly types: readonly NoteType[]
    readonly views: readonly View[]
    readonly notes: readonly { readonly path: string; readonly text: string }[]
    readonly downloads: { readonly ready: string; readonly source: string }
    readonly releases: readonly { readonly version: string; readonly href: string }[]
}

/** The text of a value in a view: a link shows the name of its note. */
export function display(value: unknown): string {
    if (value === null || value === undefined) return ''
    if (Array.isArray(value)) return value.map(display).join(', ')
    if (typeof value === 'object') return JSON.stringify(value)
    const link = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/u.exec(String(value))
    if (link === null) return String(value)
    return link[2] ?? (link[1] ?? '').split('/').at(-1) ?? ''
}

export const plural = (count: number, one: string): string => `${count} ${one}${count === 1 ? '' : 's'}`
