---
specification_version: 0.1.0
view: ideas-to-review
label: Ideas to review
description: The ideas without a decision, oldest first.
query:
  specification_version: 0.1.0
  note_types: [idea]
  where:
    kind: any
    predicates:
      - {kind: field, field: status, operator: equals, value: new}
      - {kind: field, field: status, operator: equals, value: exploring}
  select:
    - {kind: field, field: captured_on, as: captured_on}
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
  order_by:
    - {column: captured_on, direction: asc, nulls: last}
    - {column: title, direction: asc}
presentation:
  layout: table
  fields:
    - {column: captured_on, label: Captured}
    - {column: title, label: Idea}
    - {column: status, label: Status}
---
