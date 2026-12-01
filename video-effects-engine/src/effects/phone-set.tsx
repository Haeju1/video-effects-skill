import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, random, Easing} from 'remotion';
import {Base, Cut, useClip, useFx, W, H, SANS, SERIF, MONO, ANTON, CORAL, GREEN, ramp, useSpring, darkGlass, SPEED} from '../lib';

const BLUE = '#0a84ff';

/* /notification-stack — iPhone notifications pile up above your head */
type Note = {app: string; color: string; title: string; body: string};
export const NotificationStack: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const nh = 104, gap = 12;
  const NOTES = useFx<{notes: Note[]}>().notes.map((n) => [n.app, n.color, n.app.slice(0, 1).toUpperCase(), n.title, n.body]);
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    {NOTES.map(([app, col, ic, title, body], i) => {
      const t0 = 8 + i * 22, s = useSpring(f, t0, {damping: 15, stiffness: 170});
      const below = NOTES.slice(i + 1).reduce((a, _, j) => a + useSpring(f, 8 + (i + 1 + j) * 22, {damping: 15, stiffness: 170}), 0);
      const y = 60 + below * (nh + gap) - (1 - s) * 160, sc = 1 - 0.04 * below;
      return <div key={i} style={{position: 'absolute', left: 34, right: 34, top: y, height: nh, borderRadius: 30, ...darkGlass, background: 'rgba(40,40,46,0.72)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', fontFamily: SANS, color: '#fff', opacity: s * (1 - 0.25 * below), transform: `scale(${sc})`, boxSizing: 'border-box'}}>
        <div style={{width: 58, height: 58, borderRadius: 14, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, flexShrink: 0}}>{ic}</div>
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 700}}><span>{title}</span><span style={{fontWeight: 500, opacity: 0.55, fontSize: 19}}>now</span></div>
          <div style={{fontSize: 21, opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{body}</div></div>
      </div>;
    })}
  </AbsoluteFill>;
};

/* /chat-bubbles — an iMessage thread types out over your chest */
export const ChatBubbles: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */
  // each message lands 40 animation frames after the last; your replies (after the first message) show "typing…" first
  const msgs: [boolean, string, number][] = useFx<{messages: {me: boolean; text: string}[]}>().messages.map((m, i) => [m.me, m.text, 8 + i * 40 + (i > 1 ? 12 : 0)]);
  const typingAt = msgs.find((m, i) => i > 0 && m[0] && f >= m[2] - 28 && f < m[2]);
  const typing = !!typingAt;
  const shown = msgs.filter((m) => f >= m[2]);
  const rows = shown.length + (typing ? 1 : 0), rowH = 92, bottom = 1220;
  const Bubble: React.FC<{me: boolean; at: number; children: React.ReactNode; idx: number}> = ({me, at, children, idx}) => {
    const s = useSpring(f, at, {damping: 13, stiffness: 200});
    return <div style={{position: 'absolute', top: bottom - (rows - idx) * rowH, [me ? 'right' : 'left']: 40, maxWidth: 520, padding: '18px 26px', borderRadius: 34, background: me ? BLUE : '#e9e9eb', color: me ? '#fff' : '#111', fontFamily: SANS, fontSize: 30, fontWeight: 500, transform: `scale(${s})`, transformOrigin: me ? 'right bottom' : 'left bottom', boxShadow: '0 8px 24px rgba(0,0,0,0.25)'}}>{children}</div>;
  };
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: rows * rowH + 120, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.55) 40%)'}} />
    {shown.map(([me, text, at], i) => <Bubble key={i} me={me} at={at} idx={i}>{text}</Bubble>)}
    {typing && <Bubble me at={typingAt![2] - 28} idx={shown.length}><div style={{display: 'flex', gap: 10, height: 36, alignItems: 'center'}}>{[0, 1, 2].map((d) => <div key={d} style={{width: 14, height: 14, borderRadius: 99, background: '#fff', opacity: 0.4 + 0.6 * Math.max(0, Math.sin((f - d * 4) / 4))}} />)}</div></Bubble>}
  </AbsoluteFill>;
};

