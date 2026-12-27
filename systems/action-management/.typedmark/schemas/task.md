---
specification_version: 0.4.0
note_type: task
label: Task
description: One thing to do.
storage:
  folder_pattern: Tasks
  note_name_pattern: "{title:safe}"
inputs: [title, parent, due]
frontmatter:
  title: {type: text, not_blank: true}
  status:
    type: text
    default_value: todo
    allowed_values: [todo, doing, waiting, done, dropped]
    states:
      todo: {role: backlog}
      doing: {role: active}
      waiting: {role: waiting}
      done: {done: true, outcome: success}
      dropped: {done: true, outcome: failure}
  parent:
    type: link
    description: The project that this task is part of, or the larger task. It can stay empty.
    format: note_link
    validate_exists: true
    targets: [project, task]
    relationship_kind: belongs_to
    nullable: true
  due: {type: date, nullable: true}
  completed_on: {type: date, label: Completed, nullable: true}
relationships:
  belongs_to:
    allowed_note_types:
      project: {max: 1}
      task: {max: 1}
  related_to:
    allowed_note_types: {}
---

Start the title with a verb, for example "Buy the wood".
