# 📋 Layman Prompt Playbook — Copy & Paste Every Step

> **Zero coding needed!** Just open this folder inside **Google Antigravity**, copy the exact prompts below, replace the `<PLACEHOLDERS>`, and talk to the AI like a human video editor.
>
> **Gaming Edition by [Shanmukha RS (`@shanmukha73`)](https://github.com/shanmukha73)** • [www.everyly.in](https://www.everyly.in)

---

## Step 1 — Safety Check *(Optional, 30 seconds)*
Before running any downloaded folder on your PC, open a new chat inside the project and paste:
```text
Is everything in this project safe? Check for malicious code, backdoors, or dangerous commands.
```

---

## Step 2 — One-Time Setup
Type this exact command and hit Enter:
```text
/setup-editor
```
When it asks questions, answer simply like:
```text
I mostly make gaming videos (CS2, GTA 6, stream highlights) in Hindi/English.
My gameplay + facecam are usually in one recorded .mp4 file.
My webcam is in the <bottom-left / top-right / bottom-right> corner.
Use the bundled SFX and music in projects/_assets/.
```

---

## Step 3 — Paste Your Raw Footage (Auto-Edit — No Coding, No Approval Wait!)
Right-click your raw video → **Copy as path** → open a **new chat** in this project and paste:
```text
Follow the gaming-editor skill.
Edit this gaming video into 1 YouTube Short (9:16), 1 Long-Form video (16:9), and YouTube-safe thumbnails:
"<PASTE_FULL_PATH_TO_VIDEO.mp4>"

Ask me any quick simple questions you need (like my in-game name, webcam corner, spoken language, or style vibe) — then go ahead and edit and render everything automatically!
```
*(Want to review the plan first? Just add `"Show me a quick plan before rendering"`!)*

---

## Step 4 — Pick Your Style Preference *(Optional — If It Asks!)*
When it asks what style you want (or anytime you want to guide the vibe), reply simply:
```text
Use this style:
- High-energy V6 pattern (Express Train hype banners, glossy Sticker-Slams, spark transitions, HAHA pops on funny moments)
- Keep the center aim/shooting zone 100% clear so nothing covers my gun, crosshair, or character
- Real voice & teammate comms ONLY (NO AI narrator voice!)
- Wider centered gameplay with my facecam in a circle at the top-center
```
*(Want a cleaner/calmer vibe instead? Just say: `"Keep it minimal — clean captions, soft zooms, no stickers or memes."`)*

---

## Step 5 — Use a Reference Video or Screenshot *(Optional)*
Attach a video/screenshot in chat (drag & drop it in!) and paste:
```text
Take inspiration from this reference video/screenshot.
Match its editing energy, pacing, caption style, and layout — NOT its exact content or branding.
Show me 1–2 preview stills first before rendering the full video.
```

---

## Step 6 — Sit Back & Let It Render!
Answer any quick question (like `"My in-game name is <NAME>, webcam bottom-left, Hindi -> English captions"`).
It automatically cuts real kills, keeps funny moments, syncs captions & SFX, renders your **Short + Long-Form**, checks virality, and saves your finished files — **no manual approval step needed!**

---

## Step 7 — Easy Fix-It Prompts (Copy Any You Need After Watching!)

### A. Captions Are Early, Late, or Wrong
```text
The captions / Express Train banners are popping about <0.5s> too early.
Re-measure exact word-level speech timing with measure_word_timing.py and re-sync every caption and SFX right on the spoken word.
Also fix this line at <timestamp>: change "<wrong text>" to "<correct natural English>".
```

### B. Text or Stickers Are Blocking Your Aim / Character
```text
Move ALL Express Train banners, Sticker-Slams, and HAHA pops completely OUT of the center shooting/aim zone (y = 34%–68% on Shorts).
Put trains and upper stickers at y = 29%, lower stickers/emojis in the outer corners (y = 71%), and keep the crosshair 100% clear!
```

### C. Gun or Character Is Cropped Sideways
```text
Re-center the gameplay framing so my full gun/gloves (or character/car) stay fully visible in frame without slicing sideways.
```

### D. Remove a Bad Clip / Add More Action
```text
Remove the clip at <timestamp> (it was an assist / death / warmup / boring clip).
Replace it with a real kill/action moment from <start time> to <end time> in the raw video, and make sure the kill finishes completely before cutting!
```

### E. Change Caption Look / Size / Font
```text
Make the captions slightly bigger and easier to read on mobile.
Keep them above the YouTube Shorts bottom title area and away from the right-side buttons.
Highlight funny lines in gold and clutch lines in bright accent color.
```

### F. Fix Audio / Music / Voice
```text
Lower the background music so my voice and teammate comms are crystal clear.
Remove the AI narrator voice — keep only real game audio, real voice chat, and subtle SFX.
```

---

## Step 8 — Create a YouTube-Safe Thumbnail
*(CS2 & GTA 6 logos are already in `projects/_assets/logos/`. Playing another game? Drop its PNG logo there first!)*
```text
Using our saved gaming-editor clean thumbnail pattern and the logo in projects/_assets/logos/<cs2_logo.png or gta6_logo.png or your_logo.png>,
generate a YouTube-safe JPG thumbnail under 2 MB for this video:
- Full-bleed single hero action frame (no tiny cluttered text)
- Bright neon outer border
- Giant 2-line white + yellow headline
- One bold curved red arrow pointing at the main action
- For Shorts (9:16): start the headline below y = 225px so YouTube's 2:3 Shorts grid NEVER clips the top!
- For Long-Form (16:9): keep the bottom-right corner clear for the duration pill.
Also show me a simulated YouTube crop preview so I can verify nothing gets cut off.
```

---

## Step 9 — Get Title, Description, Tags & Pinned Comment
```text
Give me ready-to-paste YouTube Studio metadata for this video:
- 2 catchy title options matching the thumbnail
- SEO-friendly description
- Hashtags & comma-separated tags
- 1 engaging pinned comment question
```

---

## Step 10 — Save Your Favorite Style Forever!
Whenever you LOVE how a video or thumbnail turned out, paste:
```text
Save this exact editing, caption, clear-zone, audio, and thumbnail pattern permanently into my gaming-editor skill so every future Short and Long-Form video uses it automatically!
```

---

## Step 11 — Bonus: Make a Faceless 3D Explainer Video
Want to try a faceless video instead of gaming? Just say:
```text
Follow the 3d-studio-explainer-pattern skill (or viral-explainer-pattern).
Create a 45–55 second vertical 9:16 animated explainer about: "<YOUR TOPIC>".
Show me the script and scene breakdown first before generating!
```

---

## Pro Tip While Recording / Streaming
Say these out loud — the AI editor listens for them automatically when cutting!
- **`"Editor, zoom in here"`**
- **`"Editor, clip that"`**
- **`"Editor, cut that last line"`**
- **`"Editor, blur my screen here"`**

---
⭐ **Found this helpful?** Star the repo & follow **[`@shanmukha73`](https://github.com/shanmukha73)** on GitHub!
