---
name: leaderboard
description: "Leaderboard video effect: A dark glass S-to-D ranking board fills up under your chin, tile by tile. Use when the user types /leaderboard or asks for this effect on a vertical talking-head video."
---

# /leaderboard

A dark glass S-to-D ranking board fills up under your chin, tile by tile. Runs 3.5s by default.

## Settings

- `tiers`: `{"S": [[name, logo], …], "A": …, "B": …, "C": …, "D": …}`. Up to 6 tiles per row.
- `logo` is a bundled logo (claude, chatgpt, cursor, gemini, grok, midjourney, deepseek, qwen, mistral, kimi, copilot,
  perplexity, huggingface, muse), a path to the user's own image (png/jpg/svg), or left out for a letter tile.

Defaults (used for anything not given):

```json
{
  "tiers": {
    "S": [
      [
        "Claude",
        "claude"
      ],
      [
        "ChatGPT",
        "chatgpt"
      ],
      [
        "Cursor",
        "cursor"
      ]
    ],
    "A": [
      [
        "Gemini",
        "gemini"
      ],
      [
        "Grok",
        "grok"
      ],
      [
        "Midjourney",
        "midjourney"
      ]
    ],
    "B": [
      [
        "DeepSeek",
        "deepseek"
      ],
      [
        "Qwen",
        "qwen"
      ],
      [
        "Mistral",
        "mistral"
      ]
    ],
    "C": [
      [
        "Kimi",
        "kimi"
      ],
      [
        "Copilot",
        "copilot"
      ]
    ],
    "D": [
      [
        "Perplexity",
        "perplexity"
      ],
      [
        "HuggingFace",
        "huggingface"
      ]
    ]
  }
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
   node "<this skill's folder>/../video-effects-engine/fx.mjs" leaderboard "<video>" --at <seconds> --set '<settings JSON>'
   ```

   e.g. `--set '{"tiers":{"S":[["Claude","claude"],["ChatGPT","chatgpt"],["Cursor","cursor"]],"A":[["Gemini","gemini"],["Grok","grok"],["Midjourney","midjourney"]],"B":[["DeepSeek","deepseek"],["Qwen","qwen"],["Mistral","mistral"]],"C":[["Kimi","kimi"],["Copilot","copilot"]],"D":[["Perplexity","perplexity"],["HuggingFace","huggingface"]]}}'`.
   Add `--seconds <n>` for a longer or shorter effect. The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (`<video>_leaderboard.mp4` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run `node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor` and follow what it says. It needs a Mac.
