// Every text of the site, in one place. `{name}` marks a value that the page fills in.

export const COPY = {
    siteName: 'TypedMark Systems',
    skip: 'Skip to the content',
    nav: { label: 'Main', systems: 'Systems', combine: 'Combine', propose: 'Propose a system', menu: 'Menu', toLight: 'Use the light mode', toDark: 'Use the dark mode' },
    footer: {
        line: 'Reusable note systems made of plain Markdown files. An open source project by DeveloPassion.',
        site: 'Site',
        project: 'Project',
        specification: 'Specification',
        tooling: 'Reference tooling',
        source: 'Source of this site',
        catalog: 'Catalog (JSON)',
        license: 'MIT license'
    },
    home: {
        title: 'Note systems you can download',
        description: 'A catalog of reusable TypedMark systems: note types, templates, views and sample notes, as plain Markdown files.',
        eyebrow: 'TypedMark Systems',
        h1: 'Start your notes with a ready-made system',
        lead: 'Skip the empty folder. A system gives you note types, templates, views and sample notes. Download one, open the folder in the editor you like, and start writing. Everything stays plain Markdown.',
        browse: 'See the systems',
        combine: 'Combine systems',
        artCaption: 'A sample note from {system}',
        systemsTitle: 'Systems',
        systemsLead: 'Each system is validated against the TypedMark specification before it is listed.',
        learnTitle: 'Learn',
        learnLead: 'Small example systems. Read them and take them apart to see how a system is built.',
        cardMeta: '{types} · {views}',
        howTitle: 'How it works',
        how: [
            { title: 'Download', text: 'You get a ZIP file with folders and Markdown notes. Unzip it, and you are ready. There is nothing to install.' },
            { title: 'Write', text: 'Open the folder in any Markdown editor. Read the sample notes to see how it all fits together, then replace them with yours.' },
            { title: 'Check', text: 'This part is optional. The TypedMark tooling runs on the command line and needs Git and Node 22.11 or newer. It validates your notes, prints the views, and updates your collection to a new version of the system.' }
        ],
        proposeTitle: 'Built your own system? Share it',
        proposeText: 'Your system stays in your own repository. The catalog only points to it.',
        proposeAction: 'How to propose a system'
    },
    system: {
        downloadReady: 'Download the collection',
        downloadSource: 'Download the system source',
        viewSource: 'View the repository',
        readyHint: 'To start writing, download the collection: it has the folders and the sample notes. To change the system, or to build the collection with the tooling, download the source.',
        version: 'Version',
        license: 'License',
        publisher: 'Publisher',
        audiences: 'For',
        specification: 'Specification',
        keywords: 'Keywords',
        typesTitle: 'Note types',
        typesLead: 'Each type says where its notes live, which fields they have, and which values are allowed.',
        storedAs: 'Stored as',
        sections: 'Sections',
        field: 'Field',
        type: 'Type',
        required: 'Required',
        yes: 'Yes',
        no: 'No',
        values: 'Values',
        viewsTitle: 'Views',
        viewsLead: 'A view is a saved query over your notes. Here is what each one shows with the sample notes.',
        viewEmpty: 'No notes',
        notesTitle: 'Sample notes',
        notesLead: 'These notes come with the collection. Delete them when you no longer need them.',
        installTitle: 'Build it with the tooling',
        installLead: 'You need Git and Node 22.11 or newer. These commands create the same collection, validate it, and print a view.',
        releasesTitle: 'Releases',
        releaseSource: 'Source of {version}'
    },
    combine: {
        title: 'Combine systems',
        description: 'Select the TypedMark systems you want and get the commands that build one collection from them.',
        lead: 'Select the systems, put them in order, then copy the commands and run them in a terminal. You need Git and Node 22.11 or newer.',
        chooseTitle: 'Systems',
        order: 'When two systems define the same thing, the one lower in the list wins, and the tooling reports each collision. Some differences have no winner, for example two different time zones. The tooling then writes nothing and lists the reasons.',
        moveUp: 'Move {system} up',
        moveDown: 'Move {system} down',
        moved: '{system} is now number {position} of {count}',
        nameLabel: 'Name of your collection',
        nameHint: 'Use lowercase letters, digits, dots, dashes and underscores. The folder gets the same name.',
        nameError: 'Use lowercase letters, digits, dots, dashes and underscores. Start with a letter or a digit.',
        commandsTitle: 'Commands',
        needTwo: 'Select at least two systems.',
        copy: 'Copy the commands',
        copied: 'Copied',
        copyFailed: 'Your browser blocked the copy. Select the commands and copy them yourself.',
        noScript: 'Turn on JavaScript to get the commands for your own selection. These commands combine systems from the catalog that work together.'
    },
    propose: {
        title: 'Propose a system',
        description: 'What a TypedMark system needs before the catalog can list it, and how to propose yours.',
        lead: 'Your system stays in your repository, under your name and your license. Each catalog entry points to one release of it.',
        needTitle: 'What the system needs',
        needs: [
            'A public Git repository, reachable over HTTPS.',
            'A typedmark.md file with a name, a version, a label, a description, a publisher and a license.',
            'A tag for the release. The catalog never lists a branch, because a branch changes and everyone must get the same files.',
            'No findings when the tooling validates it as a system definition.',
            'Sample notes that you wrote, with invented people and no private data.',
            'The right to publish all of its content under the license you name.'
        ],
        stepsTitle: 'How to propose it',
        steps: [
            { title: 'Validate it', text: 'Run the check on your system folder. Fix what it reports until there are no findings left.' },
            { title: 'Tag the release', text: 'Push a tag to your repository, for example my-system-1.0.0.' },
            { title: 'Add the entry', text: 'Add your system to marketplace.json in a pull request. Copy the name, the version and the discovery fields from your typedmark.md.' },
            { title: 'Wait for the checks', text: 'Automatic checks fetch your tag, compare it with the entry, validate the system, and build its page. Then a maintainer reads your pull request.' }
        ],
        checkTitle: 'The check',
        entryTitle: 'The entry',
        updateTitle: 'A new version',
        updateText: 'Tag the new release and add a new entry for it. Keep the old entries: people who update need the release they started from.',
        action: 'Open the repository'
    },
    notFound: { title: 'Page not found', description: 'This page does not exist.', lead: 'The address is wrong, or the system is no longer listed. Go back to the systems and pick one there.', action: 'See the systems' }
} as const

/** Fills the `{name}` marks of a text. */
export function fill(text: string, values: Readonly<Record<string, string | number>>): string {
    return text.replace(/\{(\w+)\}/gu, (_, key: string) => {
        const value = values[key]
        if (value === undefined) throw new Error(`No value for {${key}} in: ${text}`)
        return String(value)
    })
}
