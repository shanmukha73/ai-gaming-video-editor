---
name: 3d-studio-explainer-pattern
description: Saved flagship pattern for vertical 9:16 60 FPS 3D product-style kinetic typography explainers (based on Top5SkillsV2 — 45–55s tightened master) AND the matching Before-After high-CTR thumbnail layout. Uses unified Anton + Plus Jakarta Sans, deep forest/emerald/cream/orange/gold palette, circular 3D floating pedestal, real beveled extruded 3D geometry with high-DPI readable CanvasTextures, pronounced collision & shockwave transitions, exact VO-synced headings & CTAs, two-phase climax ending (tension hold → sunburst/gold/coin payoff), 72px 2-3 word Anton captions, and 56+ transient-aligned CC0 SFX mastered to -14 LUFS.
---

# 3D Studio Explainer Pattern (Saved Flagship Baseline — V2)

Reference implementations:
- Composition: `remotion/src/Top5SkillsV2.tsx` (`1080×1920`, `60 FPS`, `9:16`, **49.17s** tight master)
- Previous extended baseline: `remotion/src/Top5SkillsFinal3D.tsx` (`69.00s`)
- Thumbnail: `remotion/src/Top5SkillsThumb.tsx` (`1080×1920` Before → After viral cover)
- Latest approved outputs:
  - Video: `projects/your_3d_project/out/your_3d_project_V2_60fps.mp4` (`49.17s`, `-14 LUFS`)
  - Thumbnail: `projects/your_3d_project/out/your_3d_project_thumbnail_9x16.png`

## 1. Format & Pacing (Strict 45–55s Sweet Spot)
- **Target Duration:** **45–55 seconds** (aim **48–52s**) for high Reels/Shorts retention.
- **Don't rush narration:** Tighten the **script** (~130–145 words total), NOT the TTS speed. Use `edge-tts` (`en-US-BrianNeural`) at **`+15%`** (natural, confident pace) with `0.14s` breathing gaps between scenes and `0.85s` tail after the CTA.

## 2. Visual Design System & Readability Standards
- **Palette:** Deep Forest Green (`#0C291E`), Bright Emerald (`#16C96D` / `#20E080`), Warm Ivory/Cream (`#F2EDE3`), Orange Accent (`#F97316`), Gold (`#F5B82E`), Dark Slate (`#0E1613`).
- **Backdrop cycling:** Alternate **Forest → Cream → Mint → Forest** per scene so energy never goes flat.
- **Continuous 3D Studio Stage:** Circular floating ivory pedestal (`cylinderGeometry`) with dark glossy clearcoat platter and glowing emerald/gold neon torus rim that bounces slightly on impacts.
- **Typography (Unified & Mobile-Readable Everywhere!):**
  - **Hero headlines:** **`Anton`** (`@remotion/google-fonts/Anton`, uppercase, `116–156px` sized per title length with `whiteSpace: "nowrap"`, optional italic hook!).
  - **Kicker labels:** **`Plus Jakarta Sans`** weight 800, **`46px`** minimum (`letterSpacing: "0.12em"`).
  - **Number plates:** `Anton` **`52px`** title + `Plus Jakarta Sans` weight 800 **`32px`** subtitle (never below `30px`!).
  - **Captions:** **`Anton` `72px`**, 2–3 word phrases (`bottom: 108px`), active word pops with `scale(1.08)` + orange/dark pill highlight, hides cleanly during pauses (`end + 0.38s`).
  - **3D `CanvasTexture`s:** Render at high DPI (`512–1024px`) using loaded `Anton` + `Plus Jakarta Sans` ONLY (never fallback `sans-serif`/`monospace`), with supporting subtext **`40–68px`** minimum so it stays crisp on mobile.
- **Heading-to-Narration Consistency:** Skill headers and number plates MUST match the exact terminology spoken in the voiceover (e.g., `"DATA & AI LITERACY"`, `"SALES & PERSUASION"` — never shorten inconsistently).

## 3. Product-Grade 3D Object Standards
- Use **real procedural geometry** instead of raw cylinders/boxes:
  - **Upright Signs (e.g. `STOP`):** Solid colored beveled octagon cylinder + dead-level front `planeGeometry` (`transparent: true`) so text is **100% upright** (never rely on rotated `CylinderGeometry` cap UVs!).
  - **Gears:** `THREE.Shape` + `THREE.ExtrudeGeometry` with beveled teeth & axle hole.
  - **Funnels:** Smooth curved `THREE.LatheGeometry` with torus rims.
  - **Phones / Monitors / Cards / Cubes / Billboards:** Rounded beveled `ExtrudeGeometry` slabs with crisp high-DPI UI screens.
  - **Charts:** Always give enough vertical headroom on the backplate so the tallest bar never clips chart title metrics (e.g., `DECISION ROI +$240K`).
  - **Ambient depth:** Frame-safe `<instancedMesh>` motes positioned wide (`r >= 2.75`, `z <= -0.55`) so diamonds **never** pierce through hero card text.
