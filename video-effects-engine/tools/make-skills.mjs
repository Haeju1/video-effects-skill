// Writes one skill folder per effect (../../<effect>/SKILL.md) from effects.json, so the /commands and the engine never drift.
// Run after changing effects.json:  node video-effects-engine/tools/make-skills.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.dirname(ENGINE);
const {effects} = JSON.parse(fs.readFileSync(path.join(ENGINE, 'effects.json'), 'utf8'));

// What each setting means, in plain words (shown to Claude so it can ask you for the right things).
const HELP = {
  'over-the-shoulder': `- \`before\` / \`after\`: \`{"value": number, "label": "followers"}\`. The right card counts up from before to after.
- \`delta\`: the green pill, e.g. \`"+407%"\`.
- \`labels\`: the two card titles, default \`["LAST MONTH", "THIS MONTH"]\`.`,
  'liquid-glass-chart': `- \`title\`, \`period\`: the card's heading, e.g. "Followers" · "Last 30 days".
- \`total\`: the big number (counts up from 0). \`delta\`: the green pill, e.g. "+18.4%".
- \`values\`: 5 to 10 numbers for the bars, oldest first. The last bar is highlighted.`,
  'freeze-frame': `- \`name\`, \`role\`: the name tag under your chin, e.g. "Alex Kim" / "Designer + creator". Keep the role under ~30 characters.
- It freezes on the moment your hand is highest in the first second, so start it just before a gesture.`,
  'leaderboard': `- \`tiers\`: \`{"S": [[name, logo], …], "A": …, "B": …, "C": …, "D": …}\`. Up to 6 tiles per row.
- \`logo\` is a bundled logo (claude, chatgpt, cursor, gemini, grok, midjourney, deepseek, qwen, mistral, kimi, copilot,
  perplexity, huggingface, muse), a path to the user's own image (png/jpg/svg), or left out for a letter tile.`,
  'text-behind': `- \`word\`: ONE short word or number, e.g. "20K", "FREE", "AI". Long words get small; 2 to 6 characters look best.`,
  'apple-ui-toggles': `- \`rows\`: 2 to 5 short labels, switched on in order, e.g. ["One prompt", "Paste into Claude", "Perfect result"].`,
  'liquid-glass-graph': `- \`title\`: the card heading. \`value\`: the big number (counts up). \`prefix\` / \`suffix\`: e.g. "$" / "" or "" / " views".
- \`points\`: 5 to 12 numbers for the line, oldest first.`,
  'notification-stack': `- \`notes\`: 2 to 5 notifications, each \`{"app": "Stripe", "color": "#635bff", "title": "Payment received", "body": "$1,240.00 from Acme Co."}\`.
  The icon is the app's first letter on its colour. Keep \`body\` under ~32 characters.`,
  'chat-bubbles': `- \`messages\`: 2 to 4 messages, each \`{"me": true|false, "text": "…"}\`. \`me: false\` is grey on the left (the other person).
  Your replies after the first message show "typing…" first. Keep each under ~34 characters.`,
  'search-bar': `- \`query\`: what gets typed, e.g. "how to edit reels with AI".
- \`completions\`: 2 to 4 endings shown in bold after the query, e.g. [" in 5 minutes", " for free"]. The last one gets picked.`,
  'number-ticker': `- \`number\`: the number as you want it shown, e.g. "250,000", "$12K", "1.2M". Digits roll; other characters stay put.
- \`label\`: the small line above it, e.g. "VIEWS THIS MONTH".`,
  'cursor-click': `- \`buttons\`: 1 to 3 short button labels, clicked in order, e.g. ["Generate", "Add captions", "Export"].`,
  'polaroid-drop': `- \`captions\`: three handwritten captions: the two polaroids underneath, then the new one, e.g. ["day 12", "day 40", "day 100"].`,
  'widget-halo': `- \`count\` + \`countLabel\` + \`countSub\`: the big counter card (e.g. 20 / "This edit" / "effects · one take").
- \`progressLabel\`: the progress bar's label. \`name\`, \`handle\`: the profile card (its avatar is a frame of the video).
- \`statLabel\`, \`stat\`: the small chart card (e.g. "Best reel" / "212K"). \`ring\`: two words for the ring (["HD", "ready"]).
- \`badge\`: the pill at the bottom, two parts (["Made in", "Claude Code"]).`,
  'clip-ring': `- \`cards\`: 4 to 10 cards, each \`{"label": "STATS", "image": "/path/to/picture.png", "color": "#2ecc71"}\`.
  \`image\` and \`color\` are optional: without an image a card shows a moment from the video.`,
  'chart-drop': `- \`headline\`: three parts: line one, line two, and the underlined red word, e.g. ["Which videos", "actually", "worked"].
- \`bars\`: 3 to 8 \`[label, number]\` pairs. The tallest gets circled. \`unit\`: added after each number, e.g. "K", "%", "".`,
  'edit-steps': `- \`title\`: the panel heading, e.g. "Editing your take".
- \`rows\`: 3 to 6 \`[step, detail]\` pairs, ticked off in order, e.g. ["Cut the pauses", "-4.2s"].`,
  'edit-panel': `- \`headline\`: two parts, the second in red italics, e.g. ["Watch it", "edit itself"].
- \`tag\`: the window's title, e.g. "AUTO-EDIT".`,
};

