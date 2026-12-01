import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {Base, Cut, useClip, useFx, asset, frameUrl, W, H, SANS, SERIF, MONO, CORAL, GREEN, ramp, useSpring, glass, darkGlass, SPEED} from '../lib';


/* /widget-halo — frosted glass widgets pop in around your head */
export const GlassWidgets: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */
  const pop = (d: number) => useSpring(f, d, {damping: 14, stiffness: 160});
  const card = (d: number, style: React.CSSProperties, children: React.ReactNode) => { const s = pop(d);
    // Darker-tinted frosted glass so white text stays readable over a light wall.
    return <div style={{position: 'absolute', borderRadius: 28, ...glass, background: 'linear-gradient(145deg, rgba(30,30,38,0.42), rgba(30,30,38,0.24))', backdropFilter: 'blur(24px) saturate(1.3)', WebkitBackdropFilter: 'blur(24px) saturate(1.3)', textShadow: '0 1px 8px rgba(0,0,0,0.25)', fontFamily: SANS, color: '#fff', padding: 18, boxSizing: 'border-box', opacity: s, transform: `scale(${0.6 + 0.4 * s})`, ...style}}>{children}</div>; };
  const d = useFx<{count: number; countLabel: string; countSub: string; progressLabel: string; name: string; handle: string; statLabel: string; stat: string; ring: [string, string]; badge: [string, string]}>(); const {clip, frames} = useClip();
  const prog = ramp(f, 20, 120), ring = ramp(f, 30, 100), bars = [9, 7, 6, 5, 4, 3, 2.5];
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    {card(4, {left: 28, top: 90, width: 250, height: 190}, <>
      <div style={{fontSize: 18, fontWeight: 700, opacity: 0.8, display: 'flex', gap: 8, alignItems: 'center'}}><span style={{color: CORAL}}>✺</span>{d.countLabel}</div>
      <div style={{fontSize: 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1}}>{Math.round(ramp(f, 4, 40, 0, d.count))}</div>
      <div style={{fontSize: 18, opacity: 0.75}}>{d.countSub}</div></>)}
    {card(10, {right: 28, top: 90, width: 330, height: 96}, <>
      <div style={{fontSize: 18, fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center'}}><span style={{width: 10, height: 10, borderRadius: 99, background: '#ff3b30'}} />{d.progressLabel}<span style={{marginLeft: 'auto', fontWeight: 500, opacity: 0.75, fontFamily: MONO, fontSize: 15}}>{Math.round(prog * 100)}%</span></div>
      <div style={{height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.25)', marginTop: 14, overflow: 'hidden'}}><div style={{width: `${prog * 100}%`, height: '100%', background: '#fff'}} /></div></>)}
    {card(16, {right: 28, top: 204, width: 330, height: 92, display: 'flex', alignItems: 'center', gap: 14}, <>
      <div style={{width: 52, height: 52, borderRadius: 99, overflow: 'hidden', flexShrink: 0}}><Img src={frameUrl(clip, frames, 0)} style={{width: 52, height: 92, objectFit: 'cover', marginTop: -24}} /></div>
      <div style={{flex: 1}}><div style={{fontSize: 21, fontWeight: 800}}>{d.name}</div><div style={{fontSize: 16, opacity: 0.7}}>{d.handle}</div></div>
      <div style={{padding: '8px 16px', borderRadius: 99, background: f > 70 ? 'rgba(255,255,255,0.22)' : '#0a84ff', color: '#fff', fontWeight: 700, fontSize: 17}}>{f > 70 ? 'Following' : 'Follow'}</div></>)}
    {card(22, {left: 22, top: 560, width: 176, height: 230}, <>
      <div style={{fontSize: 16, fontWeight: 700, opacity: 0.8}}>{d.statLabel}</div>
      <div style={{fontSize: 40, fontWeight: 800, letterSpacing: -1}}>{d.stat}</div>
      <div style={{position: 'absolute', left: 18, right: 18, bottom: 18, height: 90, display: 'flex', alignItems: 'flex-end', gap: 6}}>
        {bars.map((v, i) => <div key={i} style={{flex: 1, borderRadius: 3, background: i === 0 ? '#fff' : 'rgba(255,255,255,0.55)', height: (v / 9) * 90 * pop(30 + i * 3)}} />)}</div></>)}
    {card(28, {right: 22, top: 600, width: 170, height: 170, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0}, <>
      <svg width={170} height={170} style={{position: 'absolute', transform: 'rotate(-90deg)'}}><circle cx={85} cy={85} r={68} stroke="rgba(255,255,255,0.25)" strokeWidth={10} fill="none" /><circle cx={85} cy={85} r={68} stroke={GREEN} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} /></svg>
      <div style={{textAlign: 'center'}}><div style={{fontSize: 44, fontWeight: 800}}>{d.ring[0]}</div><div style={{fontSize: 15, opacity: 0.7}}>{d.ring[1]}</div></div></>)}
    {card(40, {left: W / 2 - 160, top: 1160, width: 320, height: 58, borderRadius: 99, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 600}, <>{d.badge[0]}&nbsp;<span style={{color: '#ffb199', fontWeight: 800}}>{d.badge[1]}</span></>)}
  </AbsoluteFill>;
};

/* /clip-ring — thumbnail cards circle your head in 3D, passing behind you */
// Each card plays another effect's render (frames extracted by tools/prep-ring.mjs into public/ring/<variant>/).
type Card = {label: string; color?: string; image?: string};
const RING_COLS = ['#2ecc71', '#0a84ff', '#ffd400', '#ff6a4d', '#b38cff', '#ff3b30', '#34d27b', '#5ac8fa'];
export const Orbit: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face, clip, frames} = useClip(); const fc = face(fv); const len = useVideoConfig().durationInFrames;
  // cards show your own pictures, or moments from this clip when none are given
  const ORBIT = useFx<{cards: Card[]}>().cards.map((c, i) => [c.image ?? '', c.label, c.color ?? RING_COLS[i % RING_COLS.length]] as const);
  const enter = useSpring(f, 2, {damping: 18, stiffness: 90}), N = ORBIT.length, cw = 136, ch = 240;
  const items = ORBIT.map(([clip, label, col], i) => {
    const a = f * 0.04 + (i / N) * Math.PI * 2, depth = Math.sin(a);
    const x = fc.cx + Math.cos(a) * 310 * enter, y = fc.chin - 20 + depth * 130 - Math.cos(a) * 30, s = 0.72 + 0.28 * (depth + 1) / 2;
    return {clip, label, col, depth, x, y, s, i};
  });
  const card = (c: typeof items[number]) => <div key={c.i} style={{position: 'absolute', left: c.x - cw / 2, top: c.y - ch / 2, width: cw, height: ch, borderRadius: 14, overflow: 'hidden', border: '3px solid #fff', boxShadow: '0 12px 28px rgba(0,0,0,0.45)', transform: `scale(${c.s}) rotate(${(c.i % 2 ? 1 : -1) * 4}deg)`, filter: `brightness(${0.75 + 0.25 * (c.depth + 1) / 2})`, opacity: enter, background: '#000'}}>
    <Img src={c.clip ? asset(c.clip) : frameUrl(clip, frames, (c.i * 37 + fv) % Math.max(1, len))} style={{width: cw, height: ch, objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 6, right: 6, top: 8, padding: '3px 0', borderRadius: 6, background: c.col, color: '#111', fontFamily: SANS, fontWeight: 800, fontSize: 13, textAlign: 'center'}}>{c.label}</div></div>;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    {items.filter((c) => c.depth < 0).sort((a, b) => a.depth - b.depth).map(card)}
    <Cut src={fv} />
    {items.filter((c) => c.depth >= 0).sort((a, b) => a.depth - b.depth).map(card)}
  </AbsoluteFill>;
};

/* /chart-drop — a bar chart drops into the top half, you sit just below it */
export const ChartDrop: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {headTop} = useClip();
  // Chart panel is a fixed top band; the video is pushed down so the head top lands just under the bars (one constant shift, no jitter).
  const drop = useSpring(f, 4, {damping: 18, stiffness: 110}), ph = 610, DY = Math.max(0, 590 - headTop(0));
  const cd = useFx<{headline: [string, string, string]; bars: [string, number][]; unit: string}>(), data = cd.bars;
  const MAX = Math.max(...data.map((d) => d[1])), MI = data.findIndex((d) => d[1] === MAX);
  const bw = 62, gap = 22, x0 = (W - (data.length * bw + (data.length - 1) * gap)) / 2, base = ph - 56, maxH = 270;
  const circ = ramp(f, 56, 76);
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${DY * drop}px)`}}><Base src={fv} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: ph, background: '#f3efe6', transform: `translateY(${(drop - 1) * ph}px)`, boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>
      <div style={{position: 'absolute', left: 48, top: 70, fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#151515', letterSpacing: -1.5, lineHeight: 1.05}}>{cd.headline[0]}<br />{cd.headline[1]} <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#e5322d', textDecoration: 'underline', textDecorationThickness: 3, textUnderlineOffset: 6}}>{cd.headline[2]}</span></div>
      {data.map(([l, v], i) => { const s = useSpring(f, 14 + i * 4, {damping: 15, stiffness: 120}), h = (v / MAX) * maxH * s, top = v === MAX;
        return <div key={l} style={{position: 'absolute', left: x0 + i * (bw + gap), top: base - h, width: bw, height: h, background: top ? 'repeating-linear-gradient(45deg, #e5322d 0 6px, #c42520 6px 12px)' : '#e5322d', borderRadius: '6px 6px 0 0'}}>
          <div style={{position: 'absolute', top: -30, left: -10, right: -10, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: top ? 0 : 20, color: '#151515', opacity: s}}>{v}{cd.unit}</div>
          <div style={{position: 'absolute', bottom: -28, left: -14, right: -14, textAlign: 'center', fontFamily: SANS, fontSize: 15, color: '#555'}}>{l}</div></div>; })}
      {(() => { const i = MI, cx = x0 + i * (bw + gap) + bw / 2, cy = base - maxH - 46; return <>
        <div style={{position: 'absolute', left: cx - 70, top: cy - 30, width: 140, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#151515', opacity: ramp(f, 40, 50)}}>{MAX}{cd.unit}</div>
        <svg width={190} height={90} style={{position: 'absolute', left: cx - 95, top: cy - 42, overflow: 'visible'}}><ellipse cx={95} cy={36} rx={88} ry={36} fill="none" stroke="#e5322d" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform="rotate(-4 95 36)" /></svg></>; })()}
    </div>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${DY * drop}px)`}}><Cut src={fv} /></div>
  </AbsoluteFill>;
};

