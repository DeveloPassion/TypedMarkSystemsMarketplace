// The shell commands that the site shows. They run in Bash, Zsh and
// PowerShell: one command on each line, no variable, no line continuation.
// Every value comes from the catalog, whose names, paths and tags are
// checked (`tools/catalog.ts`), or from a name that `validName` accepted.

export const TOOLING_REPOSITORY = 'https://github.com/DeveloPassion/TypedMark'
// A tag: the main branch of the tooling changes, and the commands must keep working.
const TOOLING_RELEASE = '0.14.0'
export const SPECIFICATION_REPOSITORY = 'https://github.com/DeveloPassion/TypedMarkSpecification'
// The clones start with `_`: the name of a collection cannot, so it never meets one of them.
const CLI = 'bun _tooling/src/cli.ts'
const SCHEMAS = '_specification/schema/json-schema'

export interface SystemSource {
    readonly slug: string
    readonly label: string
    readonly repository: string
    readonly ref: string
    /** The folder of the system in its repository; '' for the root. */
    readonly path: string
}

/** The name of a collection, without a scope: it is also the name of a folder. */
export function validName(name: string): boolean {
    return name.length <= 100 && /^[a-z0-9][a-z0-9._-]*$/u.test(name) && !name.endsWith('.')
}

const quote = (value: string): string => (/^[\w@./:-]+$/u.test(value) ? value : `"${value}"`)

const cloneFolder = (system: SystemSource): string => `_system-${system.slug}`
const systemFolder = (system: SystemSource): string =>
    quote(system.path === '' ? cloneFolder(system) : `${cloneFolder(system)}/${system.path}`)

const tools = (specification: string): string[] => [
    `git clone --depth 1 --branch ${TOOLING_RELEASE} ${TOOLING_REPOSITORY} _tooling`,
    `git clone --depth 1 --branch ${specification} ${SPECIFICATION_REPOSITORY} _specification`,
    'bun install --cwd _tooling --frozen-lockfile'
]

/** `git clone --branch` prefers a branch with the name of the tag; the checks of the catalog read the tag. */
const fetchSystem = (system: SystemSource): string[] => [
    `git init --quiet ${cloneFolder(system)}`,
    `git -C ${cloneFolder(system)} fetch --quiet --depth 1 ${system.repository} refs/tags/${system.ref}`,
    `git -C ${cloneFolder(system)} checkout --quiet FETCH_HEAD`
]

const setup = (systems: readonly SystemSource[], specification: string): string[] => [...tools(specification), ...systems.flatMap(fetchSystem)]

const validate = (name: string): string => `${CLI} validate ${name} --schemas ${SCHEMAS}`

/** Creates a collection from one system, validates it and prints a view. */
export function installCommands(system: SystemSource, specification: string, view: string | undefined): string {
    const name = `my-${system.slug}`
    return [
        ...setup([system], specification),
        `${CLI} instantiate ${systemFolder(system)} ${name} --name ${name} --schemas ${SCHEMAS}`,
        validate(name),
        ...(view === undefined ? [] : [`${CLI} view ${name} ${view} --schemas ${SCHEMAS}`])
    ].join('\n')
}

/** Creates one collection from several systems, in order: a later system wins. */
export function combineCommands(systems: readonly SystemSource[], specification: string, name: string): string {
    if (systems.length < 2) throw new Error('A combination needs at least two systems')
    if (!validName(name)) throw new Error(`Not a collection name: ${name}`)
    // Only letters, digits and plain signs: PowerShell also ends a string at a curly quote.
    const labels = systems.map((system) => system.label.replace(/[^\p{L}\p{N} .,()-]/gu, '')).join(', ')
    const sources = systems.map((system) => `--source ${systemFolder(system)}`).join(' ')
    return [
        ...setup(systems, specification),
        `${CLI} compose ${name} --name ${name} --description "Combines: ${labels}" ${sources} --schemas ${SCHEMAS}`,
        validate(name)
    ].join('\n')
}

/** The check of a system folder, for the page about proposals. */
export function checkCommands(specification: string): string {
    return [
        ...tools(specification),
        `${CLI} validate my-system --schemas ${SCHEMAS} --mode system_definition`
    ].join('\n')
}