/* /search-bar — a search query types out above your head, autocomplete drops down */
export const SearchBar: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const d = useFx<{query: string; completions: string[]}>(), q = d.query;
  const enter = useSpring(f, 4, {damping: 15, stiffness: 150});
  const n = Math.floor(ramp(f, 14, 54, 0, q.length, (t) => t)), drop = useSpring(f, 58, {damping: 16, stiffness: 160});
  const sugg = d.completions.map((c) => q + c), pick = f >= 92 ? sugg.length - 1 : -1;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 110, borderRadius: 40, background: '#fff', boxShadow: '0 18px 50px rgba(0,0,0,0.35)', fontFamily: SANS, overflow: 'hidden', opacity: enter, transform: `translateY(${(1 - enter) * -60}px)`}}>
      <div style={{height: 84, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px'}}>
        <svg width={32} height={32} viewBox="0 0 24 24"><circle cx={10} cy={10} r={7} stroke="#5f6368" strokeWidth={2.4} fill="none" /><path d="M15.5 15.5 L21 21" stroke="#5f6368" strokeWidth={2.4} strokeLinecap="round" /></svg>
        <div style={{fontSize: 31, color: '#202124'}}>{q.slice(0, n)}<span style={{opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: BLUE}}>|</span></div></div>
      <div style={{height: drop * sugg.length * 72, overflow: 'hidden', borderTop: drop > 0.02 ? '1.5px solid #e8eaed' : 'none'}}>
        {sugg.map((s, i) => <div key={s} style={{height: 72, display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px', fontSize: 27, color: '#202124', background: pick === i ? '#eef3fe' : '#fff'}}>
          <svg width={24} height={24} viewBox="0 0 24 24"><circle cx={10} cy={10} r={6} stroke="#9aa0a6" strokeWidth={2.2} fill="none" /><path d="M14.5 14.5 L19 19" stroke="#9aa0a6" strokeWidth={2.2} strokeLinecap="round" /></svg>
          <span>{q}<b>{s.slice(q.length)}</b></span></div>)}
      </div></div>
  </AbsoluteFill>;
};

/* /number-ticker — a huge odometer number rolls up behind you */
export const NumberTicker: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {headTop} = useClip(); const d = useFx<{number: string; label: string}>(), target = d.number, digits = target.replace(/[^0-9]/g, '').length, fs = Math.min(196, 1100 / Math.max(1, target.length)), dh = fs * 1.05;
  const top = headTop(fv) - dh * 0.55;
  let di = 0;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', fontFamily: ANTON, fontSize: fs, color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.25)', opacity: ramp(f, 2, 10)}}>
      {target.split('').map((ch, i) => {
        if (!/[0-9]/.test(ch)) return <div key={i} style={{height: dh, lineHeight: `${dh}px`}}>{ch}</div>;
        const k = di++, d = Number(ch), spins = 2 + (digits - k), s = useSpring(f, 8 + k * 5, {damping: 26, stiffness: 50, mass: 1.4});
        const pos = (spins * 10 + d) * s;
        return <div key={i} style={{height: dh, overflow: 'hidden'}}><div style={{transform: `translateY(${-(pos % 10) * dh}px)`}}>
          {[...Array(11)].map((_, j) => <div key={j} style={{height: dh, lineHeight: `${dh}px`, textAlign: 'center'}}>{j % 10}</div>)}</div></div>;
      })}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: top - 36, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 8, color: CORAL, opacity: ramp(f, 40, 52)}}>{d.label}</div>
    <Cut src={fv} />
  </AbsoluteFill>;
};