/* /edit-steps — an editing checklist ticks itself off in the lower third */
export const Todo: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */
  const td = useFx<{title: string; rows: [string, string][]}>(), rows = td.rows;
  const enter = useSpring(f, 4, {damping: 16, stiffness: 140}), at = (i: number) => 22 + i * 18, done = rows.filter((_, i) => f >= at(i)).length;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 860, borderRadius: 30, ...darkGlass, background: 'rgba(18,18,22,0.82)', padding: '22px 28px', fontFamily: SANS, color: '#fff', opacity: enter, transform: `translateY(${(1 - enter) * 80}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 25, fontWeight: 700, marginBottom: 12}}>
        <span style={{color: CORAL, fontSize: 26}}>✺</span>{td.title}<span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 18, opacity: 0.55}}>{done} of {rows.length}</span></div>
      {rows.map(([t, m], i) => { const k = useSpring(f, at(i), {damping: 12, stiffness: 240}), on = f >= at(i), busy = !on && f >= at(i) - 18 && f >= 22 - 18;
        return <div key={t} style={{display: 'flex', alignItems: 'center', gap: 16, height: 52}}>
          <div style={{width: 30, height: 30, borderRadius: 99, border: on ? 'none' : '2.5px solid rgba(255,255,255,0.35)', background: on ? GREEN : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.6 + 0.4 * k : 1})`, boxSizing: 'border-box'}}>
            {on ? <svg width={18} height={18} viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke="#06210f" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : busy ? <div style={{width: 30, height: 30, borderRadius: 99, border: '2.5px solid transparent', borderTopColor: '#fff', transform: `rotate(${f * 24}deg)`, boxSizing: 'border-box', marginTop: -2.5}} /> : null}</div>
          <div style={{flex: 1, fontSize: 25, fontWeight: 600, opacity: on ? 1 : 0.45}}>{t}</div>
          <div style={{fontFamily: MONO, fontSize: 16, color: on ? GREEN : '#fff', opacity: on ? 0.9 : 0.3}}>{m}</div></div>; })}
    </div>
  </AbsoluteFill>;
};

