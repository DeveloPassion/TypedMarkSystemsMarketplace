// Renders `cover.html` to `public/images/cover.png` with an installed Chrome
// or Edge (or CHROME_PATH). Run it after a change of the mark or the cover.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const here = import.meta.dir
const target = resolve(here, '../../public/images/cover.png')
const chrome = [
    process.env['CHROME_PATH'],
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
].find((path) => path !== undefined && existsSync(path))
if (chrome === undefined) throw new Error('No Chrome found: set CHROME_PATH')
const mark = /<path [^>]*\bd="([^"]+)"/u.exec(readFileSync(resolve(here, '../../public/favicon.svg'), 'utf8'))?.[1]
if (mark === undefined) throw new Error('public/favicon.svg has no mark')
const page = join(here, '.cover.html')
const profile = mkdtempSync(join(tmpdir(), 'cover-'))
try {
    writeFileSync(page, readFileSync(join(here, 'cover.html'), 'utf8').replace('window.MARK', JSON.stringify(mark)))
    const child = Bun.spawnSync([
        chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files',
        `--user-data-dir=${profile}`, '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${target}`, pathToFileURL(page).href
    ])
    if (child.exitCode !== 0) throw new Error(child.stderr.toString())
} finally {
    rmSync(page, { force: true })
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
