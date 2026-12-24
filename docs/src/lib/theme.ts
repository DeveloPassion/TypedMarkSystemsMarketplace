// The mode (dark or light) of a page: `?mode=` wins and stores nothing, then
// a stored choice, then the mode of the system, and dark when there is none.
// The head script runs before the first paint. See ORIGIN.md.

export const MODE_KEY = 'mode'
export type Mode = 'dark' | 'light'

export const BAR_MEDIA: Readonly<Record<Mode, string>> = {
    dark: 'not all and (prefers-color-scheme: light)',
    light: '(prefers-color-scheme: light)'
}

export function modeOf(asked: string | null, stored: string | null, prefersLight: boolean): Mode {
    for (const mode of [asked, stored]) if (mode === 'dark' || mode === 'light') return mode
    return prefersLight ? 'light' : 'dark'
}

/** One function with no free name in it: the head script runs its text. */
export function showMode(mode: Mode, page: Document): void {
    page.documentElement.dataset['theme'] = mode
    for (const meta of page.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
        meta.setAttribute('media', meta.dataset['mode'] === mode ? 'all' : 'not all')
    }
}

export const headScript = `{
    document.documentElement.dataset.js = ''
    let stored = null
    try { stored = localStorage.getItem(${JSON.stringify(MODE_KEY)}) } catch {}
    ;(${showMode.toString()})(
        (${modeOf.toString()})(new URLSearchParams(location.search).get('mode'), stored, matchMedia('(prefers-color-scheme: light)').matches),
        document
    )
}`
