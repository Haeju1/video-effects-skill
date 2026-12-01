import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, delayRender, continueRender, Easing} from 'remotion';
import {Base, Cut, ClipAudio, useClip, useFx, asset, W, H, darkGlass, smokedGlass, SANS, ANTON, CORAL, GREEN, ramp, useSpring, fmtK, OutlineDefs, SPEED} from '../lib';


/* 1 ─ /over-the-shoulder ─────────────────────────────────────── */
export const OverShoulder: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face} = useClip(); const fc = face(fv); const len = useVideoConfig().durationInFrames;
  const d = useFx<{before: {value: number; label: string}; after: {value: number; label: string}; delta: string; labels: [string, string]}>();
  // shoulder line, fixed for the whole clip (average over it) so the cards don't bob with the head
  const line = React.useMemo(() => { let s = 0; for (let i = 0; i < len; i++) { const q = face(i); s += q.bottom + 0.25 * q.h; } return s / len - 90; }, [face]); void fc; // -90: only the card's bottom edge tucks behind the shoulders, the text stays clear
  const rise = (d: number) => 1 - useSpring(f, d, {damping: 28, stiffness: 120});
  const cardW = 218, cardH = 250;
  const count = Math.round(ramp(f, 30, 54, d.before.value, d.after.value));
  const pop = useSpring(f, 56, {damping: 22, stiffness: 200});
  const card = (x: number, d: number, label: string, big: string, sub: string, extra?: React.ReactNode) => (
    <div style={{position: 'absolute', left: x, top: line - cardH, width: cardW, height: cardH, borderRadius: 30, transform: `translateY(${rise(d) * 330}px)`, ...darkGlass, padding: '24px 22px', fontFamily: SANS, color: '#fff'}}>
      <div style={{fontSize: 20, letterSpacing: 3, opacity: 0.6, fontWeight: 700}}>{label}</div>
      <div style={{fontSize: 64, fontWeight: 800, marginTop: 10, letterSpacing: -2}}>{big}</div>
      <div style={{fontSize: 22, opacity: 0.65}}>{sub}</div>{extra}
    </div>);
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    {card(16, 4, d.labels[0], fmtK(d.before.value), d.before.label)}
    {card(W - cardW - 16, 10, d.labels[1], fmtK(count), d.after.label,
      <div style={{position: 'absolute', left: 20, bottom: 22, padding: '8px 16px', borderRadius: 99, background: GREEN, color: '#06210f', fontWeight: 800, fontSize: 24, transform: `scale(${pop})`, transformOrigin: 'left center'}}>{d.delta}</div>)}
    <Cut src={fv} />
  </AbsoluteFill>;
};

