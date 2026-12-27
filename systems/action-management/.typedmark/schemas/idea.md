---
specification_version: 0.4.0
note_type: idea
label: Idea
description: Something that you could do, before you decide.
storage:
  folder_pattern: Ideas
  note_name_pattern: "{title:safe}"
inputs: [title, captured_on]
frontmatter:
  title: {type: text, not_blank: true}
  status:
    type: text
    default_value: new
    allowed_values: [new, exploring, promoted, dropped]
    states:
      new: {role: backlog}
      exploring: {role: active}
      promoted: {done: true, outcome: success}
      dropped: {done: true, outcome: failure}
  captured_on: {type: date, label: Captured, nullable: true}
  became:
    type: list
    description: The goal, plan, project, or task that this idea became.
    default_value: []
    items: {type: link, format: note_link, validate_exists: true, targets: [goal, plan, project, task]}
    relationship_kind: related_to
relationships:
  belongs_to:
    allowed_note_types: {}
  related_to:
    allowed_note_types:
      goal: {}
      plan: {}
      project: {}
      task: {}
---

An idea is not a promise. Keep it after you promote or drop it: it says where the
work came from, or why you said no.
