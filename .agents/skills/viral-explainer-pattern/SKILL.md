---
name: viral-explainer-pattern
description: Default house pattern for vertical 9:16 60 FPS animated explainer shorts (based on AIHiringHumansV3): full-screen center-focused UI, Plus Jakarta Sans + IBM Plex Mono typography, single-word Figma selection-box top captions, MascotBot + 3D Particle Globe + orbiting rounded tiles + PromptBar, fast micro-cuts, and real CC0 video-replicate SFX transient-aligned over a ducked music bed mastered to -14 LUFS.
---

# Viral Explainer Pattern (Saved V3 Baseline)

Reference implementation:
- Composition: `remotion/src/AIHiringHumansV3.tsx` (`1080×1920`, `60 FPS`, `9:16`, ~`30–35s`)
- Audio mixer: `projects/ai_hiring_humans/work/audio_v3/build_mix.py`
- Latest output: `projects/ai_hiring_humans/out/ai_hiring_humans_v3_2027_60fps.mp4`

Use this pattern as the **default starting point for all future faceless / animated explainer shorts**, then improve on top of it per topic.

## 1. Visual Layout & Framing (Full-Screen, Center-Focused)
- **Never** leave tiny text/icons stranded at the top or bottom with an empty dark middle.
- **Hero zone:** `y = 260..1760`, `width = 920–970px` (85–92% of frame width) — bold cards, full-bleed grids, big charts, and 3D subjects dominate the center.
- **Background:** `#0A0A0D` radial vignette with subtle `90px` architectural grid (`rgba(255,255,255,0.035)`).
- **Card surface:** `rgba(18, 20, 26, 0.96)`, `borderRadius: 34–46px`, crisp `2–3.5px` colored/matte borders (`rgba(255,255,255,0.13)`).

## 2. Typography & Captions (Primary Theme Preserved)
- **Fonts:** `Plus Jakarta Sans` (`theme.font`, weights 600–800) + `IBM Plex Mono` (`theme.mono`, weights 500–700) for labels, code, bounties, and stats.
- **Accents:** Electric sky `#38BDF8`, indigo `#818CF8`, mascot orange `#E07A52`, emerald `#22C55E`, red `#EF4444`, amber `#F59E0B`, purple `#A855F7`.
- **Top-center Figma selection-box captions:**
  - `top: 108px`, centered, `56px` bold white text, max ~3 words per chunk.
  - Highlight **exactly ONE active word** (`idx === activeIdx` where `t >= word.start - 0.04`).
  - Active word box: `rgba(56,189,248,0.24)` fill, `3px solid #38BDF8` border, 4 white-bordered `12×12px` corner resize handles.

## 3. Signature Reusable Visual Beats
- **Full-bleed bento hook:** 12-card dimmed grid behind a giant centered headline slam card.
- **MascotBot (`MascotBot` SVG):** Chunky 3D-shaded orange block bot with moods (`happy`, `shock`, `work`, `wave`) interacting directly with UI cards, tumbling out of growth charts, standing atop the 3D globe, and stacking into a **10-bot pyramid (`1+2+3+4`)**.
- **PromptBar:** Recurring full-width bottom anchor (`960px` wide) displaying `/command` with blinking blue cursor and `+ Dispatch` pill.
- **Growth Dashboard:** Massive `100,000+` counter (`126px`) with live SVG `strokeDashoffset` curve draw.
- **3D Particle Globe:** `@remotion/three` `ThreeCanvas` (`1080×1080`) with 2,400 Fibonacci-sphere particles + orbiting `172×172px` rounded colorful app tiles (depth-scaled and z-sorted) + expanding barrier torus.
- **Task Cards / Viewfinder:** Sequential micro-cuts (`1.4–1.5s` each) with laser scan lines, camera corner brackets, shutter flash, and escrow payout toast.
- **Twist Finale:** Crossed-out old paradigm (`human.call(ai)`) flipping into glowing new paradigm (`ai.call(human)`) + bold bordered stamp (`YOU ARE THE API.`).

## 4. Pacing & Storytelling Structure (~30–35s)
1. **Hook (0–4s):** Challenge assumption (grid + slam) → hard cut reversal (`impact` + green stamp).
2. **Proof (4–9s):** Big animated statistic + drawing curve.
3. **Conflict (9–13s):** Abrupt contrast cut to core limitation/wall (`boom` + error shake).
4. **3D Explanation (13–16s):** Particle globe + orbiting icon tiles.
5. **Solution / Mechanism (16–20s):** Repo/API card → bot pyramid scaling.
6. **Rapid Visual Demos (20–28s):** 3–4 punchy sequential task cards + escrow/result toast.
7. **Twist & Payoff (28–33s):** Dead-stop music before final line → kinetic flip + memorable closing line.

## 5. Audio Design (CC0 `video-replicate` Library)
- **Assets location:**
  - SFX: `projects/_assets/sfx/*.wav` (15 CC0 WAVs: `whoosh`, `whoosh-short`, `whoosh-long`, `pop`, `click`, `shutter`, `tick`, `riser`, `impact`, `boom`, `ding`, `notify`, `glitch`, `paper`, `typing`).
  - Music beds: `projects/_assets/music/*.m4a` (`upbeat-pluck-112.m4a`, `lofi-calm-84.m4a`, `ambient-tension-70.m4a`).
- **Mixing rules:**
  - Align **first loud transient** (`-24 dB` peak threshold) to the picture event (`mode="hit"`), except risers/swells (`mode="start"`).
  - Duck music bed dynamically: `-19.5 dB` under speech, `-13 dB` in gaps.
  - **Dead-stop music** with short `0.18s` fade right before the twist/punchline.
  - One clean sound per event; repeating pops/ticks step down `-1.0 to -1.5 dB` each repeat.
  - Master final MP4 with FFmpeg `loudnorm=I=-14:TP=-1.0:LRA=7`, AAC `192k` `48 kHz` stereo, `-movflags +faststart`.
- **Voiceover:** Fast, punchy delivery (`en-US-BrianNeural` at `+22%` for drafts, or drop in a real human voice recording to replace), CUDA-aligned via WhisperX/faster-whisper (`torch\lib` on `PATH`).

## 6. QA & Render Workflow
1. Typecheck: `cd remotion && npx tsc --noEmit`.
2. Render half-scale preview stills across every scene (`--scale=0.5 --gl=angle --public-dir=../projects`).
3. **Inspect every still with `read_file`** — fix any overlap, clipping, or double-highlighted captions before full render.
4. Full render: `npx remotion render <Comp> <raw.mp4> --gl=angle --public-dir=../projects --concurrency=6 --codec=h264 --crf=18`.
5. Master audio + verify with `ffprobe` (`1080×1920`, `60/1 fps`, H.264 + AAC 48 kHz).
6. Note measured loudness vs. subjective audio ("measured, not heard").
