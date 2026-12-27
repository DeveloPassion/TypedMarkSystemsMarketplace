---
specification_version: 0.4.0
note_type: project
label: Project
description: A piece of work with a clear end, made of tasks.
storage:
  folder_pattern: Projects
  note_name_pattern: "{title:safe}"
inputs: [title, parent, due]
frontmatter:
  title: {type: text, not_blank: true}
  status:
    type: text
    default_value: planned
    allowed_values: [planned, active, paused, done, dropped]
    states:
      planned: {role: scheduled}
      active: {role: active}
      paused: {role: waiting}
      done: {done: true, outcome: success}
      dropped: {done: true, outcome: failure}
  parent:
    type: link
    description: The plan or the goal that this project is part of. It can stay empty.
    format: note_link
    validate_exists: true
    targets: [plan, goal]
    relationship_kind: belongs_to
    nullable: true
  due: {type: date, nullable: true}
  completed_on: {type: date, label: Completed, nullable: true}
relationships:
  belongs_to:
    allowed_note_types:
      plan: {max: 1}
      goal: {max: 1}
  related_to:
    allowed_note_types: {}
headings:
  required_h2:
    - {text: Outcome, description: What exists when the project ends.}
    - {text: Notes, description: What you learn and decide on the way.}
  require_order: true
  capture_h2: Notes
---

A project ends. When the work never ends, for example "Stay in touch", it is not
a project.
