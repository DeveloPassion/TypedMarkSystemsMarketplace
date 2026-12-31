---
specification_version: 0.5.0
history:
  - version: 0.1.0
    changes:
      - {op: add_note_type, note_type: person}
      - {op: add_field, note_type: person, field: title}
      - {op: add_field, note_type: person, field: role}
      - {op: add_field, note_type: person, field: organization}
      - {op: add_field, note_type: person, field: email}
      - {op: add_note_type, note_type: meeting}
      - {op: add_field, note_type: meeting, field: title}
      - {op: add_field, note_type: meeting, field: meeting_date}
      - {op: add_field, note_type: meeting, field: status}
      - {op: add_field, note_type: meeting, field: attendees}
      - {op: add_field, note_type: meeting, field: decisions}
      - {op: add_field, note_type: meeting, field: actions}
      - {op: add_note_type, note_type: decision}
      - {op: add_field, note_type: decision, field: title}
      - {op: add_field, note_type: decision, field: decided_on}
      - {op: add_field, note_type: decision, field: status}
      - {op: add_field, note_type: decision, field: meeting}
      - {op: add_note_type, note_type: action}
      - {op: add_field, note_type: action, field: title}
      - {op: add_field, note_type: action, field: status}
      - {op: add_field, note_type: action, field: owner}
      - {op: add_field, note_type: action, field: due}
      - {op: add_field, note_type: action, field: meeting}
      - {op: add_view, view: meetings-by-date}
      - {op: add_view, view: actions-by-status}
      - {op: add_view, view: decisions}
  - version: 0.2.0
    changes: []
  - version: 0.3.0
    changes: []
  - version: 0.4.0
    changes:
      - {op: change_storage, note_type: meeting}
      - {op: change_storage, note_type: person}
      - {op: change_storage, note_type: decision}
      - {op: change_storage, note_type: action}
  - version: 0.5.0
    changes: []
---

The first release of the system.
