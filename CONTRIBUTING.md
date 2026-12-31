# Contributing

## Propose a system

Your system stays in your own repository. The catalog points to one release of
it. The system needs:

- a public Git repository, reachable over HTTPS;
- a `typedmark.md` with `name`, `version`, `label`, `description`, `publisher`,
  and `license`;
- a tag for the release, because a branch changes;
- no findings when the reference tooling validates it as a system definition;
- no symbolic links and no submodules;
- sample notes with invented people and no private data;
- content that you have the right to publish under the license you name.

Then:

1. Validate your system folder:

   ```sh
   git clone --depth 1 --branch 0.24.0 https://github.com/DeveloPassion/TypedMark _tooling
   git clone --depth 1 --branch 0.5.0 https://github.com/DeveloPassion/TypedMarkSpecification _specification
   bun install --cwd _tooling --frozen-lockfile
   bun _tooling/src/cli.ts validate my-system --schemas _specification/schema/json-schema --mode system_definition
   ```

2. Push a tag to your repository, for example `my-system-1.0.0`.
3. Open a pull request that adds an entry to `marketplace.json`. The fields of
   the entry must equal the fields of your `typedmark.md`.

The checks fetch your tag, compare it with the entry, validate the system, and
build its page. Then a maintainer reads the pull request.

The last part of the name (`notes` for `@you/notes`) is the address of the page,
so two systems cannot share it.

## Release a new version

Push a new tag and add a new entry. Keep the old entry: people who update their
collection need the release that they started from.

A system in `systems/` follows the same rule, with a tag `<system>-<version>`.
Merge the system first, push the tag, then add the entry in a second pull
request, because the checks fetch the tag.

## Change the website

See [docs/README.md](docs/README.md).
