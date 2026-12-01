#!/bin/bash
# Copies the 18 effect skills (+ the hub skill and the engine) into ~/.claude/skills, then sets everything up.
# Gives plain commands: /text-behind, /freeze-frame, …  Run again to update.
set -e
cd "$(dirname "$0")"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$DEST"
n=0
for d in */; do
  d="${d%/}"
  [ -f "$d/SKILL.md" ] || [ "$d" = "video-effects-engine" ] || continue
  rm -rf "$DEST/$d.tmp"; cp -R "$d" "$DEST/$d.tmp"
  # keep an existing engine's installed parts (node_modules, built tool) so updates are quick
  for keep in node_modules bin; do [ -d "$DEST/$d/$keep" ] && [ ! -e "$DEST/$d.tmp/$keep" ] && mv "$DEST/$d/$keep" "$DEST/$d.tmp/$keep"; done
  rm -rf "$DEST/$d"; mv "$DEST/$d.tmp" "$DEST/$d"
  [ -f "$DEST/$d/SKILL.md" ] && n=$((n+1))
done
echo "✓ Copied $n skills to $DEST"
node "$DEST/video-effects-engine/fx.mjs" doctor
echo
echo "Done. Restart Claude Code, then try: /text-behind (drag in a vertical video and say the word)."
