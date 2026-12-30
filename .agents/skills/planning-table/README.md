# The planning table

The live page is called **Quorum**. The skill is started with `/planning-table`.

Any team of personas plans something together, and you watch it live. 2 to 6 roles each write their part. A reviewer sends notes back, they fix them, and the reviewer checks again.

Nothing about the subject or the people is built in. A chef, a host and a bookkeeper work as well as a product manager and an architect.

![Three roles write their parts, each cloud of light is one of them](images/space.jpg)

Each cloud of light is one role, and the sheets are their documents, with their real text. When the reviewer reads one, it goes under the light:

![The reviewer, a regular guest, reads a document](images/review.jpg)

## Styles

Choose one before you start, or switch with the menu on the page while the team works. The first picture is **3D, space**, the default.

| 3D, ember | Paper | Terminal |
| --- | --- | --- |
| ![Ember, the 3D room in warm orange](images/ember.jpg) | ![Paper, a calm flat page](images/paper.jpg) | ![Terminal, green on black](images/terminal.jpg) |

The pictures are from the demo, with the team in `examples/restaurant.json`. The text on the sheets is made up.

## Install

Copy this folder to `~/.claude/skills/planning-table`, or to `.claude/skills/planning-table` in one project. Start a new Claude Code session if it doesn't show up. It needs Claude Code and Node.js. There is nothing else to install.

## Run

In Claude Code:

```
/planning-table Plan a small restaurant. Roles: Chef, Host, Bookkeeper. Reviewer: a regular guest. 2 rounds, paper style
```

Or type only `/planning-table`, and it asks. It opens the page, says how big the run is, and starts the agents only after your yes. Agents use your Claude tokens. The page itself doesn't.

## Try it without AI

From this folder. The team and its text are made up, and it takes about two minutes:

```
node app/demo.js
node app/demo.js --roles 5 --style ember
node app/demo.js --team examples/restaurant.json
```

Then open the address that it prints. Press Ctrl+C to stop.

## Your own team

Everything is in one file, `team.json`. Start from `examples/restaurant.json` or `examples/software.json`.

| Field | What it is |
| --- | --- |
| `title` | What the plan is about. It stands under the page's own name, Quorum |
| `started` | The time the run starts, in UTC. The skill fills it in |
| `rounds` | 1 to 4 |
| `style` | `space` (3D, default), `ember` (3D, warm), `paper` or `terminal`. The menu on the page changes it at any time |
| `roles` | 2 to 6. Each has `id`, `name`, `job`, and a `color` if you want |
| `reviewer` | `name`, `job` and `color`. "Critic" if you leave it out |
| `docs` | 1 to 8. Each has a `file` such as `01-menu.md`, an `owner` and a `title` if you want |
| `rules` | More rules for everyone |

To use a file of yours, say so: `/planning-table Use my team in ~/plans/restaurant/team.json`

## What is fixed

- The way of working: write, review, fix, review again. One reviewer, 2 to 6 roles, up to 8 documents, up to 4 rounds.
- The words on the page are in English.
- The live page reads the agents of Claude Code from `~/.claude/projects`. It answers only to your own computer and sends nothing out.

## What is inside

| File | What it does |
| --- | --- |
| `SKILL.md` | The instructions that Claude follows |
| `workflow.js` | The rounds. Everything in it comes from `team.json` and the brief |
| `app/server.js` | The live page's server |
| `app/index.html`, `app/flat.html` | The 3D styles, and the flat ones |
| `app/demo.js` | The demo |
| `app/watch.js` | Reports each step to the chat |
| `examples/` | Two teams to start from |
| `images/` | The pictures in this file |

three.js is MIT (`app/three/LICENSE`). Archivo and Zilla Slab are under the SIL Open Font License.
