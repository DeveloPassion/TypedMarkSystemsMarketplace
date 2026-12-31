# Action Management

A TypedMark `0.5.0` system for getting things done: capture an idea, decide what
it becomes, split the work, and see what is left.

A plan is the route to a goal: it says which projects you need, in which order,
and why. A project is one piece of that work, and it ends.

## Note types

| Type | What it is | Stored as | Sections |
| --- | --- | --- | --- |
| idea | Something that you could do, before you decide | `Ideas/{title:safe}` | |
| goal | A result that you want | `Goals/{title:safe}` | Why, Done when |
| plan | The route to a goal | `Plans/{title:safe}` | Approach, Steps |
| project | A piece of work with a clear end, made of tasks | `Projects/{title:safe}` | Outcome, Notes |
| task | One thing to do | `Tasks/{title:safe}` | |

You do not need all five. A list of tasks is a good start. Add a project when
some tasks belong together, a goal when you want to remember why, and a plan
when a goal needs several projects.

## Fields

Every note needs `note_type`. Write the `title` too, because the views show the
path of a note that has none. A goal, a plan, and a project also need their
section headings, even when the sections are empty. All the other fields are
optional.

Goals, plans, projects, and tasks have the same five fields.

| Field | What it holds |
| --- | --- |
| `title` | The name of the note. It gives the name of the file |
| `status` | See below |
| `parent` | A link to the note that this one is part of |
| `due` | The last day for it |
| `completed_on` | The day you finished it |

An idea has `title`, `status`, `captured_on` (the day you had it), and `became`
(links to the goal, plan, project, or task that it became).

Status values, with the default first:

- idea: `new`, `exploring`, `promoted`, `dropped`
- goal and project: `planned`, `active`, `paused`, `done`, `dropped`
- plan: `draft`, `active`, `paused`, `done`, `dropped`
- task: `todo`, `doing`, `waiting`, `done`, `dropped`

You can leave out a status that is the default: a task without a status stands in
the column "To do" of the board. When you drop a project, drop its open tasks too:
the task views show each task by its own status.

## Titles

The title also gives the name of the file. A title can have characters that a file
name cannot have, such as `/`, `:`, or `?`. The file then gets a safe name, and
the note keeps its title: a task with the title `Call Ana: part two` is stored in
`Tasks/Call Ana - part two.md`. Two notes of one type cannot have the same file
name.