/* 2 ─ /liquid-glass-chart ───────────────────────────────────────────── */
export const GlassGraph: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face} = useClip(); const fc = face(fv);
  const len = useVideoConfig().durationInFrames;
  const c = useFx<{title: string; period: string; total: number; delta: string; values: number[]}>(), vals = c.values, max = Math.max(...vals);
  const enter = useSpring(f, 6, {damping: 30, stiffness: 130});
  const total = Math.round(ramp(f, 14, 60, 0, c.total));
  const chinMax = React.useMemo(() => { let v = 0; for (let i = 0; i < len; i++) v = Math.max(v, face(i).chin); return v; }, [face]);
  const top = Math.min(chinMax + 30, H - 340); void fc; const cw = 600, ch = 320;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: W / 2 - cw / 2, top, width: cw, height: ch, borderRadius: 40, ...smokedGlass, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`, padding: 30, fontFamily: SANS, color: '#fff', boxSizing: 'border-box'}}>
      <div style={{fontSize: 22, fontWeight: 700, opacity: 0.9}}>{c.title} · {c.period}</div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: -3}}>{total.toLocaleString()}</div>
        <div style={{padding: '5px 14px', borderRadius: 99, background: GREEN, color: '#06210f', fontWeight: 800, fontSize: 22, opacity: ramp(f, 50, 58)}}>{c.delta}</div>
      </div>
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 28, height: 120, display: 'flex', alignItems: 'flex-end', gap: 14}}>
        {vals.map((v, i) => { const s = useSpring(f, 20 + i * 4, {damping: 26, stiffness: 150}); return <div key={i} style={{flex: 1, height: (v / max) * 120 * s, borderRadius: 10, background: i === vals.length - 1 ? '#fff' : 'rgba(255,255,255,0.5)'}} />; })}
      </div>
    </div>
  </AbsoluteFill>;
};

/* 3 ─ /freeze-frame ──────────────────────────────────────────── */
const HOLD = 48; // frames the freeze holds (the gesture is found in the first second, so it lets go well before the end)
export const FreezeFrame: React.FC = () => {
  const f = useCurrentFrame(); const {face, meta} = useClip(); const len = useVideoConfig().durationInFrames;
  const d = useFx<{name: string; role: string}>();
  // gesture peak: the frame where a hand is raised highest (frames 10-45, so the sticker lands early)
  const fz = React.useMemo(() => { let best = 24, by = 1e9; for (let i = 10; i < 30; i++) { for (const h of meta.hands[i] || []) { const ys = Object.values(h).map((p) => p[1]); const y = Math.min(...ys); if (y < by) { by = y; best = i; } } } return best; }, [meta]);
  const src = f <= fz ? f : f <= fz + HOLD ? fz : f - HOLD;
  const frozen = f > fz && f <= fz + HOLD, t = f - fz;
  const fc = face(fz);
  const grey = frozen ? ramp(t, 0, 6) * (1 - ramp(t, HOLD - 8, HOLD)) : 0;
  const flash = f > fz - 1 && f < fz + 7 ? 1 - ramp(f, fz, fz + 6) : 0;
  const pop = useSpring(Math.max(0, t), 2, {damping: 11, stiffness: 170});
  const stick = frozen ? pop * (1 - ramp(t, HOLD - 8, HOLD)) : 0;
  // name tag: first spot that doesn't touch a hand
  const handPts = (meta.hands[fz] || []).flatMap((h) => Object.values(h));
  const tagW = 400, tagH = 78, ty = fc.chin + 40;
  const spots = [W / 2 - tagW / 2, 24, W - tagW - 24];
  const spot = spots.find((x) => !handPts.some(([px, py]) => px > x - 30 && px < x + tagW + 30 && py > ty - 30 && py < ty + tagH + 30)) ?? spots[1];
  const segs = [{from: 0, to: fz, src: 0}, {from: fz + HOLD, to: len, src: fz}];
  return <AbsoluteFill style={{background: '#000'}}>
    <OutlineDefs id="stk" r={7} /><ClipAudio segments={segs} />
    <Base src={src} style={{filter: `grayscale(${grey}) blur(${grey * 12}px) brightness(${1 - grey * 0.35})`, transform: `scale(${1 + grey * 0.04})`}} />
    {stick > 0 && <Cut src={src} style={{opacity: Math.min(1, stick * 2), filter: 'url(#stk) drop-shadow(0 20px 30px rgba(0,0,0,0.5))', transform: `rotate(${-2.5 * stick}deg) scale(${1 + 0.05 * stick})`, transformOrigin: '50% 60%'}} />}
    {stick > 0 && <div style={{position: 'absolute', left: spot, top: ty + 30 * (1 - stick), width: tagW, height: tagH, borderRadius: 18, background: CORAL, boxShadow: '0 10px 30px rgba(0,0,0,0.35)', opacity: Math.min(1, stick * 2), fontFamily: SANS, color: '#fff', padding: '12px 22px', boxSizing: 'border-box', transform: 'rotate(-2.5deg)'}}>
      <div style={{fontSize: 34, fontWeight: 800, lineHeight: 1}}>{d.name}</div><div style={{fontSize: 20, opacity: 0.9, marginTop: 4, whiteSpace: 'nowrap'}}>{d.role}</div></div>}
    <AbsoluteFill style={{background: '#fff', opacity: flash}} />
  </AbsoluteFill>;
};
export const FREEZE_HOLD = HOLD;

/* 4 ─ /leaderboard ─────────────────────────────────────────────── */
const TIER_COL: Record<string, string> = {S: '#ff6b57', A: '#ffa94d', B: '#f4d35e', C: '#5fd38d', D: '#5aa9ff'};
const TILE_COL = ['#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#22c55e', '#eab308'];
export const TierList: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face} = useClip(); const fc = face(fv);
  // The panel sits under your chin. Instead of sliding the video up (which left a blurred gap at the bottom), zoom it
  // from the top just enough that the panel fits below the chin while the footage still fills the frame.
  const {meta} = useClip(); const tiers = useFx<{tiers: Record<string, [string, string?][]>}>().tiers;
  const maxChin = React.useMemo(() => Math.max(...(meta.faces as any[]).filter(Boolean).map((b) => b.y + b.h)), [meta]);
  const order = ['D', 'C', 'B', 'A', 'S'], rowH = 62, ph = 28 + 5 * rowH, gapBelowChin = 66, bottomPad = 20;
  const shift = Math.min(0, (H - bottomPad - ph - gapBelowChin - maxChin) / (1 - maxChin / H)), zoom = (H - shift) / H;
  const chin = shift + fc.chin * zoom, pTop = shift + maxChin * zoom + gapBelowChin;
  let n = 0; const landAt: Record<string, number[]> = {};
  order.forEach((t) => { landAt[t] = (tiers[t] ?? []).map(() => 20 + 6 * n++); });
  const lastLand = Math.max(...Object.values(landAt).flat()) + 14;
  const ranked = f > lastLand;
  const panel = useSpring(f, 6, {damping: 18, stiffness: 130});
  const glow = ramp(f, lastLand - 8, lastLand + 4) * (0.6 + 0.4 * Math.sin(f / 4));
  return <AbsoluteFill style={{background: '#0b0c10'}}>
    
    <Base src={fv} style={{transform: `translateY(${shift}px) scale(${zoom})`, transformOrigin: '50% 0'}} />
    <div style={{position: 'absolute', top: pTop - 50, left: 0, width: W, display: 'flex', justifyContent: 'center', opacity: panel}}>
      <div style={{...darkGlass, borderRadius: 99, padding: '8px 22px', fontFamily: SANS, color: '#fff', fontWeight: 700, fontSize: 24, display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{width: 14, height: 14, borderRadius: 99, background: ranked ? GREEN : '#888'}} />{ranked ? 'Ranked ✓' : 'Ranking' + '.'.repeat(1 + (Math.floor(f / 6) % 3))}</div></div>
    <div style={{position: 'absolute', left: 36, top: pTop, width: W - 72, borderRadius: 34, ...darkGlass, padding: 14, opacity: panel, transform: `translateY(${(1 - panel) * 50}px)`}}>
      {['S', 'A', 'B', 'C', 'D'].map((t) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 14, height: rowH, borderBottom: t === 'D' ? 'none' : '1px solid rgba(255,255,255,0.1)', boxShadow: t === 'S' ? `inset 0 0 ${60 * glow}px ${TIER_COL.S}55` : undefined, borderRadius: t === 'S' ? 20 : 0}}>
          <div style={{width: 48, height: 48, borderRadius: 14, background: TIER_COL[t], display: 'grid', placeItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 27, color: '#1a1a1a', marginLeft: 6, boxShadow: t === 'S' ? `0 0 ${30 * glow}px ${TIER_COL.S}` : undefined}}>{t}</div>
          {(tiers[t] ?? []).map(([nm, file], i) => { const s = useSpring(f, landAt[t][i], {damping: 14, stiffness: 150}); return <div key={nm} style={{width: 48, height: 48, borderRadius: 14, background: '#fff', display: 'grid', placeItems: 'center', transform: `translateX(${(1 - s) * 700}px)`, opacity: s > 0.01 ? 1 : 0, boxShadow: '0 4px 14px rgba(0,0,0,0.35)'}}>{file ? <Img src={asset(file)} style={{width: 28, height: 28, objectFit: 'contain'}} /> : <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 22, color: '#1a1a1a'}}>{nm.slice(0, 1).toUpperCase()}</span>}</div>; })}
        </div>))}
    </div>
  </AbsoluteFill>;
};

/* 5 ─ /text-behind ───────────────────────────────────────────── */
export const TextBehind: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {headTop, frames} = useClip(); const len = useVideoConfig().durationInFrames;
  const word = useFx<{word: string}>().word, fontPx = 400;
  const [m, setM] = useState<{size: number; cap: number; asc: number} | null>(null);
  const [h] = useState(() => delayRender('measure'));
  useEffect(() => { document.fonts.load(`${fontPx}px Anton`).then(() => { const c = document.createElement('canvas').getContext('2d')!; c.font = `${fontPx}px Anton`; const size = fontPx * 640 / c.measureText(word).width; c.font = `${size}px Anton`; const t2 = c.measureText(word); setM({size, cap: t2.actualBoundingBoxAscent, asc: t2.fontBoundingBoxAscent}); continueRender(h); }); }, []);
  const topMin = React.useMemo(() => { let v = 1e9; for (let i = 0; i < frames; i++) v = Math.min(v, headTop(i)); return v; }, []);
  // The word rises up from behind your shoulders, holds, then sinks back down and fades just before the effect ends.
  // Real-time clock (fv) so it doesn't read as a still.
  const rise = ramp(fv, 4, 24), drop = ramp(fv, len - 16, len - 2, 0, 1, Easing.in(Easing.cubic));
  if (!m) return null;
  const baseline = topMin + 0.2 * m.cap;              // head covers at most 20% of the letter height on the worst frame
  const shift = Math.max(0, 60 - (baseline - m.cap)); // push the footage down if the word would leave the frame
  return <AbsoluteFill style={{background: '#0b0c10'}}>
    
    <Base src={fv} style={{filter: 'blur(40px) brightness(0.45)', transform: 'scale(1.4)'}} />
    <Base src={fv} style={{transform: `translateY(${shift}px)`}} />
    <div style={{position: 'absolute', left: 0, width: W, top: baseline + shift - m.asc, textAlign: 'center', fontFamily: ANTON, fontSize: m.size, whiteSpace: 'nowrap', opacity: Math.min(1, rise * 2) * (1 - drop), transform: `translateY(${((1 - rise) * 0.75 + drop * 0.9) * m.cap}px)`}}>
      <span style={{background: 'linear-gradient(#fff 30%, #aab4c8)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.35))'}}>{word}</span></div>
    <Cut src={fv} style={{transform: `translateY(${shift}px)`}} />
  </AbsoluteFill>;
};

