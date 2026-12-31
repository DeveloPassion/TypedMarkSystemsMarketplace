# Meeting Management

A TypedMark `0.5.0` system for meetings: who attended, what was on the agenda,
what was said, what was decided, and who does what next.

## Note types

| Type | Stored as | Fields | Sections |
| --- | --- | --- | --- |
| meeting | `Meetings/{meeting_date} - {title:safe}` | `title`, `meeting_date`, `status`, `attendees`, `decisions`, `actions` | Agenda, Minutes |
| person | `People/{title:safe}` | `title` (the name), `role`, `organization`, `email` | |
| decision | `Decisions/{title:safe}` | `title`, `decided_on`, `status`, `meeting` | Context, Decision |
| action | `Actions/{title:safe}` | `title`, `status`, `owner`, `due`, `meeting` | |

A meeting has at least one attendee. A decision or an action belongs to exactly
one meeting. `role`, `organization`, `email`, `owner`, and `due` can stay empty.

Status values:

- meeting: `planned`, `held`, `cancelled`
- decision: `proposed`, `accepted`, `superseded`
- action: `open`, `waiting`, `done`, `dropped`

A title can have characters that a file name cannot have, such as `/`, `:`, or `?`.
The file then gets a safe name, and the note keeps its title: the action
`Call Ana: part two` is stored in `Actions/Call Ana - part two.md`.

## Links in both directions

A meeting lists its decisions and actions, and each of them names its meeting.
When you add one in an editor, write both links. Validation reports a link that
exists on one side only as an `inverse_mismatch` warning.

The tooling writes both links. This creates an action, and adds it to its meeting:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts create my-meetings action --set title="Call Ana: part two" --set meeting="[[2026-01-19 - Website design review]]" --schemas $SCHEMAS --write
```

Without `--write`, the command only shows what it will change.

## Views

- `meetings-by-date`: a table, newest first, with attendees, decisions, and actions
- `actions-by-status`: a board, with the nearest due date first
- `decisions`: a table, newest first

## Install

You need [Bun](https://bun.sh). Clone the three repositories side by side, and
install the dependencies of the tooling:

```sh
git clone https://github.com/DeveloPassion/TypedMarkSystemsMarketplace
git clone https://github.com/DeveloPassion/TypedMarkSpecification
git clone https://github.com/DeveloPassion/TypedMark
(cd TypedMark && bun install --frozen-lockfile)
```

Create your collection in a new folder, then validate it and print a view:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts instantiate TypedMarkSystemsMarketplace/systems/meeting-management my-meetings --name my-meetings --schemas $SCHEMAS
bun TypedMark/src/cli.ts validate my-meetings --schemas $SCHEMAS
bun TypedMark/src/cli.ts view my-meetings meetings-by-date --schemas $SCHEMAS
```

`my-meetings` is a folder of plain Markdown files. Open it in any editor. It
does not need this repository any more.

The collection starts with a short invented story: two people, two meetings,
one decision, and two actions. Delete these notes when you no longer need them.

## Update from an earlier version

`composition` in `my-meetings/typedmark.md` has the version that your collection has now.
These commands go from 0.4.0 to 0.5.0. For an earlier version, write it in the place
of `0.4.0`.

You need the three clones of [Install](#install). Get their newest state, and the
release that you have now in a folder of its own:

```sh
git clone --depth 1 --branch meeting-management-0.4.0 https://github.com/DeveloPassion/TypedMarkSystemsMarketplace meeting-management-0.4.0
for clone in TypedMarkSystemsMarketplace TypedMarkSpecification TypedMark; do git -C $clone pull; done
(cd TypedMark && bun install --frozen-lockfile)
```

First see what `upgrade` changes. Without `--write`, it writes nothing:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts validate my-meetings --schemas $SCHEMAS
bun TypedMark/src/cli.ts upgrade my-meetings --schemas $SCHEMAS
```

Correct the errors that `validate` lists, for example a link to a note that you
deleted: `update` stops when there is one. A link with the extension, such as
`[[Name.md]]`, can reach another note after the upgrade. `links` in the plan lists
each of them, and only when you run `upgrade` before `update`.

Then raise the collection to specification `0.5.0`, and update the system:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts upgrade my-meetings --schemas $SCHEMAS --write
bun TypedMark/src/cli.ts update my-meetings --from meeting-management-0.4.0/systems/meeting-management --to TypedMarkSystemsMarketplace/systems/meeting-management --schemas $SCHEMAS --write
bun TypedMark/src/cli.ts validate my-meetings --schemas $SCHEMAS
```

From 0.4.0, no note type, field, or view changes, and the commands change no note. From
an earlier version, a file gets a safe name when its title has a character such as `#`
or `[`, and the links to it follow. `moves` in the plan of `update` lists these files.

Your own changes stay. When you and the release changed the same file, `update` stops
and names it. Add `--keep` with this file for yours, or `--take` for the one of the
release.

When the collection also has Action Management, add `--source` with the folder of the
release of that system that the collection has now, for example
`--source action-management-0.4.0/systems/action-management`.

## In French

The names and descriptions of the note types, fields, and views also exist in
French. This shows a board with French column names:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts view my-meetings actions-by-status --language fr --schemas $SCHEMAS
```

Your notes do not change: the stored values, the headings, and the folders stay
in English. For another language, copy
`.typedmark/translations/meeting-management-fr.md`, and give the copy its own name, `locale`,
and texts.