/* /edit-panel — an editing window builds above you while the playhead sweeps */
export const Timeline: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {clip, frames} = useClip(); const DY = 170; const tl = useFx<{headline: [string, string]; tag: string}>();
  const enter = useSpring(f, 2, {damping: 17, stiffness: 120}), p = ramp(f, 12, 125, 0, 1, (t) => t);
  const pw = 640, tx = 92, tw = pw - tx - 20;
  const track = (label: string, y: number, h: number, kids: React.ReactNode) => <div style={{position: 'absolute', left: 0, right: 0, top: y, height: h}}>
    <div style={{position: 'absolute', left: 14, top: h / 2 - 9, fontFamily: MONO, fontSize: 12, color: 'rgba(255,255,255,0.55)', letterSpacing: 1}}>{label}</div>
    <div style={{position: 'absolute', left: tx, width: tw, top: 0, height: h}}>{kids}</div></div>;
  const blocks = (items: [number, number, string][], h: number) => items.map(([a, b, c], i) => <div key={i} style={{position: 'absolute', left: a * tw, width: (b - a) * tw - 3, top: 3, height: h - 6, borderRadius: 5, background: c, opacity: ramp(f, 8 + i * 3, 14 + i * 3)}} />);
  return <AbsoluteFill style={{background: '#f3efe6'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${DY}px)`}}><Base src={fv} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 560, background: '#f3efe6'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#151515', letterSpacing: -1.5, opacity: enter}}>{tl.headline[0]} <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#e5322d'}}>{tl.headline[1]}</span></div>
    <div style={{position: 'absolute', left: (W - pw) / 2, top: 150, width: pw, height: 330, borderRadius: 18, background: 'linear-gradient(180deg, #2a1838, #1c1026)', boxShadow: '0 24px 50px rgba(60,20,80,0.45)', overflow: 'hidden', transform: `translateY(${(1 - enter) * -40}px)`, opacity: enter}}>
      <div style={{height: 36, display: 'flex', alignItems: 'center', gap: 7, padding: '0 14px', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 11, height: 11, borderRadius: 99, background: c}} />)}
        <div style={{marginLeft: 10, fontFamily: MONO, fontSize: 13, color: 'rgba(255,255,255,0.7)', letterSpacing: 2}}>{tl.tag}</div>
        <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 13, color: '#ff7ac6'}}>1080 × 1920</div></div>
      {track('VIDEO', 48, 70, Array.from({length: 9}, (_, i) => <Img key={i} src={frameUrl(clip, frames, i * (frames / 9))} style={{position: 'absolute', left: i * (tw / 9), width: tw / 9 - 2, height: 70, objectFit: 'cover', borderRadius: 4}} />))}
      {track('CAPTIONS', 126, 34, blocks([[0, 0.22, '#ff7ac6'], [0.24, 0.5, '#ff7ac6'], [0.52, 0.8, '#ff7ac6'], [0.82, 1, '#ff7ac6']], 34))}
      {track('EFFECTS', 166, 34, blocks([[0.05, 0.4, '#b38cff'], [0.45, 0.7, '#7b5cff'], [0.74, 0.98, '#b38cff']], 34))}
      {track('GRADE', 206, 34, blocks([[0, 1, 'rgba(255,170,90,0.75)']], 34))}
      {track('AUDIO', 246, 56, <svg width={tw} height={56}>{Array.from({length: 90}, (_, i) => { const h = 6 + random('w' + i) * 40 * (0.5 + 0.5 * Math.sin(i / 5)); return <rect key={i} x={i * (tw / 90)} y={28 - h / 2} width={2.4} height={h} fill={i / 90 < p ? '#ff7ac6' : 'rgba(255,255,255,0.35)'} />; })}</svg>)}
      <div style={{position: 'absolute', left: tx + p * tw - 1.5, top: 40, bottom: 8, width: 3, background: '#ff3da5', boxShadow: '0 0 14px 4px rgba(255,61,165,0.75)'}}><div style={{position: 'absolute', top: -6, left: -7, width: 17, height: 12, borderRadius: 3, background: '#ff3da5'}} /></div>
      <div style={{position: 'absolute', right: 16, bottom: 10, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#fff'}}>{Math.round(p * 100)}%</div>
    </div>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${DY}px)`}}><Cut src={fv} /></div>
  </AbsoluteFill>;
};

