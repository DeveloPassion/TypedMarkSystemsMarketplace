---
specification_version: 0.1.0
view: decisions
label: Decisions
description: Every decision, newest first.
query:
  specification_version: 0.1.0
  note_types: [decision]
  select:
    - {kind: field, field: decided_on, as: date}
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
    - {kind: field, field: meeting, as: meeting}
  order_by:
    - {column: date, direction: desc}
    - {column: title, direction: asc}
presentation:
  layout: table
  fields:
    - {column: date, label: Date}
    - {column: title, label: Decision}
    - {column: status, label: Status}
    - {column: meeting, label: Meeting}
---
