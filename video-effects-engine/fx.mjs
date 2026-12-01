#!/usr/bin/env node
// video-effects runner. Puts one effect into a vertical talking-head video.
//
//   node fx.mjs list                                   every effect and its settings
//   node fx.mjs doctor                                 check (and install) what it needs
//   node fx.mjs <effect> <video> [options]             add an effect
//
// Options:
//   --at <sec>          where the effect starts in the video (default 0)
//   --seconds <sec>     how long it runs (default: the effect's own length; some effects are fixed)
//   --set '<json>'      settings, e.g. --set '{"word":"20K"}'  (merged over the defaults; see `list`)
//   --set-file <file>   the same, from a JSON file
//   --out <file>        where to write (default: <video>_<effect>.mp4 next to the video)
//   --only              write just the effect clip instead of the whole video with it spliced in
//   --keep              keep the prepared frames (engine/public/clips/<job>) for debugging
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const LIST = JSON.parse(fs.readFileSync(path.join(ENGINE, 'effects.json'), 'utf8')).effects;

const say = (m) => console.log(m);
const die = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const has = (cmd) => spawnSync('/bin/sh', ['-c', `command -v ${cmd}`], {stdio: 'ignore'}).status === 0;
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, {stdio: opts.quiet ? 'pipe' : 'inherit', encoding: 'utf8', cwd: opts.cwd});
  if (r.status !== 0) die(`${path.basename(cmd)} failed${opts.quiet && r.stderr ? `:\n${r.stderr.split('\n').slice(-12).join('\n')}` : ''}`);
  return r.stdout;
};

// ── setup ───────────────────────────────────────────────────────────────
function doctor({quiet = false} = {}) {
  if (process.platform !== 'darwin') die('This needs a Mac: the cut-out step uses Apple\'s built-in Vision framework.');
  const [maj] = process.versions.node.split('.').map(Number);
  if (maj < 18) die(`Node ${process.versions.node} is too old. Install Node 18 or newer (https://nodejs.org).`);
  if (!has('ffmpeg') || !has('ffprobe')) {
    if (!has('brew')) die('ffmpeg is missing. Install Homebrew (https://brew.sh), then run: brew install ffmpeg');
    say('• Installing ffmpeg with Homebrew (one time)…'); run('brew', ['install', 'ffmpeg']);
  }
  if (!fs.existsSync(path.join(ENGINE, 'node_modules', 'remotion'))) {
    say('• Installing the video engine (one time, about a minute)…');
    run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], {cwd: ENGINE});
  }
  const seg = path.join(ENGINE, 'bin', 'segment');
  if (!fs.existsSync(seg)) {
    if (!has('swiftc')) die('The Swift compiler is missing. Run: xcode-select --install  (then try again)');
    say('• Building the cut-out tool (one time)…');
    fs.mkdirSync(path.dirname(seg), {recursive: true});
    run('swiftc', ['-O', path.join(ENGINE, 'tools', 'segment.swift'), '-o', seg], {quiet: true});
  }
  return seg;
}
async function ensureBrowser() {
  const {ensureBrowser} = await import(path.join(ENGINE, 'node_modules', '@remotion', 'renderer', 'dist', 'index.js'));
  await ensureBrowser({onBrowserDownload: () => { say('• Downloading the renderer\'s headless Chrome (one time, ~90 MB)…'); return {version: null, onProgress: () => {}}; }});
}

