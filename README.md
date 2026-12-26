# TypedMark Systems Marketplace

This repository holds a catalog of reusable
[TypedMark](https://github.com/DeveloPassion/TypedMarkSpecification) systems and
the source of its website. On
[the website](https://developassion.github.io/TypedMarkSystemsMarketplace/) you
can look at each system, download it as a folder of plain Markdown notes, or get
the commands that combine several systems into one collection.

| System | What it is for |
| --- | --- |
| [Meeting Management](systems/meeting-management/README.md) | Meetings, attendees, minutes, decisions, and actions |
| [Action Management](systems/action-management/README.md) | Ideas, goals, plans, projects, and tasks |
| [TypedMark Example](https://github.com/DeveloPassion/TypedMarkExample) | A minimal system to learn from |

## What is where

- `marketplace.json`: the catalog, in the format of the
  [marketplace catalog contract](https://developassion.github.io/TypedMarkSpecification/marketplace-catalog.html).
  Each entry is one release, pinned to a tag.
- `systems/`: the systems that live in this repository.
- `docs/`: the website. See [docs/README.md](docs/README.md).

To propose a system, read [CONTRIBUTING.md](CONTRIBUTING.md).
