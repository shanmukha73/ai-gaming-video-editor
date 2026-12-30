# AI Gaming Video Editor — Template Rules

An agentic video editing system powered by Google Antigravity + Remotion + FFmpeg + Whisper. Built first for **gaming creators** (CS2, GTA 6, FPS highlights, stream VODs, Shorts, Long-Form & YouTube-safe thumbnails), and also includes **bonus skills for faceless 3D/2D explainers**.

## Installed Skills (`.agents/skills/`)
- **`setup-editor`**: First-time setup wizard (installs dependencies, benchmarks GPU/CPU, sets spoken language, layout & audio preferences).
- **`gaming-editor`**: **Primary gaming editing system** (V6 Permanent Standard, **Auto-Edit Beginner Mode** — asks only quick essential questions if missing, then edits & renders straight through without blocking on a technical script approval!), primary-killer-only verification (NO assists), seamless `1080x1320` centered vertical gameplay + top-center circle facecam, **Sacred Aim/Action Clear-Zone** (Shorts `y = 34%-68%` clear; Express Trains at `y = 29%`, corner Sticker-Slams & `HAHA!` bursts outside aim zone), Hindi/local-language-first comprehension to natural English captions, exact word-onset sync, complete head-to-tail arcs, honest `ai-virality-predictor` scoring, and YouTube-safe `2:3` thumbnail pattern (`top >= 225px`, official logo from `projects/_assets/logos/`, 1 curved red arrow, `< 2 MB` JPG).
- **`cs2-clips-pattern`**: Legacy CS2 red-border killfeed detection & CUDA Whisper technical reference (superseded by `gaming-editor` for layout, thumbnails & dry-run rules).
- **`cut`**: Full talking-head / tutorial workflow — sync, transcribe, retake cuts, semantic pauses, privacy blurs, 720p draft -> 4K final.
- **`motion`**: Word-anchored motion graphics, chapter cards, music ducking & SFX.
- **`shorts`**: Vertical `1080x1920` Shorts cut from long-form projects or raw clips.
- **`description`**: Validated YouTube chapters, SEO descriptions, tags & pinned comments.
- **`planning-table`**: Multi-agent Draft -> Review -> Revise pre-production workflow.
- **`viral-explainer-pattern`** & **`3d-studio-explainer-pattern`**: Bonus saved patterns for faceless animated explainers.

## Quick Start
1. Open this folder as a Project in Google Antigravity.
2. Run `/setup-editor` and follow the guided setup.
3. Bundled SFX, music, starter CS2/GTA 6 logos, virality weights, and `measure_word_timing.py` are ready inside `projects/_assets/` and `pipeline/tools/`.
4. Edit any gaming stream simply by pasting its file path (e.g., *"Edit this gaming video into a Short and Long-Form with thumbnail: `<path>`"*) — the AI asks only quick missing details (like your in-game name or webcam corner) and handles the rest automatically!

**Sacred Originals Rule:** Never modify, move, or rename raw recordings. Inputs live inside `projects/<name>/`.

---
**Gaming Edition by [Shanmukha RS (@shanmukha73)](https://github.com/shanmukha73)** • [www.everyly.in](https://www.everyly.in) • See [`CREDITS.md`](./CREDITS.md) for upstream attribution.