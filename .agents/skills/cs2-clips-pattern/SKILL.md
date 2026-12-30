---
name: cs2-clips-pattern
description: Default house pattern specifically for CS2 stream/VOD edits (Shorts 9:16, Long-Form 16:9, and SEO thumbnails). Covers red-border kill-banner detection + mandatory visual audit, weapon priority ordering (Pistols -> AWP -> Rifles/Clutches -> 1Ks), generous complete kills with zero dynamic playbackRate glitches, Hindi/Telugu->English strict word-synced Figma captions, upgraded clean facecam PiP, MascotBot live kill counter, louder BGM/SFX, and full-bleed 9:16 SEO thumbnails. Use for CS2 clips ONLY (not faceless explainers).
---

# CS2 Clips Pattern (Legacy Technical Reference — Superseded)

> **SUPERSEDED FOR LAYOUT, OVERLAYS & EDITING RULES:** For ALL future CS2 & GTA 6 **Shorts and Long-Form** videos, ALWAYS follow **`gaming-editor`** (`.agents/skills/gaming-editor/SKILL.md`, **V6 Permanent Standard**: Sacred Aim/Action Clear-Zone `y=34%–68%` clear, Express Trains at `y=29%`, corner Sticker-Slams & `HAHA!` bursts outside aim zone, seamless `1080×1320` centered FOV with `focusX: 54–58%`, top-center circle facecam, exact word-onset sync, NO assists, NO AI narrator, mandatory Dry-Run approval). Keep this file strictly for legacy red-border killfeed detection & CUDA Whisper reference.

Reference implementations:
- Kit: `remotion/src/cs2/CS2Kit.tsx` (`MiniMascotBot`, `KillCounterBot`, `FigmaCaptions`, `CleanFacecamPiP`)
- Video edits: `remotion/src/CS2V6.tsx` (`CS2ShortV6` 9:16, `CS2LongV6` 16:9) and `remotion/src/CS2V5.tsx` (tight fast-paced reference)
- Thumbnail: `remotion/src/CS2ShortThumb.tsx` (`1080×1920` full-bleed high-CTR PNG)
- Latest outputs:
  - Short: `projects/your_cs2_project/out/cs2_short_v6_60fps.mp4`
  - Long-Form: `projects/your_cs2_project/out/cs2_premier_highlights_v6_1080p60.mp4`
  - Thumbnail: `projects/your_cs2_project/out/cs2_short_thumbnail_9x16.png`

**Scope:** Apply this pattern **strictly to CS2 stream/gameplay clips**. For faceless explainers, use `viral-explainer-pattern`.

## 1. Kill Detection & Mandatory Visual Audit
- Scan top-right CS2 killfeed strip (`crop=540:320:1380:50`) with CUDA decode (`-hwaccel cuda`) for local-player red-bordered kill banners:
  - Pixel rule: `(r > 185) & (g < 70) & (b < 70) & ((r - g) > 125)`
  - Horizontal border rows: `rows >= 2` (and `red < 12000` to skip flashes/menus).
- **Mandatory visual audit:** Extract a frame at every candidate kill timestamp and inspect with `read_file` **before editing**. Immediately drop:
  - Death screens (player is the victim, not the killer).
  - Round-won / round-end black screens.
  - Empty angle holds with no kill.
- Confirm exact streamer name (`YOUR_CHANNEL`) is on the **left** side of the kill banner.

## 2. Weapon Priority Order
Order highlights in **both Shorts and Long-Form** by:
1. **Pistol rounds & pistol kills first** (`3K` / `2K` / `1K` — USP-S, R8, Deagle, Glock).
2. **AWP kills & flicks** (especially low-HP / multi-kills).
3. **Rifle multi-kills & clutches** (`AK-47`, `M4A1-S`, `M4A4`, match-point / smoke kills).
4. **Other crisp `1K` kills** (no titles on `1K` kills — just snap cleanly!).