To change a title, use the `edit` command. It renames the file and updates the
links to it. [Install](#install) shows how to get the tooling:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts edit my-actions "Tasks/Buy the wood.md" --set title="Buy the larch boards" --schemas $SCHEMAS --write
```

## One link upward

Each note names its parent in the field `parent`. You write this link once, and
the view `work-breakdown` shows the other direction. A plan also names its
projects in its Steps section, to give their order. The tree reads only `parent`,
so set it in each project of the plan.

| Note | Its parent can be |
| --- | --- |
| goal | a larger goal |
| plan | a goal |
| project | a plan or a goal |
| task | a project or a larger task |

A parent can always stay empty.

## From an idea to a finished task

Each step is a Markdown file that you create or change in your editor.

1. Capture the idea in `Ideas/Host a street party.md`:

   ```markdown
   ---
   note_type: idea
   title: Host a street party
   status: new
   captured_on: 2027-03-01
   ---
   ```

2. You decide to do it. Create `Projects/Organize the street party.md`:

   ```markdown
   ---
   note_type: project
   title: Organize the street party
   status: active
   due: 2027-06-19
   ---

   ## Outcome

   The whole street eats together on one evening in June.

   ## Notes
   ```

3. In the idea, change `status` to `promoted` and add the link:

   ```yaml
   status: promoted
   became: ["[[Projects/Organize the street party]]"]
   ```

4. Create `Tasks/Ask the town for a permit.md`:

   ```markdown
   ---
   note_type: task
   title: Ask the town for a permit
   status: todo
   parent: "[[Projects/Organize the street party]]"
   due: 2027-04-10
   ---
   ```

5. When the task is finished, change `status` to `done` and add
   `completed_on: 2027-04-02`.

The files in `.typedmark/templates/` have every field and section of a new note.

The tooling can also create a note. Without `--write`, it shows the note, and
the values that you can still give:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts create my-actions task --set title="Call Ana: part two" --schemas $SCHEMAS --write
```

## Views

- `tasks-by-status`: a board, with the nearest due date first, and the day you finished each task
- `tasks-by-due-date`: a calendar of the open tasks, with a backlog for the tasks without a date
- `work-breakdown`: a tree of goals, plans, projects, and tasks
- `ideas-to-review`: a table of the ideas without a decision, oldest first

## Install

You need [Bun](https://bun.sh). Clone the three repositories side by side, and
install the dependencies of the tooling:

```sh
git clone https://github.com/DeveloPassion/TypedMarkSystemsMarketplace
git clone https://github.com/DeveloPassion/TypedMarkSpecification
git clone https://github.com/DeveloPassion/TypedMark
(cd TypedMark && bun install --frozen-lockfile)
```

Create your collection in a new folder, then validate it and print a view. On
Windows, run these commands in Git Bash:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts instantiate TypedMarkSystemsMarketplace/systems/action-management my-actions --name my-actions --schemas $SCHEMAS
bun TypedMark/src/cli.ts validate my-actions --schemas $SCHEMAS
bun TypedMark/src/cli.ts view my-actions work-breakdown --schemas $SCHEMAS
```

`my-actions` is a folder of plain Markdown files. Open it in any editor. It
does not need this repository any more.

The collection starts with a short invented story: an idea that became a goal,
with one plan, two projects, and their tasks. Delete these notes when you no
longer need them.

## Update from an earlier version

`composition` in `my-actions/typedmark.md` has the version that your collection has now.
These commands go from 0.4.0 to 0.5.0. For an earlier version, write it in the place
of `0.4.0`.

You need the three clones of [Install](#install). Get their newest state, and the
release that you have now in a folder of its own:

```sh
git clone --depth 1 --branch action-management-0.4.0 https://github.com/DeveloPassion/TypedMarkSystemsMarketplace action-management-0.4.0
for clone in TypedMarkSystemsMarketplace TypedMarkSpecification TypedMark; do git -C $clone pull; done
(cd TypedMark && bun install --frozen-lockfile)
```

First see what `upgrade` changes. Without `--write`, it writes nothing:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts validate my-actions --schemas $SCHEMAS
bun TypedMark/src/cli.ts upgrade my-actions --schemas $SCHEMAS
```

Correct the errors that `validate` lists, for example a link to a note that you
deleted: `update` stops when there is one. A link with the extension, such as
`[[Name.md]]`, can reach another note after the upgrade. `links` in the plan lists
each of them, and only when you run `upgrade` before `update`.

Then raise the collection to specification `0.5.0`, and update the system:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts upgrade my-actions --schemas $SCHEMAS --write
bun TypedMark/src/cli.ts update my-actions --from action-management-0.4.0/systems/action-management --to TypedMarkSystemsMarketplace/systems/action-management --schemas $SCHEMAS --write
bun TypedMark/src/cli.ts validate my-actions --schemas $SCHEMAS
```

From 0.4.0, no note type, field, or view changes, and the commands change no note. From
an earlier version, a file gets a safe name when its title has a character such as `#`
or `[`, and the links to it follow. `moves` in the plan of `update` lists these files.

Your own changes stay. When you and the release changed the same file, `update` stops
and names it. Add `--keep` with this file for yours, or `--take` for the one of the
release.

When the collection also has Meeting Management, add `--source` with the folder of the
release of that system that the collection has now, for example
`--source meeting-management-0.4.0/systems/meeting-management`.

## In French

The names and descriptions of the note types, fields, and views also exist in
French. This shows a board with French column names:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts view my-actions tasks-by-status --language fr --schemas $SCHEMAS
```

Your notes do not change: the stored values, the headings, and the folders stay
in English. For another language, copy
`.typedmark/translations/action-management-fr.md`, and give the copy its own name, `locale`,
and texts.

## With Meeting Management

This system works in one collection with
[Meeting Management](../meeting-management/README.md). They share no note type,
folder, or view. An action is what someone agreed to do in a meeting, and it has
an owner. A task is a part of your own work. When an action is more than one
step, create a project for it.

If you have a collection with meetings already, add this system to it. Without
`--write`, the command only shows what it will change:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts add my-meetings --system TypedMarkSystemsMarketplace/systems/action-management --schemas $SCHEMAS --write
```

To start with both, create the collection from the two systems:

```sh
SCHEMAS=TypedMarkSpecification/schema/json-schema
bun TypedMark/src/cli.ts compose my-work --name my-work --description "Meetings and actions" --source TypedMarkSystemsMarketplace/systems/meeting-management --source TypedMarkSystemsMarketplace/systems/action-management --schemas $SCHEMAS
```