for (const [id, e] of Object.entries(effects)) {
  if (!HELP[id]) throw new Error(`No settings help for ${id}`);
  const dir = path.join(ROOT, id);
  fs.mkdirSync(dir, {recursive: true});
  const example = JSON.stringify(e.defaults);
  fs.writeFileSync(path.join(dir, 'SKILL.md'), `---
name: ${id}
description: "${e.title} video effect: ${e.tagline.replace(/"/g, "'")} Use when the user types /${id} or asks for this effect on a vertical talking-head video."
---

# /${id}

${e.tagline} Runs ${e.seconds}s${e.fixedLength ? ' (always)' : ' by default'}.${e.cutout ? ' Cuts the speaker out of the background, so the graphics can sit behind them.' : ''}

## Settings

${HELP[id]}

Defaults (used for anything not given):

\`\`\`json
${JSON.stringify(e.defaults, null, 2)}
\`\`\`

## Do it

1. **Find the video.** Use the file the user dropped in or named. It should be a vertical (9:16) clip of someone talking
   to camera. Anything else gets cropped to 9:16 around the centre: say so before you start.
2. **Fill in the settings** from what the user said. If the effect shows numbers, names or text that only the user knows
   (their follower count, their name), and they didn't give it, **ask once**, listing what you need. Never invent real-looking
   stats for them. Use the defaults only if they say "just try it".
3. **Pick where it starts** (\`--at\`, in seconds). Use the time they gave ("at 3s", "when I say X": find it by listening
   with a transcript if you have one, otherwise ask). Default: 0.
4. **Run it** (the engine sits next to this skill's folder):

   \`\`\`bash
   node "<this skill's folder>/../video-effects-engine/fx.mjs" ${id} "<video>" --at <seconds> --set '<settings JSON>'
   \`\`\`

   e.g. \`--set '${example.length > 160 ? JSON.stringify(Object.fromEntries(Object.entries(e.defaults).slice(0, 1))) : example}'\`.
   ${e.fixedLength ? '' : 'Add `--seconds <n>` for a longer or shorter effect. '}The first run sets everything up (ffmpeg, the video engine,
   the cut-out tool, a headless Chrome for rendering), which takes a few minutes; after that an effect takes about a minute.
5. **Tell the user** where the new file is (\`<video>_${id}.mp4\` next to the original; the original is never changed).
   To stack effects, run the next one on that new file.

If it fails, run \`node "<this skill's folder>/../video-effects-engine/fx.mjs" doctor\` and follow what it says. It needs a Mac.
`);
}
console.log(`wrote ${Object.keys(effects).length} skills`);
