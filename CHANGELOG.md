# Changelog

## v1.0.1 — Crisp Shorts Pacing & Viral Retention Blueprint (2026-12-30)
**Maintained by [Shanmukha RS (`@shanmukha73`)](https://github.com/shanmukha73)**

### Added
- **Crisp Shorts Duration Cap (`30–45s` target, `50s` max):** Keeps Shorts tight and rewatchable without cutting off genuine kills/clutches/arcs.
- **Viral Retention Blueprint:** Opening Hook (`0–3s`) → Lock-In Zone (`3–6s`) → Body Block 1 → Rehook 1 → Body Block 2 → Rehook 2 → Seamless Loop *(when natural)* → Aligned CTA + Lead Magnet.
- **README Visual Showcase:** Added real `9:16` Shorts thumbnails, `16:9` Long-Form thumbnails, live Clear-Zone frames, supported game logos row & YouTube `@DarthVaderXP` badge.

---

## v1.0.0 — Gaming Edition Public Release (2026-12-30)
**Maintained by [Shanmukha RS (`@shanmukha73`)](https://github.com/shanmukha73)**

### Added
- **Viral Retention Blueprint (`gaming-editor/SKILL.md`):** Opening Hook (`0–3s`) → Lock-In Zone (`3–6s`) → Body Block 1 → Rehook 1 → Body Block 2 → Rehook 2 → Seamless Loop *(when natural for Shorts)* → Aligned CTA + Lead Magnet!
- **`gaming-editor` skill (V6 Permanent Standard, Auto-Edit Beginner Mode):**
  - Primary-killer-only verification (NO assists or teammate kills counted as yours).
  - Sacred Aim / Action Clear-Zone (`y = 34%–68%` clear on Shorts; center clear on Long-Form).
  - Express Train banners (`y = 29%`), glossy die-cut Sticker-Slams, outer-corner `HAHA!` reactions, and spark-burst transitions.
  - Seamless `1080×1320` centered vertical framing + top-center circular facecam.
  - Real voice & teammate comms priority (Hindi/local language → natural English captions).
- **YouTube `2:3` Safe-Zone Clean Thumbnail Engine (`GamingCleanThumbTemplate.tsx`):**
  - Full-bleed hero frame, neon border, 2-line white/yellow headline lowered to `y >= 232px` (clears YouTube's `~175px` `2:3` grid crop), official game logo slot, and bold curved red arrow (`< 2 MB` JPG).
- **Turnkey Assets Bundled:**
  - 15 royalty-free CC0 SFX WAVs (`projects/_assets/sfx/`).
  - 3 royalty-free music tracks + beat grids (`projects/_assets/music/`).
  - Starter CS2 & GTA 6 thumbnail logos (`projects/_assets/logos/`).
  - Standalone `pipeline/tools/measure_word_timing.py` (auto CUDA/CPU).
  - Bundled `ai-virality-predictor` weights for `pipeline/tools/score_virality.py`.
- **Beginner Documentation:** `PROMPT_PLAYBOOK.md`, `CHECKLIST_FOR_USERS.txt`, `SETUP_TEMPLATE.md`, `CREDITS.md`, and `CONTRIBUTING.md`.
- **Bonus Skills:** `viral-explainer-pattern`, `3d-studio-explainer-pattern`, and `planning-table`.

### Fixed in Pre-Release Audit
- Restored exact TypeScript exports in `GamingCleanThumbTemplate.tsx`, `GamingMasterTemplate.tsx`, and `GamingShortsV6Template.tsx` to match `Root.tsx`.
- Fixed logo path loading in `GamingCleanThumbTemplate.tsx` to use `staticFile("_assets/logos/...")` instead of project-relative paths.
