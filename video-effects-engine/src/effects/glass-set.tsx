import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Base, useClip, useFx, W, H, SANS, ramp, useSpring, smokedGlass, SPEED} from '../lib';

/* /apple-ui-toggles — iOS switch list over your chest, switching on one by one */
export const AppleToggles: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face} = useClip(); const fc = face(fv);
  const enter = useSpring(f, 8, {damping: 17, stiffness: 130});
  const rows = useFx<{rows: string[]}>().rows;
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: 70, right: 70, top: Math.min(fc.chin + 80, H - 40 - rows.length * 84 - 16), borderRadius: 40, background: 'rgba(247,247,250,0.96)', boxShadow: '0 24px 60px rgba(0,0,0,0.45)', padding: '8px 30px', opacity: enter, transform: `translateY(${(1 - enter) * 60}px) scale(${0.94 + 0.06 * enter})`, fontFamily: SANS}}>
      {rows.map((r, i) => { const k = useSpring(f, 26 + i * 20, {damping: 15, stiffness: 220}); return <div key={r} style={{display: 'flex', alignItems: 'center', height: 84, borderBottom: i < rows.length - 1 ? '1.5px solid #e1e1e6' : 'none'}}>
        <div style={{flex: 1, fontSize: 33, fontWeight: 600, color: '#111'}}>{r}</div>
        <div style={{width: 84, height: 51, borderRadius: 99, background: `rgb(${209 + (52 - 209) * k}, ${209 + (199 - 209) * k}, ${214 + (89 - 214) * k})`, position: 'relative'}}>
          <div style={{position: 'absolute', top: 3, left: 3 + 33 * k, width: 45, height: 45, borderRadius: 99, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.3)'}} /></div></div>; })}
    </div>
  </AbsoluteFill>;
};

/* /liquid-glass-graph — iOS-26 style glass card with a glowing line chart */
export const LiquidGlassGraph: React.FC = () => {
  const fv = useCurrentFrame(), f = fv * SPEED; /* fv = footage frame, f = animation clock */ const {face} = useClip(); const fc = face(fv);
  const d = useFx<{title: string; value: number; prefix: string; suffix: string; points: number[]}>(), len = useVideoConfig().durationInFrames;
  const enter = useSpring(f, 6, {damping: 30, stiffness: 120}), pts = d.points, pmax = Math.max(...pts), pmin = Math.min(0, ...pts);
  const cw = 600, ch = 330;
  const chinMax = React.useMemo(() => { let v = 0; for (let i = 0; i < len; i++) v = Math.max(v, face(i).chin); return v; }, [face]);
  const top = Math.min(chinMax + 30, H - 350); void fc; const gw = cw - 70, gh = 130;
  const P = pts.map((v, i) => [i * (gw / (pts.length - 1)), gh - ((v - pmin) / (pmax - pmin || 1)) * gh] as const);
  const path = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const draw = 1 - ramp(f, 16, 62), val = Math.round(ramp(f, 16, 62, 0, d.value));
  return <AbsoluteFill style={{background: '#000'}}>
    <Base src={fv} />
    <div style={{position: 'absolute', left: W / 2 - cw / 2, top, width: cw, height: ch, borderRadius: 52, opacity: enter, transform: `translateY(${(1 - enter) * 50}px) scale(${0.95 + 0.05 * enter})`, ...smokedGlass, overflow: 'hidden', fontFamily: SANS, color: '#fff', padding: 30, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: -60, top: -80, width: 300, height: 200, background: 'radial-gradient(ellipse, rgba(255,255,255,0.18), transparent 70%)', transform: 'rotate(-20deg)'}} />
      <div style={{fontSize: 22, fontWeight: 700, opacity: 0.9, position: 'relative'}}>{d.title}</div>
      <div style={{fontSize: 74, fontWeight: 800, letterSpacing: -2.5, position: 'relative'}}>{d.prefix}{val.toLocaleString()}{d.suffix}</div>
      <svg width={gw} height={gh + 10} style={{position: 'absolute', left: 35, bottom: 24, overflow: 'visible'}}>
        <defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stopColor="#7dd3ff" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <linearGradient id="la" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(255,255,255,0.35)" /><stop offset="1" stopColor="rgba(255,255,255,0)" /></linearGradient></defs>
        <path d={`${path} L${gw},${gh} L0,${gh} Z`} fill="url(#la)" opacity={1 - draw} />
        <path d={path} pathLength={1} fill="none" stroke="url(#lg)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={draw} style={{filter: 'drop-shadow(0 0 10px rgba(160,220,255,0.9))'}} />
        {draw < 0.05 && <circle cx={P[P.length - 1][0]} cy={P[P.length - 1][1]} r={9} fill="#fff" style={{filter: 'drop-shadow(0 0 12px #fff)'}} />}
      </svg></div>
  </AbsoluteFill>;
};

