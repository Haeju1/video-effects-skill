---
name: search-bar
description: "Search bar video effect: A search types out above your head and the suggestions drop down. Use when the user types /search-bar or asks for this effect on a vertical talking-head video."
---

# /search-bar

A search types out above your head and the suggestions drop down. Runs 3.5s by default.

## Settings

- `query`: what gets typed, e.g. "how to edit reels with AI".
- `completions`: 2 to 4 endings shown in bold after the query, e.g. [" in 5 minutes", " for free"]. The last one gets picked.

Defaults (used for anything not given):

```json
{
  "query": "how to edit reels with AI",
  "completions": [
    " in 5 minutes",
    " for free",
    " prompts"
  ]
}
```

## Do it

1. **Find the video.** Use the file the user dropped in or named. It should be a vertical (9:16) clip of someone talking
   to camera. Anything else gets cropped to 9:16 around the centre: say so before you start.
2. **Fill in the settings** from what the user said. If the effect shows numbers, names or text that only the user knows
   (their follower count, their name), and they didn't give it, **ask once**, listing what you need. Never invent real-looking
   stats for them. Use the defaults only if they say "just try it".
3. **Pick where it starts** (`--at`, in seconds). Use the time they gave ("at 3s", "when I say X": find it by listening
   with a transcript if you have one, otherwise ask). Default: 0.
4. **Run it** (the engine sits next to this skill's folder):

   ```bash
   node "<this skill's folder>/../video-effects-engine/fx.mjs" search-bar "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"query":"how to edit reels with AI","completions":[" in 5 minutes"," for free"," prompts"]}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_search-bar.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