/* /cursor-click — a mouse cursor flies in and clicks buttons around you */
export const CursorClick: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */
  const spots = [{x: 60, y: 200}, {x: 360, y: 330}, {x: 120, y: 1080}];
  const btns = useFx<{buttons: string[]}>().buttons.slice(0, 3).map((label, i) => ({...spots[i], label, at: 30 + i * 32}));
  const pts = [{x: 760, y: 700, t: 0}, ...btns.map((b) => ({x: b.x + 90, y: b.y + 40, t: b.at - 2})), {x: 760, y: 1300, t: 134}];
  const seg = Math.max(0, pts.findIndex((p, i) => i > 0 && f <= p.t) - 1);
  const a = pts[seg], b = pts[seg + 1] ?? a, tt = ramp(f, a.t + 4, b.t, 0, 1, Easing.inOut(Easing.cubic));
  const cx = a.x + (b.x - a.x) * tt, cy = a.y + (b.y - a.y) * tt;
  const press = btns.some((bb) => f >= bb.at - 2 && f < bb.at + 3);
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    {btns.map((bb, i) => {
      const s = useSpring(f, 6 + i * 6, {damping: 12, stiffness: 180}), hit = f >= bb.at, down = f >= bb.at - 2 && f < bb.at + 3;
      const rip = ramp(f, bb.at, bb.at + 14);
      return <div key={bb.label} style={{position: 'absolute', left: bb.x, top: bb.y, transform: `scale(${s * (down ? 0.92 : 1)})`, transformOrigin: 'left top'}}>
        <div style={{position: 'relative', padding: '20px 34px', borderRadius: 22, background: hit ? GREEN : '#fff', color: hit ? '#06210f' : '#111', fontFamily: SANS, fontSize: 30, fontWeight: 700, boxShadow: '0 14px 36px rgba(0,0,0,0.35)', display: 'flex', gap: 12, alignItems: 'center', whiteSpace: 'nowrap'}}>
          {hit && <span>✓</span>}{bb.label}
          {hit && rip < 1 && <div style={{position: 'absolute', left: 90 - 80 * rip, top: 40 - 80 * rip, width: 160 * rip, height: 160 * rip, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.9)', opacity: 1 - rip}} />}
        </div></div>;
    })}
    <svg width={44} height={56} viewBox="0 0 22 28" style={{position: 'absolute', left: cx, top: cy, transform: `scale(${press ? 0.85 : 1})`, transformOrigin: 'top left', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))'}}>
      <path d="M1 1 L1 22 L6.5 16.8 L10.2 25.5 L13.6 24 L9.9 15.5 L17.5 15.5 Z" fill="#000" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></svg>
  </AbsoluteFill>;
};

/* /polaroid-drop — the frame freezes into a polaroid that drops onto a stack */
export const PolaroidDrop: React.FC = () => {
  const f = useCurrentFrame(); const FZ = 22; const caps = useFx<{captions: string[]}>().captions;
  const s = useSpring(f, FZ + 3, {damping: 15, stiffness: 140});
  const pw = 470, ph = pw * 1.2 + 110, scale = interpolate(s, [0, 1], [W / pw, 1]), rot = -6 * s;
  const Pol: React.FC<{src: number; r: number; dx: number; dy: number; caption: string}> = ({src, r, dx, dy, caption}) =>
    <div style={{position: 'absolute', left: (W - pw) / 2 + dx, top: (H - ph) / 2 + dy, width: pw, height: ph, background: '#fbfaf6', boxShadow: '0 20px 50px rgba(0,0,0,0.45)', transform: `rotate(${r}deg)`}}>
      <div style={{position: 'absolute', left: 24, top: 24, width: pw - 48, height: (pw - 48) * 1.2, overflow: 'hidden', background: '#000'}}>
        <div style={{transform: `scale(${(pw - 48) / W})`, transformOrigin: 'top left', width: W, height: H, position: 'absolute', top: -60}}><Base src={src} /></div></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: '#222'}}>{caption}</div></div>;
  if (f < FZ) return <AbsoluteFill style={{background: '#000'}}><Base src={f} /></AbsoluteFill>;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Base src={f} style={{filter: `blur(${18 * s}px) brightness(${1 - 0.55 * s})`, transform: 'scale(1.1)'}} />
    <div style={{opacity: s}}>
      <Pol src={60} r={9} dx={40} dy={30} caption={caps[0]} />
      <Pol src={40} r={-12} dx={-50} dy={10} caption={caps[1]} />
    </div>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - s) * 0}px) scale(${scale}) rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', left: (W - pw) / 2, top: (H - ph) / 2, width: pw, height: ph, background: '#fbfaf6', boxShadow: `0 ${30 * s}px ${70 * s}px rgba(0,0,0,0.5)`}}>
        <div style={{position: 'absolute', left: 24 * s, top: 24 * s, width: pw - 48 * s, height: (pw - 48) * 1.2 + 48 * (1 - s) * 2.6, overflow: 'hidden', background: '#000'}}>
          <div style={{transform: `scale(${(pw - 48 * s) / W})`, transformOrigin: 'top left', width: W, height: H, position: 'absolute', top: -60 * s}}><Base src={FZ} /></div></div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: '#222', opacity: ramp(f, FZ + 24, FZ + 36)}}>{caps[2]}</div>
      </div></div>
    <AbsoluteFill style={{background: '#fff', opacity: ramp(f, FZ, FZ + 8, 0.9, 0)}} />
  </AbsoluteFill>;
};
