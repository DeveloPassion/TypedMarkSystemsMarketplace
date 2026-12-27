---
specification_version: 0.4.0
note_type: meeting
label: Meeting
description: One meeting, with its attendees, agenda, minutes, decisions, and actions.
storage:
  folder_pattern: Meetings
  note_name_pattern: "{meeting_date} - {title:safe}"
inputs: [title, meeting_date, attendees]
frontmatter:
  title: {type: text, not_blank: true}
  meeting_date: {type: date, label: Date}
  status:
    type: text
    default_value: planned
    allowed_values: [planned, held, cancelled]
    states:
      planned: {role: scheduled}
      held: {done: true, outcome: success}
      cancelled: {done: true, outcome: failure}
  attendees:
    type: list
    description: The people in the meeting. At least one.
    min: 1
    items: {type: link, format: note_link, validate_exists: true, targets: [person]}
    relationship_kind: related_to
  decisions:
    type: list
    description: The decisions made in this meeting. Each one links back through its meeting field.
    default_value: []
    items: {type: link, format: note_link, validate_exists: true, targets: [decision]}
    relationship_kind: contains
    inverse: meeting
  actions:
    type: list
    description: The actions agreed in this meeting. Each one links back through its meeting field.
    default_value: []
    items: {type: link, format: note_link, validate_exists: true, targets: [action]}
    relationship_kind: contains
    inverse: meeting
relationships:
  belongs_to:
    allowed_note_types: {}
  related_to:
    allowed_note_types:
      person: {min: 1}
  contains:
    allowed_note_types:
      decision: {}
      action: {}
headings:
  required_h2:
    - {text: Agenda, description: What the meeting is about.}
    - {text: Minutes, description: What was said.}
  require_order: true
  capture_h2: Minutes
---

Create the decision and action notes, then list them here. A link that exists on
one side only is reported as `inverse_mismatch`.
