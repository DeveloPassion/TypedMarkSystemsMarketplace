---
specification_version: 0.1.0
view: tasks-by-status
label: Tasks by status
description: Every task on a board, the nearest due date first.
query:
  specification_version: 0.1.0
  note_types: [task]
  select:
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
    - {kind: field, field: parent, as: parent}
    - {kind: field, field: due, as: due}
    - {kind: field, field: completed_on, as: completed_on}
  order_by:
    - {column: due, direction: asc, nulls: last}
    - {column: title, direction: asc}
presentation:
  layout: board
  fields:
    - {column: title, label: Task}
    - {column: parent, label: Part of}
    - {column: due, label: Due}
    - {column: completed_on, label: Completed}
  board:
    column: status
    columns:
      - {value: todo, label: To do}
      - {value: doing, label: Doing}
      - {value: waiting, label: Waiting}
      - {value: done, label: Done}
      - {value: dropped, label: Dropped}
    writable: true
---
