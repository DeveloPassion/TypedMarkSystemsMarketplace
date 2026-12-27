---
specification_version: 0.4.0
note_type: action
label: Action
description: One thing that someone does after a meeting.
storage:
  folder_pattern: Actions
  note_name_pattern: "{title:safe}"
inputs: [title, owner, due, meeting]
frontmatter:
  title: {type: text, not_blank: true}
  status:
    type: text
    default_value: open
    allowed_values: [open, waiting, done, dropped]
    states:
      open: {role: active}
      waiting: {role: waiting}
      done: {done: true, outcome: success}
      dropped: {done: true, outcome: failure}
  owner:
    type: link
    format: note_link
    validate_exists: true
    targets: [person]
    relationship_kind: related_to
    nullable: true
  due: {type: date, nullable: true}
  meeting:
    type: link
    format: note_link
    validate_exists: true
    targets: [meeting]
    relationship_kind: belongs_to
    inverse: actions
relationships:
  belongs_to:
    allowed_note_types:
      meeting: {min: 1, max: 1}
  related_to:
    allowed_note_types:
      person: {}
---

Start the title with a verb, for example "Draft the sitemap".
