import React, {createContext, useContext, useEffect, useState} from 'react';
import {Img, staticFile, delayRender, continueRender, interpolate, Easing, spring, useVideoConfig, Audio, Sequence} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadMono} from '@remotion/google-fonts/SpaceMono';

// Effects are laid out on a 720x1280 canvas and rendered at 1.5x (1080x1920).
export const W = 720, H = 1280, FPS = 30;
// Animations run SPEED x faster than the footage, so each effect lands quickly.
export const SPEED = 1.8;
loadAnton('normal', {weights: ['400'], subsets: ['latin']});
loadInter('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});
loadSerif('italic', {weights: ['400'], subsets: ['latin']});
loadMono('normal', {weights: ['400', '700'], subsets: ['latin']});
export const SANS = 'Inter, system-ui, sans-serif', SERIF = '"Instrument Serif", serif', MONO = '"Space Mono", monospace', ANTON = 'Anton, Impact, sans-serif';
export const CORAL = '#ff6a4d', GREEN = '#34d27b';

type Box = {x: number; y: number; w: number; h: number};
type Meta = {w: number; h: number; frames: number; faces: (Box | null)[]; tops: (number | null)[]; hands: Record<string, [number, number]>[][]};
export type Face = Box & {cx: number; cy: number; bottom: number; chin: number};
type Ctx = {clip: string; meta: Meta; frames: number; face: (f: number) => Face; headTop: (f: number) => number};
const C = createContext<Ctx>(null as any);
/** The prepared clip: frames, person cut-outs, and face / head / hand tracking (in canvas pixels). */
export const useClip = () => useContext(C);

const P = createContext<any>({});
/** The effect's settings (defaults merged with what the user asked for). */
export function useFx<T = any>(): T { return useContext(P); }
export const FxProps: React.FC<{value: any; children: React.ReactNode}> = ({value, children}) => <P.Provider value={value}>{children}</P.Provider>;

const smooth = (a: number[], r = 3) => a.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(a.length - 1, i + r); j++) { s += a[j]; n++; } return s / n; });
const fill = (a: (number | null)[], fb: number) => { let last: number | null = a.find((v) => v !== null) ?? fb; return a.map((v) => (v === null ? last! : (last = v))); };

export const ClipProvider: React.FC<{clip: string; children: React.ReactNode}> = ({clip, children}) => {
  const [meta, setMeta] = useState<Meta | undefined>();
  const [handle] = useState(() => delayRender('meta ' + clip));
  useEffect(() => {
    fetch(staticFile(`clips/${clip}/meta.json`)).then((r) => r.json()).then((raw) => {
      // the clip is analysed at full size; scale everything to the canvas
      const k = W / raw.w, sc = (b: Box | null) => (b ? {x: b.x * k, y: b.y * k, w: b.w * k, h: b.h * k} : null);
      setMeta({...raw, w: W, h: raw.h * k, faces: raw.faces.map(sc), tops: raw.tops.map((t: number | null) => (t == null ? null : t * k)),
        hands: raw.hands.map((hs: any[]) => hs.map((h) => Object.fromEntries(Object.entries(h).map(([n, p]: [string, any]) => [n, [p[0] * k, p[1] * k]]))))});
      continueRender(handle);
    });
  }, []);
  const ctx = React.useMemo<Ctx | null>(() => {
    if (!meta) return null;
    const g = (key: 'x' | 'y' | 'w' | 'h', fb: number) => smooth(fill(meta.faces.map((f) => (f ? f[key] : null)), fb));
    // no face found at all: assume a centred head so layouts still work
    const [x, y, w, h] = [g('x', W * 0.3), g('y', H * 0.3), g('w', W * 0.4), g('h', W * 0.4)];
    const tops = smooth(fill(meta.tops, 0).map((t, i) => (t > 0 ? t : y[i] - 0.6 * h[i])));
    const at = (a: number[], f: number) => a[Math.max(0, Math.min(a.length - 1, Math.round(f)))];
    const face = (f: number): Face => { const [fx, fy, fw, fh] = [at(x, f), at(y, f), at(w, f), at(h, f)]; return {x: fx, y: fy, w: fw, h: fh, cx: fx + fw / 2, cy: fy + fh / 2, bottom: fy + fh, chin: fy + fh}; };
    return {clip, meta, frames: meta.frames, face, headTop: (f) => at(tops, f)};
  }, [meta]);
  if (!ctx) return null;
  return <C.Provider value={ctx}>{children}</C.Provider>;
};

