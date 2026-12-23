# Meeting Management

A TypedMark `0.1.0` system for meetings: who attended, what was on the agenda,
what was said, what was decided, and who does what next.

## Note types

| Type | Stored as | Fields | Sections |
| --- | --- | --- | --- |
| meeting | `Meetings/{meeting_date} - {title}` | `title`, `meeting_date`, `status`, `attendees`, `decisions`, `actions` | Agenda, Minutes |
| person | `People/{title}` | `title` (the name), `role`, `organization`, `email` | |
| decision | `Decisions/{title}` | `title`, `decided_on`, `status`, `meeting` | Context, Decision |
| action | `Actions/{title}` | `title`, `status`, `owner`, `due`, `meeting` | |

A meeting has at least one attendee. A decision or an action belongs to exactly
one meeting. `role`, `organization`, `email`, `owner`, and `due` can stay empty.

Status values:

- meeting: `planned`, `held`, `cancelled`
- decision: `proposed`, `accepted`, `superseded`
- action: `open`, `waiting`, `done`, `dropped`

## Links in both directions

A meeting lists its decisions and actions, and each of them names its meeting.
When you add one, write both links. Validation reports a link that exists on one
side only as an `inverse_mismatch` warning.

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
