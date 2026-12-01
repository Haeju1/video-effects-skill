---
name: chat-bubbles
description: "Chat bubbles video effect: A text thread types out at the bottom of the frame. Use when the user types /chat-bubbles or asks for this effect on a vertical talking-head video."
---

# /chat-bubbles

A text thread types out at the bottom of the frame. Runs 3.5s by default.

## Settings

- `messages`: 2 to 4 messages, each `{"me": true|false, "text": "…"}`. `me: false` is grey on the left (the other person).
  Your replies after the first message show "typing…" first. Keep each under ~34 characters.

Defaults (used for anything not given):

```json
{
  "messages": [
    {
      "me": false,
      "text": "how do you edit reels so fast??"
    },
    {
      "me": true,
      "text": "one prompt per effect"
    },
    {
      "me": true,
      "text": "comment STACK and I'll send them"
    }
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
   node "<this skill's folder>/../video-effects-engine/fx.mjs" chat-bubbles "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"messages":[{"me":false,"text":"how do you edit reels so fast??"},{"me":true,"text":"one prompt per effect"},{"me":true,"text":"comment STACK and I'll send them"}]}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_chat-bubbles.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