- **Lighting:** Hemisphere fill (`1.32`) + front key directional (`2.75`) + cool sky rim (`1.2`) + point fill (`1.7–2.4`). Keep `metalness` balanced (`0.22–0.55`) so gold/orange/emerald never turn muddy brown.
- **Camera shake rule:** Apply impact shake **strictly inside the 3D `<ThreeCanvas>` camera**, NEVER via `translate()` on `<AbsoluteFill>` (avoids black edge bars).

## 4. High-Intensity Collisions & Physical Transformations
Every scene change combines **both** strong elastic entrance physics AND distinct exit transformations:
- **Entry shockwave torus (`ShockwaveRing`)** expanding outward from the pedestal on every seam + subtle pedestal dip bounce + brief white/gold impact flash pulse.
- **Distinct mechanisms:**
  - Punch-in from camera lens (`z: 4.4 → 0.1`)
  - Stamp slam from `z: +3.8` with recoil shake & shockwave (card value stays peekable behind stamp)
  - Card-fan burst outward toward camera lens
  - Gears & monitor swing-lock from opposite sides → lens wipe zoom (`z → 7.2`)
  - Chart erupts upward through pedestal → crashes hard off-screen left (`x → -8.4`)
  - Funnel drops from sky → 360° forward flip plunge
  - Phone whip-spins (`720°+`) → zooms off right
  - Padlock shackle drops & snaps shut → explosive shard burst exit
  - Camera dolly-through the 3D donut ring (`scale → 3.2`)
  - **Dual-cube violent collision:** Accelerate together on exact keyword timestamp → heavy camera shake + expanding gold shockwave + **12 flying spark octahedrons** → luminous gold diamond (`scale 1.12`)

## 5. Two-Phase Climax Ending & Delayed CTAs
Never end on a flat static sign! Split the ending into **3 exact VO-synced beats**:
1. **Phase A (Tension Hold):** During the music **dead-stop** line (e.g., *"Knowing a skill won't make you rich."*), hold dark Forest mood with muted contrast card (`JUST A SKILL = $0 LEVERAGE`).
2. **Phase B (Explosive Payoff):** On the exact punchline word (`"Monetizing"`), hard-switch Forest → bright Mint + **rotating sunburst rays** + gold/emerald double shockwave rings + golden diamond crown + gold-trimmed `MONETIZE IT` billboard + **10 ridged gold coins framing left/right flanks** (NEVER crossing in front of billboard text!) + triumphant music drop + boom SFX.
3. **Phase C (Delayed CTA Plate):** Reveal **`[✓] SAVE THIS VIDEO`** (gold-bordered glowing plate) **ONLY** at the exact timestamp in `vo_words_v2.json` when the narrator says `"Save"`.

## 6. Audio & Beat-Sync
- Detect real BPM/beats with `pipeline/tools/beat_detect.py` (`librosa 1.0.1`).
- Use CC0 `video-replicate` SFX (`projects/_assets/sfx/*.wav`) transient-aligned (`mode="hit"`), ducked music bed (`-18.5 dB` speaking, `-12.0 dB` gaps), dead-stop before the twist, triumphant drop on the payoff.
- Master final MP4 to **`-14 LUFS / -1.0 dBTP`**, AAC `192k` `48 kHz` stereo, `-movflags +faststart`.

## 7. Signature Thumbnail Pattern (Before → After Split)
Use `remotion/src/Top5SkillsThumb.tsx` (`1080×1920`, or `1080×1350` for feed):
1. **Deep forest/black backdrop** with soft emerald radial glow behind headline.
2. **Tiny top kicker badge** (icon + uppercase topic label).
3. **Massive 2-line `Anton` headline:** Line 1 White/Cream, Line 2 Bright Glowing Emerald (`#28E88A` with text-shadow glow).
4. **Left vs. Right visual contrast:**
   - **Left:** Tilted (`-7deg`) cream hand-drawn style "Before / Old" sketch card with `Caveat` label above & caption below.
   - **Sweeping white curved arrow (`→`)** bridging left to right.
   - **Right:** Rounded glowing card displaying an **actual crisp 3D rendered frame** from the video ("After / Solution") with label above.
5. **Bottom rounded pill** summarizing the payoff with an emerald-highlighted hook phrase.
