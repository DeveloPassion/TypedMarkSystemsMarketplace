// The shell commands that the site shows. They run in Bash, Zsh and
// PowerShell: one command on each line, no variable, no line continuation.
// Every value comes from the catalog, whose names, paths and tags are
// checked (`tools/catalog.ts`), or from a name that `validName` accepted.

export const TOOLING_REPOSITORY = 'https://github.com/DeveloPassion/TypedMark'
export const SPECIFICATION_REPOSITORY = 'https://github.com/DeveloPassion/TypedMarkSpecification'
const SCHEMAS = 'TypedMarkSpecification/schema/json-schema'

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

/** The folder that holds the clone of a system; it never hides the tooling or the collection. */
const cloneFolder = (system: SystemSource): string => `system-${system.slug}`
const systemFolder = (system: SystemSource): string =>
    quote(system.path === '' ? cloneFolder(system) : `${cloneFolder(system)}/${system.path}`)

function setup(systems: readonly SystemSource[], specification: string): string[] {
    return [
        `git clone ${TOOLING_REPOSITORY}`,
        `git clone --depth 1 --branch ${specification} ${SPECIFICATION_REPOSITORY}`,
        ...systems.map((system) => `git clone --depth 1 --branch ${system.ref} ${system.repository} ${cloneFolder(system)}`),
        'bun install --cwd TypedMark --frozen-lockfile'
    ]
}

const validate = (name: string): string => `bun TypedMark/src/cli.ts validate ${name} --schemas ${SCHEMAS}`

/** Creates a collection from one system, validates it and prints a view. */
export function installCommands(system: SystemSource, specification: string, view: string | undefined): string {
    const name = `my-${system.slug}`
    return [
        ...setup([system], specification),
        `bun TypedMark/src/cli.ts instantiate ${systemFolder(system)} ${name} --name ${name} --schemas ${SCHEMAS}`,
        validate(name),
        ...(view === undefined ? [] : [`bun TypedMark/src/cli.ts view ${name} ${view} --schemas ${SCHEMAS}`])
    ].join('\n')
}

/** Creates one collection from several systems, in order: a later system wins. */
export function combineCommands(systems: readonly SystemSource[], specification: string, name: string): string {
    if (systems.length < 2) throw new Error('A combination needs at least two systems')
    if (!validName(name)) throw new Error(`Not a collection name: ${name}`)
    const labels = systems.map((system) => system.label.replace(/["`$\\!]/gu, '')).join(', ')
    const sources = systems.map((system) => `--source ${systemFolder(system)}`).join(' ')
    return [
        ...setup(systems, specification),
        `bun TypedMark/src/cli.ts compose ${name} --name ${name} --description "Combines: ${labels}" ${sources} --schemas ${SCHEMAS}`,
        validate(name)
    ].join('\n')
}

/** The check of a system folder, for the page about proposals. */
export function checkCommands(specification: string): string {
    return [
        `git clone ${TOOLING_REPOSITORY}`,
        `git clone --depth 1 --branch ${specification} ${SPECIFICATION_REPOSITORY}`,
        'bun install --cwd TypedMark --frozen-lockfile',
        `bun TypedMark/src/cli.ts validate my-system --schemas ${SCHEMAS} --mode system_definition`
    ].join('\n')
}
