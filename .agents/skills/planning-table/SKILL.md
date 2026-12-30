---
name: planning-table
description: Multi-persona pre-production and planning studio (Quorum). 2 to 6 specialist roles draft their documents in parallel, a Reviewer/Critic grades them with blocker/major/minor JSON notes, and roles revise until ready (0 blockers, 0 major). Use for video pre-production (researcher + script writer + 3D director + retention critic), complex plans, or running the live Quorum 3D/2D viewer.
---

# The Planning Table — Quorum (Antigravity Edition)

A **Draft → Review → Revise** multi-agent planning room with a live visual dashboard (**Quorum**: `space`, `ember`, `paper`, or `terminal` styles, powered by bundled Three.js `0.188.0` + bloom).

## Presets (`examples/`)
- **`examples/video-explainer.json`** — Video & 3D explainer pre-production (**Researcher**, **Script Writer**, **3D Director**, Reviewer: **Retention Critic** → `01-facts.md`, `02-script.md`, `03-storyboard.md`)
- **`examples/software.json`** — Software architecture (**Product manager**, **UX designer**, **Architect**, Reviewer: **Critic**)
- **`examples/restaurant.json`** — General business planning (**Chef**, **Host**, **Bookkeeper**, Reviewer: **Regular guest**)

## Live Quorum Viewer / Demo (Zero AI Cost)
From `.agents/skills/planning-table/`:
```powershell
node app/demo.js --team examples/video-explainer.json --style space
node app/demo.js --roles 4 --rounds 2 --style ember
node app/demo.js --team examples/video-explainer.json --style paper
node app/demo.js --team examples/video-explainer.json --style terminal
```
Press `Ctrl+C` to stop. Switch styles anytime from the **Style** menu on the page or `?style=paper`.

## Antigravity Execution Workflow
1. **Confirm team & scope** using `ask_question` (never spawn a large multi-round team without user confirmation):
   - Team preset (`video-explainer.json`, `software.json`, or custom 2–6 roles + reviewer)
   - Rounds (`2` recommended; `1` for quick pass; `3–4` for major projects)
   - Style (`space` default, `ember`, `paper`, or `terminal`)
2. **Create a fresh plan folder** (e.g., `projects/<name>/plan/`):
   - Write `team.json` with UTC `started` timestamp.
   - Include a tight **brief** with real facts, target length, exact constraints, and what must not be touched.
3. **Run rounds using Antigravity `run_workflow` or `invoke_subagent`:**
   - **Draft (parallel):** Each role writes only its assigned doc (`01-facts.md`, `02-script.md`, `03-storyboard.md`).
   - **Review (sequential):** Reviewer reads **all** docs in the plan folder and writes `review-<n>.md` + `review-<n>.json` using the strict `CRIT` schema:
     ```json
     {
       "ready": false,
       "verdict": "Plain-English verdict",
       "ownerQuestions": [],
       "issues": [
         {
           "id": "R1-1",
           "owner": "writer",
           "severity": "blocker | major | minor",
           "where": "02-script.md §1",
           "problem": "Exact issue",
           "fix": "Specific fix"
         }
       ]
     }
     ```
   - **Gate:** `ready: true` **only** when **0 `blocker`** and **0 `major`** issues remain.
   - **Revise (parallel):** Each role answers every issue owned by its `id` or `"all"`, editing its file in place and appending `Round <n>` to `answers-<role_id>.md`.
4. **Report before rendering:** Present the final verdict, key decisions, and any open `ownerQuestions` to the user before kicking off long Remotion/Blender renders.

> **Note:** `app/server.js` watches `~/.claude/projects` when used inside Claude Code; in Antigravity, use `app/demo.js` to preview Quorum's 3D/2D styles or watch files in `projects/<name>/plan/`.