const pad = (n: number) => String(n).padStart(4, '0');
/** The clip's frame `f` (0-based, clamped to the clip). */
export const frameUrl = (clip: string, frames: number, f: number, kind: 'base' | 'cut' = 'base') =>
  staticFile(`clips/${clip}/${kind}_${pad(Math.max(1, Math.min(frames, Math.round(f) + 1)))}.${kind === 'base' ? 'jpg' : 'png'}`);
export const Base: React.FC<{src: number; style?: React.CSSProperties}> = ({src, style}) => {
  const {clip, frames} = useClip();
  return <Img src={frameUrl(clip, frames, src)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover', ...style}} />;
};
/** You, cut out of the background (transparent everywhere else). */
export const Cut: React.FC<{src: number; style?: React.CSSProperties}> = ({src, style}) => {
  const {clip, frames} = useClip();
  return <Img src={frameUrl(clip, frames, src, 'cut')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}} />;
};

/** The clip's own sound. segments: output frame range -> source frame (+ optional playback rate). */
export const ClipAudio: React.FC<{segments?: {from: number; to: number; src: number; rate?: number}[]}> = ({segments}) => {
  const {clip} = useClip(); const {durationInFrames} = useVideoConfig();
  const segs = segments ?? [{from: 0, to: durationInFrames, src: 0}];
  return <>{segs.filter((s) => s.to > s.from).map((s, i) => (
    <Sequence key={i} from={s.from} durationInFrames={s.to - s.from}>
      <Audio src={staticFile(`clips/${clip}/audio.wav`)} startFrom={Math.round(s.src)} playbackRate={s.rate ?? 1} />
    </Sequence>
  ))}</>;
};

/** An image named in the settings: a bundled logo name ("claude") or a file the user gave (copied into the clip folder). */
export const asset = (v: string) => staticFile(v.includes('/') ? v : `logos/${v}.svg`);

export const easeOut = Easing.out(Easing.cubic);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e: (t: number) => number = easeOut) => interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const useSpring = (f: number, delay = 0, cfg: any = {damping: 16, stiffness: 140}) => { const {fps} = useVideoConfig(); return spring({frame: f - delay, fps, config: cfg}); };
export const fmtK = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : Math.round(n).toString());
export const glass: React.CSSProperties = {background: 'linear-gradient(145deg, rgba(255,255,255,0.20), rgba(255,255,255,0.06))', backdropFilter: 'blur(22px) saturate(1.2)', WebkitBackdropFilter: 'blur(22px) saturate(1.2)', border: '2px solid rgba(255,255,255,0.35)', boxShadow: '0 18px 50px rgba(0,0,0,0.35)'};
// Smoked liquid glass (iOS dark-mode look): darkened, saturated blur with glossy inset edges; white text stays readable on light shirts.
export const smokedGlass: React.CSSProperties = {background: 'linear-gradient(135deg, rgba(16,18,24,0.62), rgba(16,18,24,0.42) 60%, rgba(16,18,24,0.55))', backdropFilter: 'blur(18px) saturate(1.7) brightness(0.72)', WebkitBackdropFilter: 'blur(18px) saturate(1.7) brightness(0.72)', boxShadow: 'inset 0 2px 1px rgba(255,255,255,0.55), inset 0 -14px 34px rgba(255,255,255,0.06), inset 0 0 0 1.5px rgba(255,255,255,0.22), 0 30px 60px rgba(0,0,0,0.4)'};
export const darkGlass: React.CSSProperties = {background: 'linear-gradient(145deg, rgba(20,22,28,0.72), rgba(20,22,28,0.5))', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1.5px solid rgba(255,255,255,0.18)', boxShadow: '0 18px 50px rgba(0,0,0,0.4)'};

/** White sticker outline from the cut-out's alpha. */
export const OutlineDefs: React.FC<{id: string; r?: number}> = ({id, r = 7}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-8%" y="-8%" width="116%" height="116%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
      <feGaussianBlur in="d" stdDeviation={2.2} result="b" />
      <feComponentTransfer in="b" result="s"><feFuncA type="linear" slope={5} intercept={-1.6} /></feComponentTransfer>
      <feFlood floodColor="#fff" result="w" /><feComposite in="w" in2="s" operator="in" result="o" />
      <feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </svg>
);