## 3. Clip Cutting & Smooth Playback Rules
- **Always cut complete kills** (full peek, shot, and kill-banner completion) — never cut prematurely mid-kill or show only post-kill reloading/roaming tails.
- When user wants to trim later, use generous windows (`~12–18s` per round, `~8s` before `peak_t` to `~4s` after).
- **Never mutate `playbackRate` mid-clip** on Remotion `<OffthreadVideo>` — changing it dynamically causes backward time jumps/repeated footage. Keep `playbackRate={1}` constant.
- **No titles on `1K` kills** — show bold kinetic impact titles **only on multi-kills (`2K`/`3K`) and clutches**.
- **HUD-safe placement (16:9):**
  - Round/map/weapon badge on the left at `top: 305px, left: 34px` (**below CS2 radar, above facecam**).
  - `MascotBot` live kill counter (`KILLS 3K → ...`) on the right at `top: 270px, right: 34px` (**below red-bordered killfeed**).

## 4. Captions (Hindi/Telugu → English, Strictly Synced)
- Transcribe/translate with **`faster-whisper large-v3`** on CUDA `float16`:
  - `task="translate"` (converts Hindi/Telugu/Hinglish comms straight to English).
  - `vad_filter=False` (never drop gaming speech/shouts).
  - `word_timestamps=True`, `condition_on_previous_text=False`.
  - Prepend `pipeline/.venv/Lib/site-packages/torch/lib` to `PATH` / `os.add_dll_directory`.
- **Strict reveal timing (`FigmaCaptions`):**
  - Only show words where **`t >= word.start`** — **never** display upcoming words before they are spoken.
  - Hide chunk quickly after `lastWord.end + 0.55s`.
  - Style: `Plus Jakarta Sans` (`800` weight) + `IBM Plex Mono`, active word inside `#38BDF8` electric-blue Figma selection box with 4 white corner handles.

## 5. Upgraded Facecam PiP (9:16 Shorts)
- Tight zoom onto face & shoulders (`CleanFacecamPiP`) to **exclude overlapping CS2 text chat**.
- Grade lift: `contrast(1.1) saturate(1.14) brightness(1.06)`.
- Rounded glowing border (`borderRadius: 34px`, `3.5px` accent color) + `YOUR_CHANNEL` live pill.
- Place gameplay centered directly on crosshair (`top: 205..1325px`), captions between gameplay & facecam (`bottom: 455px`), facecam bottom-center (`bottom: 52px`).

## 6. Audio, SFX & Transitions
- **Louder gaming BGM:** `projects/_assets/music/upbeat-pluck-112.m4a` at `0.20–0.28` volume (stronger energy than explainer videos).
- **Punchy CC0 `video-replicate` SFX:** `whoosh-short`, `boom`, `impact`, `shutter`, `glitch`, `pop`, `ding` at `0.42–0.62` volume on clip transitions.
- Subtle white-flash (`opacity: 0.25–0.42`, `< 0.11s`) + smooth entrance zoom on cuts.
- Master final MP4s to **`-14 LUFS / -1.0 dBTP`**, AAC `192k` `48 kHz` stereo, `-movflags +faststart`.

## 7. Thumbnail Pattern & SEO Pack (Superseded → Clean Logo + Arrow Standard)
> **Use the permanent saved pattern in `gaming-editor/SKILL.md` (`remotion/src/GamingCleanThumbTemplate.tsx`) for ALL future gaming thumbnails (CS2 & GTA 6, Shorts `9:16` and Long-Form `16:9`):**
- Full-bleed single hero gameplay frame + bright neon outer border (`#FBBF24` amber for CS2, `#FDE047` yellow for GTA 6).
- Giant 2-line white + yellow headline (thick black stroke, max 2–4 words per line).
- Saved official logo directly underneath: `projects/_assets/logos/cs2_logo.png` (CS2) or `projects/_assets/logos/gta6_logo.png` (GTA 6 transparent cutout).
- One bold curved red arrow with white outline pointing at the hero action.
- Sharp **JPG under `2 MB`**, verified against **real measured YouTube `2:3` center crop (`top >= 225px` — YouTube slices `~175px` off top & bottom on Shorts grids!)**, mobile bottom title/views bar (`y <= 1520px`), & Long-Form bottom-right duration pill.
- Deliver ready-to-paste **Title, Description, Hashtags, comma-separated Tags, and Pinned Comment**.

## Ongoing Improvement Targets
- Tighten caption translation accuracy further (spot-check Hinglish/Telugu slang).
- Refine fast-paced beat-synced multi-kill transitions without cutting off peeks or kill confirmations.
- Keep prioritizing the strongest clips by weapon tier (`Pistols → AWP → Rifles → 1Ks`).
