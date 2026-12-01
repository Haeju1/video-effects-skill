---
name: video-effects
description: "Set up and use video-effects: 18 motion-graphic effects for vertical talking-head videos (text behind you, glass charts, freeze-frame stickers, notification stacks…). Use when the user asks what effects there are, wants to set them up, wants several effects in one video, or names an effect without its exact /command."
---

# video-effects

18 effects, each its own command. Every one takes a vertical talking-head clip and writes a new video next to it
(`<video>_<effect>.mp4`); the original is never changed. Needs a Mac (the cut-out uses Apple's built-in Vision).

The engine sits next to this skill's folder: `<this skill's folder>/../video-effects-engine/fx.mjs`. Below, `FX` means
`node "<this skill's folder>/../video-effects-engine/fx.mjs"`.

## Set up (first time)

Run `FX doctor`. It installs whatever is missing: ffmpeg (with Homebrew), the video engine (npm), the cut-out tool
(built with the Swift compiler) and a headless Chrome for rendering. If it stops, do what it says. The usual cases are
"install Homebrew" (https://brew.sh) or "run `xcode-select --install`". Tell the user it's a one-time setup that takes a
few minutes.

## The effects

Run `FX list` for every effect, its length and its settings. In short:

| Command | What it does |
|---|---|
| /text-behind | one huge word rises behind your head |
| /number-ticker | a huge rolling number behind your head |
| /over-the-shoulder | before vs after cards rise from behind your shoulders |
| /liquid-glass-chart | glass bar chart on your chest |
| /liquid-glass-graph | glass card with a glowing line chart |
| /leaderboard | S-to-D ranking board fills up under your chin |
| /freeze-frame | freeze on your gesture, sticker cut-out + name tag |
| /polaroid-drop | the frame becomes a polaroid on a stack |
| /apple-ui-toggles | iOS switches flip on one by one |
| /notification-stack | iPhone notifications pile up above your head |
| /chat-bubbles | a text thread types out |
| /search-bar | a search types out, suggestions drop down |
| /cursor-click | a cursor clicks buttons around you |
| /widget-halo | glass widgets pop in around your head |
| /clip-ring | picture cards orbit your head in 3D |
| /chart-drop | bar chart drops into the top half |
| /edit-steps | a checklist ticks itself off |
| /edit-panel | an editing window builds above you |

For one effect, follow that effect's own skill (it says which settings to ask for).

## Several effects in one video

Run them one after another, each on the previous output, with a different `--at`:

```bash
FX text-behind video.mp4 --at 0 --set '{"word":"FREE"}'
FX over-the-shoulder video_text-behind.mp4 --at 6 --set '{"before":{"value":900,"label":"followers"},"after":{"value":12000,"label":"followers"},"delta":"+1233%"}'
```

Make sure the effects don't overlap: each runs for its length from `--at` (see `FX list`). Give the user the last file.
