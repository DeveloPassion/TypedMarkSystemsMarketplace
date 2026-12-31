---
specification_version: 0.5.0
note_type: plan
label: Plan
description: The route to a goal, with the projects it needs and their order.
storage:
  folder_pattern: Plans
  note_name_pattern: "{title:safe}"
inputs: [title, parent, due]
frontmatter:
  title: {type: text, not_blank: true}
  status:
    type: text
    default_value: draft
    allowed_values: [draft, active, paused, done, dropped]
    states:
      draft: {role: backlog}
      active: {role: active}
      paused: {role: waiting}
      done: {done: true, outcome: success}
      dropped: {done: true, outcome: failure}
  parent:
    type: link
    description: The goal that this plan leads to.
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
    - {text: Approach, description: "How you will reach the goal, and what you leave out."}
    - {text: Steps, description: "The projects, in order."}
  require_order: true
---

A plan is optional. Write one when a goal needs several projects and their order
matters.
