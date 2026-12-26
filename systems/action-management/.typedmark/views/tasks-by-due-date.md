---
specification_version: 0.1.0
view: tasks-by-due-date
label: Tasks by due date
description: Every open task on the day it is due. Tasks without a date wait in the backlog.
query:
  specification_version: 0.1.0
  note_types: [task]
  where:
    kind: any
    predicates:
      - {kind: field, field: status, operator: equals, value: todo}
      - {kind: field, field: status, operator: equals, value: doing}
      - {kind: field, field: status, operator: equals, value: waiting}
  select:
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
    - {kind: field, field: parent, as: parent}
    - {kind: field, field: due, as: due}
  order_by:
    - {column: due, direction: asc, nulls: last}
    - {column: title, direction: asc}
presentation:
  layout: calendar
  fields:
    - {column: title, label: Task}
    - {column: status, label: Status}
    - {column: parent, label: Part of}
  calendar:
    dates:
      - {column: due, label: Due}
    backlog: true
    writable: true
---
