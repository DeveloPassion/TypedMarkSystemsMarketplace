// Runs the commands that the site shows, as a visitor does: a new folder, the
// public repositories and npm, one line after the other. Needs the network.
import { expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import together from '../.generated/combine.json'
import systems from '../.generated/systems.json'
import { combineCommands, installCommands } from '../src/lib/commands.ts'

/** Splits a line into words; the commands use double quotes only. */
const words = (line: string): string[] => [...line.matchAll(/"([^"]*)"|(\S+)/gu)].map(([, quoted, plain]) => quoted ?? plain ?? '')

async function runAll(commands: string, created: string): Promise<void> {
    const folder = mkdtempSync(join(tmpdir(), 'typedmark-commands-'))
    // Each run installs the command for itself, so that two of them do not meet, and the computer stays as it is.
    const prefix = join(folder, '_npm')
    const bin = process.platform === 'win32' ? prefix : join(prefix, 'bin')
    const env = { ...process.env, npm_config_prefix: prefix, PATH: `${bin}${delimiter}${process.env['PATH'] ?? ''}` }
    try {
        for (const line of commands.split('\n')) {
            const child = Bun.spawn(words(line), { cwd: folder, env, stdout: 'pipe', stderr: 'pipe' })
            const [out, error, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
            expect(code, `${line}\n${error}${out}`).toBe(0)
        }
        expect(existsSync(join(folder, created, 'typedmark.md'))).toBe(true)
    } finally {
        rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    }
}

test.concurrent.each(systems)('the install commands of $name', async (system) => {
    await runAll(installCommands(system, system.views[0]?.id), `my-${system.slug}`)
})

const start = systems.filter(({ slug }) => (together as readonly string[]).includes(slug))
test.concurrent.skipIf(start.length < 2)('the commands that the Combine page starts with', async () => {
    await runAll(combineCommands(start, 'my-notes'), 'my-notes')
})
