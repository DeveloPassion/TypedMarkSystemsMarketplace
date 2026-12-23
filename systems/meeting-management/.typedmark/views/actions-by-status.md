---
specification_version: 0.1.0
view: actions-by-status
label: Actions by status
description: Every action on a board, the nearest due date first.
query:
  specification_version: 0.1.0
  note_types: [action]
  select:
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
    - {kind: field, field: owner, as: owner}
    - {kind: field, field: due, as: due}
    - {kind: field, field: meeting, as: meeting}
  order_by:
    - {column: due, direction: asc, nulls: last}
    - {column: title, direction: asc}
presentation:
  layout: board
  fields:
    - {column: title, label: Action}
    - {column: owner, label: Owner}
    - {column: due, label: Due}
    - {column: meeting, label: Meeting}
  board:
    column: status
    columns:
      - {value: open, label: Open}
      - {value: waiting, label: Waiting}
      - {value: done, label: Done}
      - {value: dropped, label: Dropped}
    writable: true
---
