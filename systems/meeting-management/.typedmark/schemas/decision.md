---
specification_version: 0.4.0
note_type: decision
label: Decision
description: One decision, with its context and the meeting that made it.
storage:
  folder_pattern: Decisions
  note_name_pattern: "{title:safe}"
inputs: [title, decided_on, meeting]
frontmatter:
  title: {type: text, not_blank: true}
  decided_on: {type: date}
  status:
    type: text
    default_value: proposed
    allowed_values: [proposed, accepted, superseded]
  meeting:
    type: link
    format: note_link
    validate_exists: true
    targets: [meeting]
    relationship_kind: belongs_to
    inverse: decisions
relationships:
  belongs_to:
    allowed_note_types:
      meeting: {min: 1, max: 1}
  related_to:
    allowed_note_types: {}
headings:
  required_h2: [Context, Decision]
  require_order: true
---

Write the decision as the title, for example "Launch the website in March".
