---
specification_version: 0.1.0
view: work-breakdown
label: Work breakdown
description: Goals, with their plans, projects, and tasks below them.
query:
  specification_version: 0.1.0
  note_types: [goal, plan, project, task]
  select:
    - {kind: field, field: title, as: title}
    - {kind: note_type, as: type}
    - {kind: field, field: status, as: status}
    - {kind: field, field: due, as: due}
    - {kind: field, field: parent, as: parent}
  order_by:
    - {column: due, direction: asc, nulls: last}
    - {column: title, direction: asc}
presentation:
  layout: tree
  fields:
    - {column: title, label: Title}
    - {column: type, label: Type}
    - {column: status, label: Status}
    - {column: due, label: Due}
  tree:
    parent: parent
    writable: true
---
