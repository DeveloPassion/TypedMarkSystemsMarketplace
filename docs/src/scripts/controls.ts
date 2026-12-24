// The mode button, the phone menu and the copy buttons. Every label comes
// from the page, through data attributes. See ORIGIN.md.
import { MODE_KEY, showMode, type Mode } from '../lib/theme.ts'

const root = document.documentElement
const current = (): Mode => (root.dataset['theme'] === 'light' ? 'light' : 'dark')
const modeButtons = document.querySelectorAll<HTMLButtonElement>('[data-mode-switch]')
const markMode = (): void => {
    for (const button of modeButtons) {
        const label = current() === 'dark' ? button.dataset['toLight'] : button.dataset['toDark']
        button.setAttribute('aria-label', label ?? '')
        button.title = label ?? ''
    }
}
markMode()
for (const button of modeButtons) {
    button.addEventListener('click', () => {
        const mode = current() === 'dark' ? 'light' : 'dark'
        showMode(mode, document)
        try {
            localStorage.setItem(MODE_KEY, mode)
        } catch {
            // Storage can be off: the choice then lasts for this page only.
        }
        markMode()
    })
}

const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-button]')
const panel = document.querySelector<HTMLElement>('[data-menu-panel]')
if (menuButton !== null && panel !== null) {
    const setMenu = (open: boolean): void => {
        panel.toggleAttribute('data-open', open)
        menuButton.setAttribute('aria-expanded', String(open))
    }
    menuButton.addEventListener('click', () => setMenu(!panel.hasAttribute('data-open')))
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && panel.hasAttribute('data-open')) {
            setMenu(false)
            menuButton.focus()
        }
    })
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const status = document.getElementById(button.dataset['status'] ?? '')
    button.addEventListener('click', async () => {
        const text = document.getElementById(button.dataset['copy'] ?? '')?.textContent ?? ''
        let message = button.dataset['done'] ?? ''
        try {
            await navigator.clipboard.writeText(text)
        } catch {
            message = button.dataset['failed'] ?? ''
        }
        if (status !== null) status.textContent = message
    })
}
