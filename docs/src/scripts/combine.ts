// Writes the commands for the selected systems, in the order of the list.
import { fill } from '../copy.ts'
import { combineCommands, validName, type SystemSource } from '../lib/commands.ts'

const root = document.querySelector<HTMLElement>('[data-combine]')
const list = root?.querySelector<HTMLOListElement>('.choices')
const output = document.getElementById('combine-commands')
const name = document.querySelector<HTMLInputElement>('#collection-name')
if (root && list && output && name) {
    const systems = new Map((JSON.parse(root.dataset['systems'] ?? '[]') as SystemSource[]).map((system) => [system.slug, system]))
    const need = root.querySelector<HTMLElement>('[data-need]')
    const error = document.getElementById('name-error')
    const status = root.querySelector<HTMLElement>('[data-order-status]')
    const commands = output.closest<HTMLElement>('.commands')
    const copied = document.getElementById('combine-commands-status')
    const items = (): HTMLLIElement[] => [...list.querySelectorAll<HTMLLIElement>(':scope > li')]

    const update = (): void => {
        const chosen = items().flatMap((item) => {
            const system = systems.get(item.dataset['slug'] ?? '')
            return system !== undefined && item.querySelector('input')?.checked === true ? [system] : []
        })
        const good = validName(name.value)
        name.setAttribute('aria-invalid', String(!good))
        if (error) error.textContent = good ? '' : (root.dataset['nameError'] ?? '')
        // The text enters a live region, so a screen reader says it.
        if (need) need.replaceChildren()
        if (need && chosen.length < 2) {
            const note = document.createElement('p')
            note.className = 'note'
            note.textContent = need.dataset['text'] ?? ''
            need.append(note)
        }
        // Old commands never stay beside a new selection.
        const ready = good && chosen.length >= 2
        if (commands) commands.hidden = !ready
        output.textContent = ready ? combineCommands(chosen, root.dataset['specification'] ?? '', name.value) : ''
        if (copied) copied.textContent = ''
        for (const [index, item] of items().entries()) {
            // `aria-disabled` keeps the focus on the button at the end of the list.
            item.querySelector('[data-move="-1"]')?.setAttribute('aria-disabled', String(index === 0))
            item.querySelector('[data-move="1"]')?.setAttribute('aria-disabled', String(index === systems.size - 1))
        }
    }
    root.addEventListener('input', update)
    root.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault())
    list.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-move]') : null
        const item = button?.closest('li')
        if (!button || !item || button.getAttribute('aria-disabled') === 'true') return
        if (button.dataset['move'] === '-1') item.previousElementSibling?.before(item)
        else item.nextElementSibling?.after(item)
        button.focus()
        update()
        if (status) {
            const system = systems.get(item.dataset['slug'] ?? '')?.label ?? ''
            status.textContent = fill(root.dataset['moved'] ?? '', { system, position: items().indexOf(item) + 1, count: systems.size })
        }
    })
    update()
}
