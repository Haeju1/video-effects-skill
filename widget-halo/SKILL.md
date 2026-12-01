---
name: widget-halo
description: "Widget halo video effect: Frosted glass widgets pop in all around your head. Use when the user types /widget-halo or asks for this effect on a vertical talking-head video."
---

# /widget-halo

Frosted glass widgets pop in all around your head. Runs 3.5s by default.

## Settings

- `count` + `countLabel` + `countSub`: the big counter card (e.g. 20 / "This edit" / "effects · one take").
- `progressLabel`: the progress bar's label. `name`, `handle`: the profile card (its avatar is a frame of the video).
- `statLabel`, `stat`: the small chart card (e.g. "Best reel" / "212K"). `ring`: two words for the ring (["HD", "ready"]).
- `badge`: the pill at the bottom, two parts (["Made in", "Claude Code"]).

Defaults (used for anything not given):

```json
{
  "count": 20,
  "countLabel": "This edit",
  "countSub": "effects · one take",
  "progressLabel": "Exporting",
  "name": "Your Name",
  "handle": "@yourhandle",
  "statLabel": "Best reel",
  "stat": "212K",
  "ring": [
    "HD",
    "ready"
  ],
  "badge": [
    "Made in",
    "Claude Code"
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
   node "<this skill's folder>/../video-effects-engine/fx.mjs" widget-halo "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"count":20}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_widget-halo.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
