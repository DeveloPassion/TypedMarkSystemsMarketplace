---
specification_version: 0.5.0
history:
  - version: 0.1.0
    changes:
      - {op: add_note_type, note_type: idea}
      - {op: add_field, note_type: idea, field: title}
      - {op: add_field, note_type: idea, field: status}
      - {op: add_field, note_type: idea, field: captured_on}
      - {op: add_field, note_type: idea, field: became}
      - {op: add_note_type, note_type: goal}
      - {op: add_field, note_type: goal, field: title}
      - {op: add_field, note_type: goal, field: status}
      - {op: add_field, note_type: goal, field: parent}
      - {op: add_field, note_type: goal, field: due}
      - {op: add_field, note_type: goal, field: completed_on}
      - {op: add_note_type, note_type: plan}
      - {op: add_field, note_type: plan, field: title}
      - {op: add_field, note_type: plan, field: status}
      - {op: add_field, note_type: plan, field: parent}
      - {op: add_field, note_type: plan, field: due}
      - {op: add_field, note_type: plan, field: completed_on}
      - {op: add_note_type, note_type: project}
      - {op: add_field, note_type: project, field: title}
      - {op: add_field, note_type: project, field: status}
      - {op: add_field, note_type: project, field: parent}
      - {op: add_field, note_type: project, field: due}
      - {op: add_field, note_type: project, field: completed_on}
      - {op: add_note_type, note_type: task}
      - {op: add_field, note_type: task, field: title}
      - {op: add_field, note_type: task, field: status}
      - {op: add_field, note_type: task, field: parent}
      - {op: add_field, note_type: task, field: due}
      - {op: add_field, note_type: task, field: completed_on}
      - {op: add_view, view: ideas-to-review}
      - {op: add_view, view: tasks-by-due-date}
      - {op: add_view, view: tasks-by-status}
      - {op: add_view, view: work-breakdown}
  - version: 0.2.0
    changes: []
  - version: 0.3.0
    changes: []
  - version: 0.4.0
    changes:
      - {op: change_storage, note_type: idea}
      - {op: change_storage, note_type: goal}
      - {op: change_storage, note_type: plan}
      - {op: change_storage, note_type: project}
      - {op: change_storage, note_type: task}
  - version: 0.5.0
    changes: []
---

The first release of the system.