// ── helpers ─────────────────────────────────────────────────────────────
const probe = (file) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], {encoding: 'utf8'}));
const IMG = /\.(png|jpe?g|webp|svg|gif)$/i;
/** Copy any image files named in the settings into the job folder, so the renderer can load them. */
function bringAssets(v, jobDir, job, base, n = {i: 0}) {
  if (typeof v === 'string' && IMG.test(v) && (v.includes('/') || v.includes('\\'))) {
    const src = [path.resolve(v), path.resolve(base, v), v.replace(/^~/, os.homedir())].find((p) => fs.existsSync(p));
    if (!src) die(`Can't find the image ${v}`);
    fs.mkdirSync(path.join(jobDir, 'assets'), {recursive: true});
    const name = `${n.i++}${path.extname(src).toLowerCase()}`;
    fs.copyFileSync(src, path.join(jobDir, 'assets', name));
    return `clips/${job}/assets/${name}`;
  }
  if (Array.isArray(v)) return v.map((x) => bringAssets(x, jobDir, job, base, n));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, bringAssets(x, jobDir, job, base, n)]));
  return v;
}
const flag = (argv, name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
const VF = 'fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,format=yuv420p';

// ── commands ────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const cmd = argv[0];

if (!cmd || cmd === 'help' || cmd === '--help') {
  say(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 16).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
if (cmd === 'doctor') { doctor(); await ensureBrowser(); say('✓ Ready: ffmpeg, the video engine, the cut-out tool and the renderer are all set up.'); process.exit(0); }
if (cmd === 'list') {
  for (const [id, e] of Object.entries(LIST)) say(`\n/${id}  (${e.seconds}s${e.fixedLength ? ', fixed' : ''})\n  ${e.tagline}\n  settings: ${JSON.stringify(e.defaults)}`);
  process.exit(0);
}

const id = cmd.replace(/^\//, '');
const fx = LIST[id];
if (!fx) die(`No effect called "${id}". Run: node fx.mjs list`);
const video = argv[1] && path.resolve(argv[1]);
if (!video || !fs.existsSync(video)) die(`Give the video to edit: node fx.mjs ${id} /path/to/video.mp4`);

const segBin = doctor({quiet: true});
await ensureBrowser();
const info = probe(video);
const vs = info.streams.find((s) => s.codec_type === 'video');
if (!vs) die('That file has no video in it.');
const hasAudio = info.streams.some((s) => s.codec_type === 'audio');
const dur = Number(info.format.duration);
const rot = Math.abs(Number(vs.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? vs.tags?.rotate ?? 0));
const [vw, vh] = rot === 90 || rot === 270 ? [vs.height, vs.width] : [vs.width, vs.height];
if (vw / vh > 0.6) say(`! The video is ${vw}x${vh}, not vertical. It will be cropped to 9:16 around the centre.`);

let settings = {};
try {
  if (flag(argv, '--set-file')) settings = JSON.parse(fs.readFileSync(path.resolve(flag(argv, '--set-file')), 'utf8'));
  if (flag(argv, '--set')) settings = {...settings, ...JSON.parse(flag(argv, '--set'))};
} catch (e) { die(`The settings aren't valid JSON: ${e.message}`); }
const unknown = Object.keys(settings).filter((k) => !(k in fx.defaults));
if (unknown.length) die(`"${id}" has no setting ${unknown.map((k) => `"${k}"`).join(', ')}. Its settings: ${Object.keys(fx.defaults).join(', ')}`);

const asked = flag(argv, '--seconds');
const seconds = fx.fixedLength || !asked ? fx.seconds : Math.max(1.5, Math.min(12, Number(asked)));
if (fx.fixedLength && asked) say(`! ${id} always runs ${fx.seconds}s, so --seconds is ignored.`);
const frames = Math.round(seconds * FPS);
const used = frames - (fx.holdFrames ?? 0); // footage frames the effect plays (freeze-frame holds one)
let at = Math.max(0, Number(flag(argv, '--at') ?? 0));
if (dur < used / FPS) die(`The video is ${dur.toFixed(1)}s; ${id} needs at least ${(used / FPS).toFixed(1)}s of it.`);
if (at + used / FPS > dur) { at = Math.max(0, dur - used / FPS); say(`! Not enough video after that point, so the effect starts at ${at.toFixed(2)}s.`); }

const job = 'j' + crypto.createHash('md5').update(video + at + id + Date.now()).digest('hex').slice(0, 10);
const jobDir = path.join(ENGINE, 'public', 'clips', job);
fs.mkdirSync(jobDir, {recursive: true});
const cleanup = () => { if (!argv.includes('--keep')) fs.rmSync(jobDir, {recursive: true, force: true}); };
process.on('exit', cleanup);

say(`• Preparing ${(used / FPS).toFixed(1)}s from ${at.toFixed(2)}s…`);
const src = path.join(jobDir, 'src.mp4');
run('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-t', String(used / FPS), '-i', video, '-vf', VF, '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', src]);
if (hasAudio) run('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-t', String(used / FPS), '-i', video, '-vn', '-ac', '2', '-ar', '48000', path.join(jobDir, 'audio.wav')]);
else run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(used / FPS), path.join(jobDir, 'audio.wav')]);

say('• Cutting you out and tracking your face and hands…');
run(segBin, [src, jobDir, '0', String((used + 0.5) / FPS), '1080'], {quiet: true});

const props = bringAssets(settings, jobDir, job, path.dirname(video));
say(`• Rendering /${id}…`);
const {bundle} = await import(path.join(ENGINE, 'node_modules', '@remotion', 'bundler', 'dist', 'index.js'));
const {renderMedia, selectComposition} = await import(path.join(ENGINE, 'node_modules', '@remotion', 'renderer', 'dist', 'index.js'));
const serveUrl = await bundle({entryPoint: path.join(ENGINE, 'src', 'index.ts'), publicDir: path.join(ENGINE, 'public')});
const inputProps = {clip: job, frames, props};
const comp = await selectComposition({serveUrl, id, inputProps});
const clipOut = path.join(jobDir, 'effect.mp4');
let last = -1;
await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, scale: 1.5, audioCodec: 'aac', inputProps, outputLocation: clipOut,
  onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`  ${p * 10}%\r`); } }});
process.stdout.write('\n');

const stem = path.join(path.dirname(video), `${path.basename(video, path.extname(video))}_${id}`);
let out = flag(argv, '--out') ? path.resolve(flag(argv, '--out')) : `${stem}.mp4`;
for (let n = 2; !flag(argv, '--out') && fs.existsSync(out); n++) out = `${stem}-${n}.mp4`;

if (argv.includes('--only')) {
  fs.copyFileSync(clipOut, out);
} else {
  say('• Putting it into your video…');
  const end = at + used / FPS, parts = [], inputs = ['-i', video, '-i', clipOut];
  if (!hasAudio) inputs.push('-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=48000:cl=stereo');
  const A = hasAudio ? '0:a' : '2:a', AF = 'aresample=48000,aformat=channel_layouts=stereo';
  let f = '';
  if (at > 0.02) { f += `[0:v]trim=0:${at},setpts=PTS-STARTPTS,${VF}[v0];[${A}]atrim=0:${at},asetpts=PTS-STARTPTS,${AF}[a0];`; parts.push('[v0][a0]'); }
  f += `[1:v]${VF},setpts=PTS-STARTPTS[v1];[1:a]${AF},asetpts=PTS-STARTPTS[a1];`; parts.push('[v1][a1]');
  if (dur - end > 0.02) { f += `[0:v]trim=start=${end},setpts=PTS-STARTPTS,${VF}[v2];[${A}]atrim=start=${end},asetpts=PTS-STARTPTS,${AF}[a2];`; parts.push('[v2][a2]'); }
  f += `${parts.join('')}concat=n=${parts.length}:v=1:a=1[v][a]`;
  run('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
}
say(`✓ ${out}`);
