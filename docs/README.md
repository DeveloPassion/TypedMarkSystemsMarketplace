# The website

An [Astro](https://astro.build) static site, served by GitHub Pages. A merge
into `main` builds and publishes it.

## Run it

Check out [TypedMark](https://github.com/DeveloPassion/TypedMark) and
[TypedMarkSpecification](https://github.com/DeveloPassion/TypedMarkSpecification)
beside this repository, and run `bun install --frozen-lockfile` in TypedMark.
Then, in this folder:

```sh
bun install --frozen-lockfile
bun run prepare-systems
bun run dev
```

`TYPEDMARK_TOOLING` and `TYPEDMARK_SPECIFICATION` name other folders for the two
checkouts.

## How a page is made

`tools/prepare.ts` reads `../marketplace.json`, fetches the tag of each entry,
compares the system with its entry, and validates it. Then it creates a
collection with the reference tooling and writes the note types, the views and
the sample notes to `.generated/systems.json`, and two ZIP files for each system
to `public/downloads/`. No page describes a system by hand.

The site shows the newest release of each system and links to the older ones.
`bun tools/prepare.ts --check` checks the catalog and writes nothing.

## Checks

| Command | What it checks |
| --- | --- |
| `bun run tsc`, `bun run check` | The types |
| `bun run test` | The rules of the catalog, the commands, the contrast of the colors |
| `bun run build`, then `bun run test:dist` | Every page, link and ZIP file of the built site |
| `bun run test:commands` | The commands that the site shows, run in a new folder (needs the network) |

On Windows, use the real case of the folder in the path. With another case,
Astro builds pages without their style sheet; `test:dist` finds that.

## Rules

- Every text is in `src/copy.ts`.
- Components use the tokens of `src/styles/tokens.css`, never a raw color.
- Links inside the site go through `to()` of `src/site.ts`, because the site
  lives under a path.
- `INDEXABLE` in `src/site.ts` is `false` until the official launch
  ([issue 6](https://github.com/DeveloPassion/TypedMarkSystemsMarketplace/issues/6)).
- The commands clone a release of the tooling, `TOOLING_RELEASE` in
  `src/lib/commands.ts`. A newer release also changes `CONTRIBUTING.md` and the
  commit of TypedMark in `.github/workflows/ci.yml`.
- After a change of `public/favicon.svg`, run `bun tools/images/cover.ts`: the
  header and the cover image use the same mark.

[ORIGIN.md](ORIGIN.md) names the source of the copied styles.
