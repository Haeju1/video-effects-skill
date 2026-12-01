---
name: liquid-glass-chart
description: "Liquid glass chart video effect: A smoked-glass bar chart parks on your chest and counts up. Use when the user types /liquid-glass-chart or asks for this effect on a vertical talking-head video."
---

# /liquid-glass-chart

A smoked-glass bar chart parks on your chest and counts up. Runs 3.5s by default.

## Settings

- `title`, `period`: the card's heading, e.g. "Followers" · "Last 30 days".
- `total`: the big number (counts up from 0). `delta`: the green pill, e.g. "+18.4%".
- `values`: 5 to 10 numbers for the bars, oldest first. The last bar is highlighted.

Defaults (used for anything not given):

```json
{
  "title": "Followers",
  "period": "Last 30 days",
  "total": 21300,
  "delta": "+18.4%",
  "values": [
    3,
    5,
    6,
    9,
    12,
    15,
    19,
    24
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
   node "<this skill's folder>/../video-effects-engine/fx.mjs" liquid-glass-chart "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"title":"Followers","period":"Last 30 days","total":21300,"delta":"+18.4%","values":[3,5,6,9,12,15,19,24]}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_liquid-glass-chart.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
