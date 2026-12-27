---
specification_version: 0.4.0
note_type: person
label: Person
description: Someone who attends meetings or owns actions.
storage:
  folder_pattern: People
  note_name_pattern: "{title:safe}"
inputs: [title, role, organization, email]
frontmatter:
  title: {type: text, not_blank: true, label: Name}
  role: {type: text, nullable: true}
  organization: {type: text, nullable: true}
  email: {type: text, nullable: true}
---

Only the name is required.
