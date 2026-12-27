---
specification_version: 0.4.0
extensions:
  typedmark:queries: 0.1.0
  typedmark:systems: 0.1.0
  typedmark:translations: 0.1.0
  typedmark:views: 0.1.0
name: "@developassion/meeting-management"
label: Meeting Management
description: Meetings, the people who attend them, the decisions they make, and the actions that follow.
version: 0.4.0
keywords: [meetings, minutes, decisions, actions]
audiences: [individual, team]
publisher:
  name: DeveloPassion
license: MIT
scaffold:
  folders: [Meetings, People, Decisions, Actions]
  notes:
    - path: People/Alex Martin.md
      note_type: person
      values: {title: Alex Martin, role: Product manager, organization: Example Studio, email: alex@example.com}
    - path: People/Sam Rivera.md
      note_type: person
      values: {title: Sam Rivera, role: Designer, organization: Example Studio, email: sam@example.com}
    - path: Meetings/2026-01-12 - Website kickoff.md
      note_type: meeting
      from_template: starter/website-kickoff.md
      values:
        title: Website kickoff
        meeting_date: "2026-01-12"
        status: held
        attendees: ["[[People/Alex Martin]]", "[[People/Sam Rivera]]"]
        decisions: ["[[Decisions/Launch the website in March]]"]
        actions: ["[[Actions/Draft the sitemap]]", "[[Actions/Collect the customer quotes]]"]
    - path: Meetings/2026-01-19 - Website design review.md
      note_type: meeting
      from_template: starter/website-design-review.md
      values:
        title: Website design review
        meeting_date: "2026-01-19"
        attendees: ["[[People/Alex Martin]]", "[[People/Sam Rivera]]"]
    - path: Decisions/Launch the website in March.md
      note_type: decision
      from_template: starter/launch-the-website-in-march.md
      values:
        title: Launch the website in March
        decided_on: "2026-01-12"
        status: accepted
        meeting: "[[Meetings/2026-01-12 - Website kickoff]]"
    - path: Actions/Draft the sitemap.md
      note_type: action
      values:
        title: Draft the sitemap
        status: open
        owner: "[[People/Sam Rivera]]"
        due: "2026-01-19"
        meeting: "[[Meetings/2026-01-12 - Website kickoff]]"
    - path: Actions/Collect the customer quotes.md
      note_type: action
      values:
        title: Collect the customer quotes
        status: waiting
        owner: "[[People/Alex Martin]]"
        due: "2026-01-23"
        meeting: "[[Meetings/2026-01-12 - Website kickoff]]"
---

# Meeting Management

Record who attended each meeting, what was on the agenda, what was said, what
was decided, and who does what next.
