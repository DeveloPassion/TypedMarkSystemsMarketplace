// Runs the commands that the site shows, as a visitor does: a new folder, the
// public repositories, one line after the other. Needs the network.
import { expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import systems from '../.generated/systems.json'
import { combineCommands, installCommands } from '../src/lib/commands.ts'

/** Splits a line into words; the commands use double quotes only. */
const words = (line: string): string[] => [...line.matchAll(/"([^"]*)"|(\S+)/gu)].map(([, quoted, plain]) => quoted ?? plain ?? '')

async function runAll(commands: string, created: string): Promise<void> {
    const folder = mkdtempSync(join(tmpdir(), 'typedmark-commands-'))
    try {
        for (const line of commands.split('\n')) {
            const child = Bun.spawn(words(line), { cwd: folder, stdout: 'pipe', stderr: 'pipe' })
            const [out, error, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
            expect(code, `${line}\n${error}${out}`).toBe(0)
        }
        expect(existsSync(join(folder, created, 'typedmark.md'))).toBe(true)
    } finally {
        rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    }
}

test.concurrent.each(systems)('the install commands of $name', async (system) => {
    await runAll(installCommands(system, system.specification, system.views[0]?.id), `my-${system.slug}`)
})

test.concurrent('the commands of the Combine page', async () => {
    await runAll(combineCommands(systems, systems[0]?.specification ?? '', 'my-notes'), 'my-notes')
})
