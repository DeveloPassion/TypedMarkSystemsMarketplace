---
specification_version: 0.4.0
note_type: goal
label: Goal
description: A result that you want, and how you will know that you have it.
storage:
  folder_pattern: Goals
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
    description: A larger goal that this goal is part of. It can stay empty.
    format: note_link
    validate_exists: true
    targets: [goal]
    relationship_kind: belongs_to
    nullable: true
  due: {type: date, nullable: true}
  completed_on: {type: date, label: Completed, nullable: true}
relationships:
  belongs_to:
    allowed_note_types:
      goal: {max: 1}
  related_to:
    allowed_note_types: {}
headings:
  required_h2:
    - {text: Why, description: Why the result matters.}
    - {text: Done when, description: What is true when you reach the goal.}
  require_order: true
---

Write the result as the title, for example "Speak Italian with our neighbors".
