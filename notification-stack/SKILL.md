---
name: notification-stack
description: "Notification stack video effect: iPhone notifications drop in and pile up above your head. Use when the user types /notification-stack or asks for this effect on a vertical talking-head video."
---

# /notification-stack

iPhone notifications drop in and pile up above your head. Runs 3.5s by default.

## Settings

- `notes`: 2 to 5 notifications, each `{"app": "Stripe", "color": "#635bff", "title": "Payment received", "body": "$1,240.00 from Acme Co."}`.
  The icon is the app's first letter on its colour. Keep `body` under ~32 characters.

Defaults (used for anything not given):

```json
{
  "notes": [
    {
      "app": "Stripe",
      "color": "#635bff",
      "title": "Payment received",
      "body": "$1,240.00 from Acme Co."
    },
    {
      "app": "Instagram",
      "color": "#e1306c",
      "title": "Your reel is trending",
      "body": "2,431 new followers today"
    },
    {
      "app": "Claude",
      "color": "#d97757",
      "title": "Your edit is ready",
      "body": "25 clips rendered in 4 min"
    },
    {
      "app": "Gmail",
      "color": "#ea4335",
      "title": "Brand deal inquiry",
      "body": "\"Loved your last video, are you…\""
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
   node "<this skill's folder>/../video-effects-engine/fx.mjs" notification-stack "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"notes":[{"app":"Stripe","color":"#635bff","title":"Payment received","body":"$1,240.00 from Acme Co."},{"app":"Instagram","color":"#e1306c","title":"Your reel is trending","body":"2,431 new followers today"},{"app":"Claude","color":"#d97757","title":"Your edit is ready","body":"25 clips rendered in 4 min"},{"app":"Gmail","color":"#ea4335","title":"Brand deal inquiry","body":"\"Loved your last video, are you…\""}]}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_notification-stack.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
