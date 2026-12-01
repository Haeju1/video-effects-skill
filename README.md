# video-effects-skill

18 motion-graphic effects for vertical talking-head videos, as Claude Code skills. Drop a clip into Claude Code,
type the effect, get the edited video back.

```
/text-behind on clip.mp4 at 2s, the word FREE
```

Each effect is its own command. Graphics can sit **behind you** (you get cut out of the background on every frame),
**track your face** (cards park under your chin, words rise behind your head) and **react to your hands** (freeze on
your gesture). Everything is rendered locally with Remotion. Nothing is uploaded.

| Command | What it does |
|---|---|
| `/text-behind` | one huge word rises behind your head |
| `/number-ticker` | a huge rolling number behind your head |
| `/over-the-shoulder` | before vs after cards rise from behind your shoulders |
| `/liquid-glass-chart` | glass bar chart on your chest |
| `/liquid-glass-graph` | glass card with a glowing line chart |
| `/leaderboard` | S-to-D ranking board fills up under your chin |
| `/freeze-frame` | freeze on your gesture: sticker cut-out + name tag |
| `/polaroid-drop` | the frame becomes a polaroid on a stack |
| `/apple-ui-toggles` | iOS switches flip on one by one |
| `/notification-stack` | iPhone notifications pile up above your head |
| `/chat-bubbles` | a text thread types out |
| `/search-bar` | a search types out, suggestions drop down |
| `/cursor-click` | a cursor clicks buttons around you |
| `/widget-halo` | glass widgets pop in around your head |
| `/clip-ring` | picture cards orbit your head in 3D |
| `/chart-drop` | bar chart drops into the top half |
| `/edit-steps` | a checklist ticks itself off |
| `/edit-panel` | an editing window builds above you |

**Needs:** a Mac (the cut-out uses Apple's built-in Vision), [Claude Code](https://claude.com/claude-code), and
[Node 18+](https://nodejs.org). Everything else installs itself the first time.

## Install

**Option A: one command** (plain `/text-behind` names)

```bash
git clone https://github.com/Haeju1/video-effects-skill.git ~/video-effects-skill && ~/video-effects-skill/install.sh
```

It copies the skills into `~/.claude/skills/` and sets up ffmpeg, the video engine, the cut-out tool and the renderer
(a few minutes, once). Restart Claude Code afterwards. To update: `cd ~/video-effects-skill && git pull && ./install.sh`.

**Option B: as a plugin** (inside Claude Code)

```
/plugin marketplace add Haeju1/video-effects-skill
/plugin install video-effects@video-effects
```

Plugin commands are namespaced (`/video-effects:text-behind`). The first effect you run does the setup.

**Option C: let Claude do it.** Paste this into Claude Code:

```
https://github.com/Haeju1/video-effects-skill

install these skills
```

## Use

1. Open Claude Code in any folder and drag in a vertical clip of you talking (or give its path).
2. Type the effect and what it should say:
   - `/text-behind the word FREE, starting at 1.5s`
   - `/over-the-shoulder 900 followers last month, 12,000 this month`
   - `/freeze-frame at 4s, name Alex Kim, role Designer + creator`
   - `/leaderboard rank Claude, ChatGPT and Gemini in S, Grok in A`
3. Claude asks for anything it needs (your real numbers, your name), runs it, and tells you where the new video is:
   `clip_text-behind.mp4`, next to the original.

Want several? Ask for them in order ("text-behind at 0s, then over-the-shoulder at 6s"): each runs on the last output.
`/video-effects` lists everything and helps you set up.

## Without Claude

The engine is a plain command-line tool:

```bash
node ~/.claude/skills/video-effects-engine/fx.mjs list
node ~/.claude/skills/video-effects-engine/fx.mjs text-behind clip.mp4 --at 1.5 --set '{"word":"FREE"}'
node ~/.claude/skills/video-effects-engine/fx.mjs doctor
```

`--seconds` changes the length, `--only` writes just the effect clip, `--out` picks the file name.

## How it works

`fx.mjs` cuts the part of your video the effect covers and turns it into frames. A small Swift tool
(`tools/segment.swift`, Apple Vision) then cuts you out of each frame and finds your face, the top of your head and your
hands. A Remotion composition (`src/effects/`) draws the effect around and behind you at 1080×1920, and ffmpeg splices it
back into your video with your original sound.

Add or change an effect: edit `video-effects-engine/effects.json` and its component, then run
`node video-effects-engine/tools/make-skills.mjs` to regenerate the skill folders.

## License

MIT. The sample `/leaderboard` logos in `video-effects-engine/public/logos` come from
[LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT, see the LICENSE in that folder); the brands belong to their owners.
