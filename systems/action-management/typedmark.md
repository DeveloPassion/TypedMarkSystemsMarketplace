---
specification_version: 0.4.0
extensions:
  typedmark:queries: 0.1.0
  typedmark:systems: 0.1.0
  typedmark:translations: 0.1.0
  typedmark:views: 0.1.0
name: "@developassion/action-management"
label: Action Management
description: "Ideas, goals, plans, projects, and tasks: from a first thought to the work that gets done."
version: 0.4.0
keywords: [ideas, goals, plans, projects, tasks]
audiences: [individual, team]
publisher:
  name: DeveloPassion
license: MIT
scaffold:
  folders: [Ideas, Goals, Plans, Projects, Tasks]
  notes:
    - path: Ideas/Grow vegetables at home.md
      note_type: idea
      from_template: starter/grow-vegetables-at-home.md
      values:
        title: Grow vegetables at home
        status: promoted
        captured_on: "2027-01-09"
        became: ["[[Goals/Eat our own vegetables this summer]]"]
    - path: Ideas/Collect rainwater for the garden.md
      note_type: idea
      from_template: starter/collect-rainwater-for-the-garden.md
      values:
        title: Collect rainwater for the garden
        status: exploring
        captured_on: "2027-02-14"
    - path: Ideas/Keep two chickens.md
      note_type: idea
      from_template: starter/keep-two-chickens.md
      values:
        title: Keep two chickens
        captured_on: "2027-02-21"
    - path: Ideas/Build a greenhouse.md
      note_type: idea
      from_template: starter/build-a-greenhouse.md
      values:
        title: Build a greenhouse
        status: dropped
        captured_on: "2027-01-16"
    - path: Goals/Eat our own vegetables this summer.md
      note_type: goal
      from_template: starter/eat-our-own-vegetables-this-summer.md
      values:
        title: Eat our own vegetables this summer
        status: active
        due: "2027-08-31"
    - path: Plans/Start small and learn.md
      note_type: plan
      from_template: starter/start-small-and-learn.md
      values:
        title: Start small and learn
        status: active
        parent: "[[Goals/Eat our own vegetables this summer]]"
        due: "2027-05-15"
    - path: Projects/Build two raised beds.md
      note_type: project
      from_template: starter/build-two-raised-beds.md
      values:
        title: Build two raised beds
        status: active
        parent: "[[Plans/Start small and learn]]"
        due: "2027-03-28"
    - path: Projects/Sow the first vegetables.md
      note_type: project
      from_template: starter/sow-the-first-vegetables.md
      values:
        title: Sow the first vegetables
        parent: "[[Plans/Start small and learn]]"
        due: "2027-05-15"
    - path: Tasks/Measure the sunny corner.md
      note_type: task
      values:
        title: Measure the sunny corner
        status: done
        parent: "[[Projects/Build two raised beds]]"
        due: "2027-02-28"
        completed_on: "2027-02-27"
    - path: Tasks/Buy the wood.md
      note_type: task
      values:
        title: Buy the wood
        status: doing
        parent: "[[Projects/Build two raised beds]]"
        due: "2027-03-13"
    - path: Tasks/Compare the prices of two sawmills.md
      note_type: task
      values:
        title: Compare the prices of two sawmills
        status: done
        parent: "[[Tasks/Buy the wood]]"
        due: "2027-03-06"
        completed_on: "2027-03-05"
    - path: Tasks/Borrow a trailer.md
      note_type: task
      from_template: starter/borrow-a-trailer.md
      values:
        title: Borrow a trailer
        status: waiting
        parent: "[[Tasks/Buy the wood]]"
        due: "2027-03-12"
    - path: Tasks/Fill the beds with soil.md
      note_type: task
      values:
        title: Fill the beds with soil
        parent: "[[Projects/Build two raised beds]]"
        due: "2027-03-27"
    - path: Tasks/Order the seeds.md
      note_type: task
      values:
        title: Order the seeds
        parent: "[[Projects/Sow the first vegetables]]"
        due: "2027-03-20"
    - path: Tasks/Sharpen the garden tools.md
      note_type: task
      from_template: starter/sharpen-the-garden-tools.md
      values:
        title: Sharpen the garden tools
---

# Action Management

Capture an idea, decide what it becomes, and see the work that is left.
