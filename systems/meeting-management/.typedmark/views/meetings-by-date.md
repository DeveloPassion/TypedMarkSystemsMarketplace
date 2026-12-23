---
specification_version: 0.1.0
view: meetings-by-date
label: Meetings by date
description: Every meeting, newest first.
query:
  specification_version: 0.1.0
  note_types: [meeting]
  select:
    - {kind: field, field: meeting_date, as: date}
    - {kind: field, field: title, as: title}
    - {kind: field, field: status, as: status}
    - {kind: field, field: attendees, as: attendees}
    - {kind: field, field: decisions, as: decisions}
    - {kind: field, field: actions, as: actions}
  order_by:
    - {column: date, direction: desc}
    - {column: title, direction: asc}
presentation:
  layout: table
  fields:
    - {column: date, label: Date}
    - {column: title, label: Meeting}
    - {column: status, label: Status}
    - {column: attendees, label: Attendees}
    - {column: decisions, label: Decisions}
    - {column: actions, label: Actions}
---
