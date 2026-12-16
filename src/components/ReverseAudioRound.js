// components/ReverseAudioRound.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaMicrophone, FaStop, FaPlay, FaCheck, FaTimes, FaRedo,
  FaSignOutAlt, FaCrown, FaPlus, FaMinus, FaBolt, FaForward,
  FaUser, FaUsers, FaHeadphones, FaFire, FaVolumeMute, FaVolumeUp, FaTrophy, FaTimesCircle,
  FaFutbol, FaUtensils, FaTheaterMasks, FaFilm, FaMapMarkerAlt, FaCube, FaMusic, FaTv, FaTag, FaBell
} from 'react-icons/fa';

/* ═══════════════ الهوية: استوديو صوت بالليل ═══════════════
   المجموعة: #080F1B (كحلي عميق) + #329DD2 (أزرق) + #FF4C2B (برتقالي أحمر)
   الأزرق = الأكشن الأساسي والاستماع | البرتقالي = التسجيل والتنبيه | الأخضر = إجابة صح
   مفيش أي بمبي أو بنفسجي في الملف كله. */
const C = {
  bg: '#080F1B',
  panel: '#0F1A2B',
  panelHi: '#16263D',
  line: '#223652',
  primary: '#329DD2',
  ok: '#3DDC97',
  rec: '#FF4C2B',
  hover: '#F5B942', // لون الـ hover في القوائم (من مجموعة #0B0B0F, #14B8A6, #F5B942)
  text: '#EAF1F8',
  dim: '#93A7BE',
  muted: '#7088A6',
  onPrimary: '#04121F',
};
const uiFont = "'IBM Plex Sans Arabic', 'Cairo', 'Tajawal', system-ui, sans-serif";

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap');
@keyframes raFwd { to { transform: rotate(360deg); } }
@keyframes raRev { to { transform: rotate(-360deg); } }
.ra-reel { transform-origin: 50% 50%; }
.ra-spin-fwd { animation: raFwd 1.8s linear infinite; }
.ra-spin-rev { animation: raRev 1.8s linear infinite; }
.ra-root button:focus-visible, .ra-root input:focus-visible { outline: 2px solid ${C.primary}; outline-offset: 2px; }
.ra-root ::-webkit-scrollbar { display: none; }
@keyframes raPulse { 0% { transform: scale(1); opacity: .6; } 100% { transform: scale(1.3); opacity: 0; } }
.ra-pulse { animation: raPulse 1.8s ease-out infinite; }
/* قائمة الفئات الجانبية */
.ra-cat { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 68px; padding: 0 18px; text-align: right;
  color: ${C.dim}; background: transparent; border-right: 3px solid transparent; border-bottom: 1px solid ${C.line};
  cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
.ra-cat-ico { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  background: ${C.panelHi}; color: ${C.dim}; transition: background .15s, color .15s; }
.ra-cat:hover, .ra-cat:focus-visible { background: ${C.hover}1A; color: ${C.hover}; border-right-color: ${C.hover}; outline: none; }
.ra-cat:hover .ra-cat-ico, .ra-cat:focus-visible .ra-cat-ico { background: ${C.hover}; color: ${C.onPrimary}; }
.ra-cat[aria-selected="true"] { background: ${C.panelHi}; color: ${C.text}; border-right-color: ${C.primary}; }
.ra-cat[aria-selected="true"] .ra-cat-ico { background: ${C.primary}; color: ${C.onPrimary}; }
.ra-hov { transition: border-color .15s, color .15s; }
.ra-hov:hover, .ra-hov:focus-visible { border-color: ${C.hover} !important; color: ${C.hover} !important; }
@media (prefers-reduced-motion: reduce) { .ra-spin-fwd, .ra-spin-rev { animation-duration: 8s; } .ra-pulse { animation: none; opacity: .35; } }
`;

/* ═══════════════ SFX ═══════════════ */
let sfxCtx = null;
const playSfx = (type) => {
  try {
    if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (sfxCtx.state === 'suspended') sfxCtx.resume();
    const t = sfxCtx.currentTime;
    const osc = sfxCtx.createOscillator();
    const gain = sfxCtx.createGain();
    osc.connect(gain); gain.connect(sfxCtx.destination);
    if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, t); osc.frequency.setValueAtTime(659.25, t + 0.1); osc.frequency.setValueAtTime(783.99, t + 0.2);
      gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
      osc.start(); osc.stop(t + 0.5);
    } else if (type === 'fail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(100, t + 0.3);
      gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      osc.start(); osc.stop(t + 0.3);
    }
  } catch (e) {}
};

/* ═══════════════ Confetti ═══════════════ */
function Confetti() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const colors = [C.primary, C.ok, C.text, C.rec];
    const ps = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width, y: -Math.random() * canvas.height,
      w: Math.random() * 8 + 4, h: Math.random() * 5 + 2,
      vx: (Math.random() - 0.5) * 3, vy: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360, rs: (Math.random() - 0.5) * 10,
    }));
    let id;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ps.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.rs;
        if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100]" />;
}

/* ═══════════════ Reel — العنصر المميز: بكرة الشريط ═══════════════
   بتلف مع الاتجاه: عكس عقارب الساعة = صوت معكوس. */
const TAPE = '#1B2B44';
const TAPE_LINE = '#2D4468';

function Reel({ size = 120, color = C.primary, spin = false, reverse = false, hub = true }) {
  const cls = spin ? (reverse ? 'ra-spin-rev' : 'ra-spin-fwd') : '';
  const strand = 'M 84 50 C 90 72, 82 90, 60 99';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ overflow: 'visible' }}>
      {/* شريط خارج من البكرة (ثابت) */}
      <path d={strand} fill="none" stroke={TAPE} strokeWidth="3.4" strokeLinecap="round" />
      <path d={strand} fill="none" stroke={TAPE_LINE} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      {/* جسم البكرة (بيلف) */}
      <g className={`ra-reel ${cls}`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx="50" cy="50" r="42" fill={C.bg} />
        {/* لفّات الشريط */}
        <circle cx="50" cy="50" r="36" fill={TAPE} />
        {[33, 30, 27].map((r) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={TAPE_LINE} strokeWidth="0.7" opacity="0.8" />)}
        {/* الصحن الداخلي بالفتحات */}
        <circle cx="50" cy="50" r="25" fill={C.panelHi} stroke={color} strokeWidth="1.5" />
        {[0, 120, 240].map((a) => (
          <circle key={a} cx={50 + 17.5 * Math.cos(((a - 90) * Math.PI) / 180)} cy={50 + 17.5 * Math.sin(((a - 90) * Math.PI) / 180)} r="4.4" fill={C.bg} />
        ))}
        {/* الحافة الخارجية + لمعة بتوضح الدوران */}
        <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="3.5" />
        <path d="M 50 10 A 40 40 0 0 1 78 22" fill="none" stroke={C.text} strokeWidth="1.6" strokeLinecap="round" opacity="0.4" />
        <path d="M 50 90 A 40 40 0 0 1 22 78" fill="none" stroke={C.text} strokeWidth="1.6" strokeLinecap="round" opacity="0.4" />
        {hub && <circle cx="50" cy="50" r="5" fill={color} />}
      </g>
    </svg>
  );
}

/* زرار دايري بالبكرة: تشغيل / تسجيل */
function ReelButton({ onClick, active, icon, color = C.primary, reverse = false, size = 136, label, disabled }) {
  const main = active ? C.rec : color;
  const disc = size * 0.4;
  return (
    <motion.button onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={!!active}
      whileTap={{ scale: 0.96 }}
      style={{ position: 'relative', width: size, height: size, borderRadius: '50%', border: 'none', background: 'transparent', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1 }}>
      {!active && !disabled && (
        <span className="ra-pulse" style={{ position: 'absolute', inset: size * 0.08, borderRadius: '50%', border: `2px solid ${main}`, pointerEvents: 'none' }} />
      )}
      <div style={{ position: 'absolute', inset: 0 }}><Reel size={size} color={main} spin={active} reverse={reverse} hub={false} /></div>
      {/* قرص الأيقونة في النص: كبير وواضح وثابت (مش بيلف) */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', width: disc, height: disc, marginTop: -disc / 2, marginLeft: -disc / 2,
        borderRadius: '50%', background: main, color: C.onPrimary, fontSize: disc * 0.5,
        display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
        boxShadow: `0 0 0 4px ${C.bg}, 0 0 0 5px ${C.line}`,
      }}>
        {icon}
      </div>
    </motion.button>
  );
}

/* ═══════════════ Primitives ═══════════════ */
function Panel({ children, className = '', style = {} }) {
  return (
    <div className={`rounded-2xl ${className}`} style={{ background: C.panel, border: `1px solid ${C.line}`, ...style }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, disabled, kind = 'primary', className = '', style = {} }) {
  const kinds = {
    primary: { background: C.primary, color: C.onPrimary, border: C.primary },
    signal: { background: C.ok, color: C.onPrimary, border: C.ok },
    ghost: { background: 'transparent', color: C.text, border: C.line },
    danger: { background: 'transparent', color: C.rec, border: `${C.rec}66` },
  };
  const k = kinds[kind];
  return (
    <motion.button onClick={disabled ? undefined : onClick} disabled={disabled}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={`px-5 py-3 rounded-xl font-semibold text-sm ${className}`}
      style={{ background: k.background, color: k.color, border: `1px solid ${k.border}`, opacity: disabled ? 0.4 : 1, cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: uiFont, ...style }}>
      <span className="flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
}

const TextInput = (props) => (
  <input type="text" {...props} className="w-full px-4 py-3 rounded-xl text-sm"
    style={{ background: C.bg, border: `1px solid ${C.line}`, color: C.text, fontFamily: uiFont }} />
);

const Title = ({ children, sub }) => (
  <div className="text-center">
    <h2 style={{ fontSize: 24, fontWeight: 700, color: C.text, lineHeight: 1.3 }}>{children}</h2>
    {sub && <p style={{ color: C.dim, fontSize: 13, marginTop: 6 }}>{sub}</p>}
  </div>
);

/* مؤشر الخطوات (فعلاً تسلسل، فمنطقي يكون مرقّم) */
function Stepper({ steps, current }) {
  return (
    <div className="flex items-center gap-2 w-full justify-center" role="list">
      {steps.map((s, i) => {
        const done = i < current, now = i === current;
        return (
          <React.Fragment key={s}>
            <div role="listitem" aria-current={now ? 'step' : undefined} className="flex items-center gap-2">
              <span style={{
                width: 22, height: 22, borderRadius: '50%', fontSize: 11, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? C.ok : now ? C.primary : 'transparent',
                color: done || now ? C.onPrimary : C.muted, border: `1px solid ${done ? C.ok : now ? C.primary : C.line}`,
              }}>{done ? <FaCheck size={9} /> : i + 1}</span>
              <span style={{ fontSize: 12, fontWeight: now ? 700 : 500, color: now ? C.text : C.muted }}>{s}</span>
            </div>
            {i < steps.length - 1 && <span style={{ width: 16, height: 1, background: C.line }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ═══════════════ Score Strips ═══════════════ */
function SoloScoreStrip({ players, playerId, isAdmin, onScoreChange, streaks }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return (
    <div className="w-full flex flex-wrap gap-x-5 gap-y-3 justify-center items-center">
      {sorted.map((p) => {
        const isMe = p.id === playerId;
        const streak = streaks?.[p.id] || 0;
        return (
          <div key={p.id} className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                style={{ background: isMe ? `${C.primary}22` : C.panelHi, color: isMe ? C.primary : C.dim, border: `1px solid ${isMe ? C.primary : C.line}` }}>
                {p.name.charAt(0).toUpperCase()}
              </div>
              {p.isAdmin && <FaCrown className="absolute -top-2 -right-1" style={{ color: C.primary, fontSize: 11 }} />}
              {streak >= 1 && (
                <div className="absolute -bottom-2 -left-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5"
                  style={{ background: C.rec, color: C.text, border: `2px solid ${C.bg}` }}>
                  <FaFire size={8} /> {streak}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <span style={{ fontSize: 13, fontWeight: 600, color: isMe ? C.text : C.dim }}>{p.name}</span>
              <div className="flex items-center gap-1.5">
                {isAdmin && <button aria-label="نقص نقطة" onClick={() => onScoreChange(p.id, -1)} style={{ color: C.muted }}><FaMinus size={9} /></button>}
                <span style={{ fontSize: 13, fontWeight: 700, color: isMe ? C.primary : C.muted }}>{p.score}</span>
                {isAdmin && <button aria-label="زود نقطة" onClick={() => onScoreChange(p.id, 1)} style={{ color: C.muted }}><FaPlus size={9} /></button>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TeamScoreStrip({ teams, myTeamId }) {
  return (
    <div className="flex justify-center gap-3 w-full">
      {['A', 'B'].map((tid) => {
        const t = teams[tid]; const mine = tid === myTeamId;
        return (
          <div key={tid} className="flex items-center gap-3 px-4 py-2 rounded-xl"
            style={{ background: mine ? C.panel : 'transparent', border: `1px solid ${mine ? t.color : C.line}`, opacity: mine ? 1 : 0.7 }}>
            <span className="w-3 h-3 rounded-full" style={{ background: t.color }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{t.name}</span>
            <span style={{ fontSize: 20, fontWeight: 800, color: t.color }}>{t.score}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════ VU Meter ═══════════════ */
function VUMeter({ analyserRef, isLive, frozenDataUrl }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    ctx.scale(dpr, dpr);
    if (!isLive || !analyserRef.current) { ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); return; }
    const analyser = analyserRef.current;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = 24;
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      analyser.getByteFrequencyData(data);
      const step = Math.max(1, Math.floor(data.length / 2 / bars));
      const bw = w / bars;
      for (let i = 0; i < bars; i++) {
        let sum = 0; for (let j = 0; j < step; j++) sum += data[i * step + j];
        const v = sum / step / 255;
        const bh = Math.max(3, v * h);
        ctx.fillStyle = v > 0.8 ? C.rec : C.primary;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(i * bw + bw * 0.2, h - bh, bw * 0.6, bh, 2); else ctx.rect(i * bw + bw * 0.2, h - bh, bw * 0.6, bh);
        ctx.fill();
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isLive, analyserRef]);

  return (
    <div className="relative w-full h-14 rounded-xl overflow-hidden" style={{ background: C.bg, border: `1px solid ${C.line}` }}>
      {frozenDataUrl && !isLive && <img src={frozenDataUrl} alt="" className="absolute inset-0 w-full h-full object-contain opacity-40" />}
      <canvas ref={canvasRef} data-wave className="absolute inset-0 w-full h-full" />
    </div>
  );
}

/* ═══════════════ 🎵 محرك الموسيقى ═══════════════
   بنستخدم Web Audio بدل عنصر <audio>: الـ start والـ stop بيتحكموا في مصدر الصوت نفسه،
   فمفيش حاجة اسمها "الموسيقى فضلت شغالة". أي stop بيلغي كمان أي تشغيل لسه بيتحمّل. */
const MUSIC_TRACKS = ['music/track1.opus', 'music/track2.opus', 'music/track3.opus'];

const musicEngine = (() => {
  let token = 0; let handle = null; const cache = {};
  const getCtx = () => {
    if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
    return sfxCtx;
  };
  const load = async (url) => {
    if (cache[url]) return cache[url];
    const res = await fetch(url);
    const data = await res.arrayBuffer();
    const buf = await getCtx().decodeAudioData(data);
    cache[url] = buf;
    return buf;
  };
  const stop = () => {
    token += 1;
    if (handle) { try { handle.stop(); } catch (_) {} handle = null; }
  };
  const start = async (url) => {
    stop();
    const mine = token;
    try {
      const ctx = getCtx();
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      const buffer = await load(url);
      if (mine !== token) return; // اتلغى وإحنا بنحمّل
      const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
      const gain = ctx.createGain(); gain.gain.value = 0.3;
      src.connect(gain); gain.connect(ctx.destination); src.start();
      handle = { stop: () => { try { src.stop(); } catch (_) {} try { src.disconnect(); gain.disconnect(); } catch (_) {} } };
    } catch (e) {
      if (mine !== token) return;
      const a = new Audio(url); a.loop = true; a.volume = 0.3; // احتياطي لو الـ decode فشل
      a.play().catch(() => {});
      handle = { stop: () => { a.pause(); a.removeAttribute('src'); } };
    }
  };
  return { start, stop, preload: (url) => { load(url).catch(() => {}); }, isPlaying: () => !!handle };
})();
// لو الملف اتحمّل تاني (hot reload) نقفل أي موسيقى فاضلة من النسخة القديمة
if (typeof window !== 'undefined') { try { window.__raMusicStop?.(); } catch (_) {} window.__raMusicStop = musicEngine.stop; }

function BackgroundMusic({ shouldPlay, roundNumber }) {
  const [muted, setMuted] = useState(false);
  const lastRoundRef = useRef(-1); const lastTrackRef = useRef(-1); const trackRef = useRef(null);
  const play = shouldPlay && !muted;

  useEffect(() => {
    if (!play) { musicEngine.stop(); return undefined; }
    if (roundNumber !== lastRoundRef.current || !trackRef.current) {
      lastRoundRef.current = roundNumber;
      let idx = 0;
      if (MUSIC_TRACKS.length > 1) { do { idx = Math.floor(Math.random() * MUSIC_TRACKS.length); } while (idx === lastTrackRef.current); }
      lastTrackRef.current = idx; trackRef.current = MUSIC_TRACKS[idx];
    }
    musicEngine.start(trackRef.current);
    return () => musicEngine.stop();
  }, [play, roundNumber]);

  if (!shouldPlay) return null;
  return (
    <button onClick={() => setMuted((m) => !m)} aria-pressed={muted}
      className="fixed bottom-6 right-6 z-50 px-3 py-2 rounded-lg flex items-center gap-2"
      style={{ background: C.panel, border: `1px solid ${C.line}`, color: C.dim }}>
      {muted ? <FaVolumeMute size={12} /> : <FaVolumeUp size={12} />}
      <span style={{ fontSize: 12, fontWeight: 600 }}>{muted ? 'الموسيقى مكتومة' : 'الموسيقى شغالة'}</span>
    </button>
  );
}

/* إشعار صغير فوق الشاشة (بيستخدم لتنبيه المستمعين بالفئة) */
function Toast({ message }) {
  return (
    <div className="fixed top-16 inset-x-0 z-[70] flex justify-center pointer-events-none px-4">
      <AnimatePresence>
        {message && (
          <motion.div key={message} initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{ background: C.panelHi, border: `1px solid ${C.primary}`, color: C.text, boxShadow: '0 10px 30px rgba(0,0,0,.45)', maxWidth: 420 }}>
            <FaBell style={{ color: C.primary, flexShrink: 0 }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════ Listening (المستمعين) ═══════════════ */
function ListeningAnimation({ speakerName, speakingTeam, isRecording, category }) {
  return (
    <div className="w-full max-w-md flex flex-col items-center gap-6">
      <Reel size={150} color={isRecording ? C.primary : C.muted} spin={isRecording} />
      <div className="text-center">
        {speakingTeam && <p className="mb-1" style={{ color: speakingTeam.color, fontSize: 13, fontWeight: 700 }}>{speakingTeam.name}</p>}
        {category && (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
            style={{ background: `${C.primary}1F`, border: `1px solid ${C.primary}66`, color: C.primary, fontSize: 13, fontWeight: 700 }}>
            الفئة: {category}
          </span>
        )}
        <h2 style={{ fontSize: 24, fontWeight: 700, color: C.text }}>
          {isRecording ? `${speakerName} بيسجّل الكلمة` : `${speakerName} هيسجّل دلوقتي`}
        </h2>
        <p style={{ color: C.dim, fontSize: 13, marginTop: 6 }}>
          {isRecording ? 'الموسيقى شغالة عشان متسمعش الكلمة.' : 'استعدوا، الموسيقى هتشتغل أول ما يبدأ التسجيل.'}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════ قائمة الفئات الجانبية (بتتفتح وتتقفل بزرار) ═══════════════ */
const CATEGORY_ICONS = {
  'لاعب كورة': FaFutbol, 'أكلة': FaUtensils, 'ممثل': FaTheaterMasks, 'فيلم': FaFilm,
  'مكان': FaMapMarkerAlt, 'شيء': FaCube, 'مغني': FaMusic, 'مسلسل': FaTv,
};

function CategoryTab({ onClick, highlight }) {
  return (
    <button onClick={onClick} aria-label="افتح قائمة الفئات" className="ra-hov fixed top-1/2 right-0 z-50 -translate-y-1/2 flex flex-col items-center gap-1.5 px-3 py-3"
      style={{ background: C.panel, color: C.dim, border: `1px solid ${C.line}`, borderRight: 'none', borderRadius: '14px 0 0 14px', boxShadow: '-6px 6px 20px rgba(0,0,0,.35)' }}>
      <FaTag size={16} />
      <span style={{ fontSize: 12, fontWeight: 700 }}>الفئات</span>
      {highlight && (
        <>
          <span className="absolute -top-1 -left-1 w-3 h-3 rounded-full" style={{ background: C.hover }} />
          <span className="ra-pulse absolute -top-1 -left-1 w-3 h-3 rounded-full" style={{ border: `2px solid ${C.hover}` }} />
        </>
      )}
    </button>
  );
}

function CategoryDrawer({ open, onClose, options, current, onConfirm }) {
  const [picked, setPicked] = useState(current || null);
  useEffect(() => { if (open) setPicked(current || null); }, [open, current]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  const unchanged = !!picked && picked === current;

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="cat-overlay" className="fixed inset-0 z-[55]" style={{ background: 'rgba(4,10,20,.62)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      )}
      {open && (
        <motion.aside key="cat-drawer" role="dialog" aria-modal="true" aria-label="قائمة الفئات"
          className="fixed top-0 bottom-0 right-0 z-[56] flex flex-col"
          style={{ width: 'min(88vw, 340px)', background: C.panel, borderLeft: `1px solid ${C.line}`, boxShadow: '-20px 0 50px rgba(0,0,0,.45)' }}
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${C.line}` }}>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: C.text }}>فئات الكلمة</h3>
              <p style={{ fontSize: 12, color: C.dim, marginTop: 2 }}>اختار فئة وأكّدها</p>
            </div>
            <button onClick={onClose} aria-label="قفل القائمة" className="ra-hov flex items-center justify-center rounded-lg"
              style={{ width: 36, height: 36, color: C.dim, border: `1px solid ${C.line}` }}>
              <FaTimes size={13} />
            </button>
          </div>

          <div role="listbox" aria-label="الفئات" className="flex-1 overflow-y-auto">
            {options.map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || FaTag; const on = picked === cat;
              return (
                <button key={cat} role="option" aria-selected={on} className="ra-cat" onClick={() => setPicked(cat)}>
                  <span className="ra-cat-ico"><Icon size={16} /></span>
                  <span style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>{cat}</span>
                  {on && <FaCheck size={12} style={{ color: C.primary }} />}
                </button>
              );
            })}
            {options.length === 0 && <p style={{ padding: 20, fontSize: 13, color: C.muted }}>مفيش فئات متاحة دلوقتي.</p>}
          </div>

          <div className="p-4 flex flex-col gap-3" style={{ borderTop: `1px solid ${C.line}` }}>
            <p style={{ fontSize: 12, color: C.dim, lineHeight: 1.7 }}>اللاعبين هيتنبهوا بالفئة أول ما تأكّدها.</p>
            <Btn kind="primary" className="w-full" disabled={!picked || unchanged} onClick={() => onConfirm(picked)}>
              <FaCheck size={12} /> {unchanged ? 'دي الفئة الحالية' : 'تأكيد الفئة'}
            </Btn>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════ Speaker Card ═══════════════ */
function SpeakerCard({ state, playerId, socket, roomCode }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [originalWordInput, setOriginalWordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [frozenDataUrl, setFrozenDataUrl] = useState(null);
  const [catOpen, setCatOpen] = useState(false);

  const mediaRecorderRef = useRef(null); const audioChunksRef = useRef([]); const streamRef = useRef(null);
  const audioContextRef = useRef(null); const analyserRef = useRef(null);

  // لو الشاشة اتقفلت والمتحدث لسه بيسجّل، نبلّغ إن التسجيل وقف عشان الموسيقى متفضلش شغالة عند الباقي
  const liveRef = useRef(false);
  useEffect(() => { liveRef.current = isRecording; }, [isRecording]);
  useEffect(() => () => {
    if (liveRef.current && socket?.connected) socket.emit('reverse_audio_speaker_recording_state', { roomCode, isRecording: false });
    try { if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop(); } catch (_) {}
    streamRef.current?.getTracks().forEach((t) => t.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = async () => {
    try {
      setErrorMsg('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      streamRef.current = stream;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
      source.connect(analyser); audioContextRef.current = ctx; analyserRef.current = analyser;

      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data); };
      mr.onstop = () => {
        setRecordedBlob(new Blob(audioChunksRef.current, { type: 'audio/webm' }));
        streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null;
        try { audioContextRef.current?.close(); } catch (_) {} audioContextRef.current = null;
        setTimeout(() => {
          const canvas = document.querySelector('canvas[data-wave]');
          if (canvas) { try { setFrozenDataUrl(canvas.toDataURL()); } catch (_) {} }
        }, 100);
      };
      mr.start(); mediaRecorderRef.current = mr; setIsRecording(true);
      if (socket?.connected) socket.emit('reverse_audio_speaker_recording_state', { roomCode, isRecording: true });
    } catch (err) { setErrorMsg('مش قادر أوصل للميكروفون. اسمح للمتصفح بالوصول وجرب تاني.'); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try { mediaRecorderRef.current.stop(); } catch (_) {}
      setIsRecording(false);
      if (socket?.connected) socket.emit('reverse_audio_speaker_recording_state', { roomCode, isRecording: false });
    }
  };

  const handleSubmit = async () => {
    if (!recordedBlob) { setErrorMsg('سجّل صوتك الأول.'); return; }
    if (!originalWordInput.trim()) { setErrorMsg('اكتب الكلمة اللي قلتها.'); return; }
    setIsProcessing(true); setErrorMsg('');
    try {
      const reversedBlob = await reverseAudio(recordedBlob);
      const base64 = await blobToBase64(reversedBlob);
      socket.emit('reverse_audio_submit_recording', { roomCode, playerId, originalWord: originalWordInput.trim(), reversedAudio: base64 });
    } catch (err) { setErrorMsg('حصل خطأ في معالجة الصوت. سجّل تاني.'); } finally { setIsProcessing(false); }
  };

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-5">
      <Title>دورك، قول الكلمة</Title>
      <button onClick={() => setCatOpen(true)} className="ra-hov inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
        style={{ background: C.panel, border: `1px solid ${C.line}`, color: state.chosenCategory ? C.primary : C.dim, fontSize: 12, fontWeight: 600 }}>
        <FaTag size={11} /> {state.chosenCategory ? `الفئة: ${state.chosenCategory}` : 'اختار فئة (اختياري)'}
      </button>
      {!catOpen && <CategoryTab onClick={() => setCatOpen(true)} highlight={!state.chosenCategory} />}
      <CategoryDrawer open={catOpen} onClose={() => setCatOpen(false)} options={state.categoryOptions || []} current={state.chosenCategory}
        onConfirm={(category) => { socket.emit('reverse_audio_select_category', { roomCode, category }); setCatOpen(false); }} />

      <ReelButton size={156} active={isRecording} color={C.primary}
        icon={isRecording ? <FaStop /> : <FaMicrophone />}
        label={isRecording ? 'إيقاف التسجيل' : 'بدء التسجيل'}
        onClick={isRecording ? stopRecording : startRecording} />

      <p style={{ color: isRecording ? C.rec : C.dim, fontSize: 13, fontWeight: 600 }}>
        {isRecording ? 'بيسجّل... اضغط عشان توقف' : recordedBlob ? 'تم التسجيل' : 'اضغط وقول الكلمة'}
      </p>

      {(isRecording || frozenDataUrl) && <VUMeter analyserRef={analyserRef} isLive={isRecording} frozenDataUrl={isRecording ? null : frozenDataUrl} />}

      {recordedBlob && !isRecording && (
        <div className="w-full space-y-3">
          <div className="flex gap-3">
            <Btn kind="ghost" className="flex-1 !py-2.5" onClick={() => new Audio(URL.createObjectURL(recordedBlob)).play()}><FaPlay size={10} /> اسمع</Btn>
            <Btn kind="ghost" className="flex-1 !py-2.5" onClick={() => { setRecordedBlob(null); setFrozenDataUrl(null); }}><FaRedo size={10} /> سجّل تاني</Btn>
          </div>
          <TextInput value={originalWordInput} onChange={(e) => setOriginalWordInput(e.target.value)} placeholder="اكتب الكلمة اللي قلتها" aria-label="الكلمة الأصلية" />
          <Btn kind="primary" onClick={handleSubmit} disabled={isProcessing} className="w-full">
            <FaCheck size={12} /> {isProcessing ? 'بنعكس الصوت...' : 'ابعت الكلمة'}
          </Btn>
        </div>
      )}
      {errorMsg && <div role="alert" style={{ color: C.rec, fontSize: 13, fontWeight: 600, textAlign: 'center' }}>{errorMsg}</div>}
    </div>
  );
}

/* ═══════════════ Guesser Card (4 مراحل) ═══════════════ */
const STAGES = ['listening', 'imitating', 'reviewing', 'guessing'];
const STAGE_LABELS = ['اسمع', 'قلّد', 'قارن', 'خمّن'];

function GuesserCard({ state, playerId, socket, roomCode }) {
  const [stage, setStage] = useState('listening');
  const [imitationBlob, setImitationBlob] = useState(null);
  const [doubleReversedUrl, setDoubleReversedUrl] = useState(null);
  const [guessInput, setGuessInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPlayingOriginal, setIsPlayingOriginal] = useState(false);
  const [isPlayingMine, setIsPlayingMine] = useState(false);

  const mediaRecorderRef = useRef(null); const audioChunksRef = useRef([]); const streamRef = useRef(null);
  const originalAudioRef = useRef(null); const mineAudioRef = useRef(null);
  const playbackAnalyserRef = useRef(null);

  const hasSubmitted = state?.submittedBy?.includes(playerId);

  useEffect(() => {
    [originalAudioRef, mineAudioRef].forEach((r) => { if (r.current) { r.current.pause(); r.current.currentTime = 0; } });
    setIsPlayingOriginal(false); setIsPlayingMine(false);
  }, [stage]);

  const toggleOriginal = () => {
    if (!state?.reversedAudio) return;
    if (originalAudioRef.current && !originalAudioRef.current.paused) {
      originalAudioRef.current.pause(); originalAudioRef.current.currentTime = 0; setIsPlayingOriginal(false); return;
    }
    if (!originalAudioRef.current) {
      const a = new Audio(state.reversedAudio);
      a.onended = () => setIsPlayingOriginal(false);
      originalAudioRef.current = a;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const source = ctx.createMediaElementSource(a);
        const analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
        source.connect(analyser); analyser.connect(ctx.destination);
        playbackAnalyserRef.current = analyser;
      } catch (e) {}
    }
    originalAudioRef.current.currentTime = 0; setIsPlayingOriginal(true);
    originalAudioRef.current.play().catch(() => setIsPlayingOriginal(false));
  };

  const toggleMine = () => {
    if (!doubleReversedUrl) return;
    if (mineAudioRef.current && !mineAudioRef.current.paused) { mineAudioRef.current.pause(); mineAudioRef.current.currentTime = 0; setIsPlayingMine(false); return; }
    if (!mineAudioRef.current) { const a = new Audio(doubleReversedUrl); a.onended = () => setIsPlayingMine(false); mineAudioRef.current = a; }
    mineAudioRef.current.currentTime = 0; setIsPlayingMine(true); mineAudioRef.current.play().catch(() => setIsPlayingMine(false));
  };

  const startRecording = async () => {
    try {
      setErrorMsg('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data); };
      mr.onstop = () => {
        setImitationBlob(new Blob(audioChunksRef.current, { type: 'audio/webm' }));
        streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null;
      };
      mr.start(); mediaRecorderRef.current = mr; setIsRecording(true);
    } catch (err) { setErrorMsg('مش قادر أوصل للميكروفون. اسمح للمتصفح بالوصول وجرب تاني.'); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) { try { mediaRecorderRef.current.stop(); } catch (_) {} setIsRecording(false); }
  };

  const processImitation = async () => {
    if (!imitationBlob) return;
    setIsProcessing(true); setErrorMsg('');
    try {
      const reversedBlob = await reverseAudio(imitationBlob);
      setDoubleReversedUrl(URL.createObjectURL(reversedBlob)); setStage('reviewing');
    } catch (err) { setErrorMsg('حصل خطأ في معالجة الصوت. سجّل تاني.'); } finally { setIsProcessing(false); }
  };

  const handleSubmitGuess = () => {
    if (!guessInput.trim()) { setErrorMsg('اكتب تخمينك الأول.'); return; }
    socket.emit('reverse_audio_submit_guess', { roomCode, playerId, guess: guessInput.trim() });
    setGuessInput('');
  };

  if (hasSubmitted) {
    return (
      <div className="text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: `${C.ok}22`, border: `1px solid ${C.ok}` }}>
          <FaCheck style={{ color: C.ok, fontSize: 26 }} />
        </div>
        <Title sub="مستنيين باقي اللاعبين يخلصوا.">وصل تخمينك</Title>
      </div>
    );
  }

  const stepper = <Stepper steps={STAGE_LABELS} current={STAGES.indexOf(stage)} />;
  const err = errorMsg && <div role="alert" style={{ color: C.rec, fontSize: 13, fontWeight: 600 }}>{errorMsg}</div>;

  if (stage === 'listening') {
    return (
      <div className="w-full max-w-md flex flex-col items-center gap-5">
        {stepper}
        <Title sub="الكلمة متسجلة بالمقلوب. ركّز في النطق.">اسمع الصوت المعكوس</Title>
        <ReelButton size={140} reverse active={isPlayingOriginal} icon={isPlayingOriginal ? <FaStop /> : <FaPlay style={{ marginRight: -3 }} />}
          label={isPlayingOriginal ? 'إيقاف' : 'تشغيل'} onClick={toggleOriginal} />
        <VUMeter analyserRef={playbackAnalyserRef} isLive={isPlayingOriginal} />
        <Btn kind="primary" onClick={() => setStage('imitating')} className="w-full"><FaMicrophone size={12} /> جاهز أقلّد</Btn>
      </div>
    );
  }

  if (stage === 'imitating') {
    return (
      <div className="w-full max-w-md flex flex-col items-center gap-5">
        {stepper}
        <Title sub="قلّد اللي سمعته بنفس الأصوات بالظبط.">سجّل محاولتك</Title>
        <ReelButton size={140} active={isRecording} icon={isRecording ? <FaStop /> : <FaMicrophone />}
          label={isRecording ? 'إيقاف التسجيل' : 'بدء التسجيل'} onClick={isRecording ? stopRecording : startRecording} />
        {imitationBlob && !isRecording && (
          <div className="w-full space-y-3">
            <div className="flex gap-3">
              <Btn kind="ghost" className="flex-1 !py-2.5" onClick={() => new Audio(URL.createObjectURL(imitationBlob)).play()}><FaPlay size={10} /> اسمع محاولتك</Btn>
              <Btn kind="ghost" className="flex-1 !py-2.5" onClick={() => { setImitationBlob(null); setStage('listening'); }}><FaRedo size={10} /> سمّع الأصلي تاني</Btn>
            </div>
            <Btn kind="primary" onClick={processImitation} disabled={isProcessing} className="w-full">
              <FaBolt size={12} /> {isProcessing ? 'بنعكس صوتك...' : 'اعكس محاولتي'}
            </Btn>
          </div>
        )}
        {err}
      </div>
    );
  }

  if (stage === 'reviewing') {
    return (
      <div className="w-full max-w-md flex flex-col items-center gap-5">
        {stepper}
        <Title sub="لو قلّدت صح، محاولتك بعد العكس هتطلع الكلمة الأصلية.">اسمع نفسك بعد العكس</Title>
        <Panel className="w-full p-4 space-y-4">
          <div>
            <p style={{ fontSize: 12, color: C.dim, marginBottom: 8, fontWeight: 600 }}>الصوت الأصلي (معكوس)</p>
            <Btn kind={isPlayingOriginal ? 'danger' : 'ghost'} onClick={toggleOriginal} className="w-full !py-2.5">
              {isPlayingOriginal ? <><FaStop size={10} /> إيقاف</> : <><FaPlay size={10} /> تشغيل</>}
            </Btn>
            <div className="mt-2"><VUMeter analyserRef={playbackAnalyserRef} isLive={isPlayingOriginal} /></div>
          </div>
          <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 16 }}>
            <p style={{ fontSize: 12, color: C.ok, marginBottom: 8, fontWeight: 600 }}>محاولتك بعد العكس</p>
            <Btn kind={isPlayingMine ? 'danger' : 'signal'} onClick={toggleMine} className="w-full !py-2.5">
              {isPlayingMine ? <><FaStop size={10} /> إيقاف</> : <><FaPlay size={10} /> تشغيل</>}
            </Btn>
          </div>
        </Panel>
        <Btn kind="primary" onClick={() => setStage('guessing')} className="w-full"><FaBolt size={12} /> جاهز أخمّن</Btn>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-5">
      {stepper}
      <Title>اكتب تخمينك</Title>
      <Panel className="w-full p-3 space-y-3">
        <div className="flex gap-2">
          <Btn kind={isPlayingOriginal ? 'danger' : 'ghost'} onClick={toggleOriginal} className="flex-1 !py-2 !text-xs"><FaPlay size={9} /> الأصلي</Btn>
          <Btn kind={isPlayingMine ? 'danger' : 'ghost'} onClick={toggleMine} className="flex-1 !py-2 !text-xs"><FaPlay size={9} /> محاولتك</Btn>
        </div>
        <VUMeter analyserRef={playbackAnalyserRef} isLive={isPlayingOriginal} />
      </Panel>
      <div className="w-full space-y-3">
        <TextInput value={guessInput} onChange={(e) => setGuessInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSubmitGuess()}
          placeholder="اكتب الكلمة اللي فاكرها" aria-label="تخمينك" />
        <Btn kind="primary" onClick={handleSubmitGuess} disabled={!guessInput.trim()} className="w-full"><FaBolt size={12} /> ابعت التخمين</Btn>
        {err}
      </div>
    </div>
  );
}

/* ═══════════════ Result Card ═══════════════ */
function ResultCard({ state, isAdmin, socket, roomCode }) {
  const words = state.results.originalWord.split(' ');
  useEffect(() => { playSfx(state.results.correctCount > 0 ? 'success' : 'fail'); }, [state.results.correctCount]);

  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-6 relative z-50">
      {state.results.correctCount > 0 && <Confetti />}
      <div className="text-center">
        <p style={{ fontSize: 13, color: C.dim, fontWeight: 600 }}>الكلمة كانت</p>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-2">
          {words.map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              style={{ fontSize: 'clamp(32px, 6vw, 48px)', fontWeight: 700, color: C.primary }}>{w}</motion.span>
          ))}
        </div>
      </div>

      <Panel className="w-full p-3 space-y-2">
        <p style={{ fontSize: 12, color: C.dim, fontWeight: 600, padding: '2px 6px' }}>تخمينات اللاعبين</p>
        {state.results.guesses.map((r) => (
          <div key={r.playerId} className="flex items-center justify-between p-3 rounded-lg"
            style={{ background: C.bg, borderRight: `3px solid ${!r.submitted ? C.line : r.correct ? C.ok : C.rec}` }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: r.correct ? C.text : C.dim }}>{r.playerName}</span>
            <div className="flex items-center gap-2">
              <span style={{ fontSize: 13, color: r.correct ? C.ok : C.muted }}>{r.submitted ? r.guess : 'ماجاوبش'}</span>
              {r.submitted && (r.correct ? <FaCheck style={{ color: C.ok, fontSize: 12 }} /> : <FaTimes style={{ color: C.rec, fontSize: 12 }} />)}
            </div>
          </div>
        ))}
      </Panel>

      {isAdmin && (
        <Btn kind="primary" className="w-full max-w-xs" onClick={() => socket.emit('reverse_audio_next_round', { roomCode })}><FaForward size={12} /> الجولة الجاية</Btn>
      )}
    </div>
  );
}

/* ═══════════════ Game Over ═══════════════ */
function GameOverScreen({ state }) {
  const stats = state.gameOverStats;
  useEffect(() => { playSfx('success'); }, []);
  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-6 relative z-50">
      <Confetti />
      <div className="text-center flex flex-col items-center">
        <FaTrophy style={{ fontSize: 44, color: C.primary, marginBottom: 14 }} />
        <h1 style={{ fontSize: 30, fontWeight: 700, color: C.text }}>خلصت اللعبة</h1>
        <p style={{ fontSize: 13, color: C.dim, marginTop: 8 }}>الفائز</p>
        <h2 style={{ fontSize: 30, fontWeight: 800, color: stats.mvpColor || C.primary }}>{stats.mvpName}</h2>
      </div>
      {stats.allPlayers && (
        <div className="w-full space-y-2">
          {stats.allPlayers.map((p, i) => (
            <div key={p.id} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: i === 0 ? `${C.primary}18` : C.panel, border: `1px solid ${i === 0 ? C.primary : C.line}` }}>
              <div className="flex items-center gap-3">
                <span style={{ fontSize: 14, fontWeight: 700, color: i === 0 ? C.primary : C.muted, minWidth: 24 }}>{i + 1}</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: C.text }}>{p.name}</span>
              </div>
              <span style={{ fontSize: 17, fontWeight: 800, color: i === 0 ? C.primary : C.dim }}>{p.score}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════ Mode Select ═══════════════ */
function ModeSelect({ playerCount, socket, roomCode }) {
  const Card = ({ icon, title, desc, need, mode }) => {
    const locked = playerCount < need;
    return (
      <button onClick={() => !locked && socket.emit('reverse_audio_start', { roomCode, mode })} disabled={locked}
        className="p-6 text-right rounded-2xl"
        style={{ background: C.panel, border: `1px solid ${C.line}`, opacity: locked ? 0.5 : 1, cursor: locked ? 'not-allowed' : 'pointer' }}
        onMouseEnter={(e) => !locked && (e.currentTarget.style.borderColor = C.primary)}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.line)}>
        <div style={{ color: C.primary, fontSize: 24, marginBottom: 14 }}>{icon}</div>
        <h3 style={{ color: C.text, fontSize: 18, fontWeight: 700 }}>{title}</h3>
        <p style={{ color: C.dim, fontSize: 13, marginTop: 4 }}>{desc}</p>
        {locked && <p style={{ color: C.rec, fontSize: 12, marginTop: 10, fontWeight: 600 }}>محتاج {need} لاعبين على الأقل</p>}
      </button>
    );
  };
  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-6">
      <Title sub="اختار الطريقة قبل ما تبدأ.">اختار طريقة اللعب</Title>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <Card icon={<FaUser />} title="فردي" desc="كل واحد بيلعب لنفسه." need={2} mode="solo" />
        <Card icon={<FaUsers />} title="فرق" desc="فريق بيسجّل وفريق بيخمّن." need={4} mode="team" />
      </div>
    </div>
  );
}

function WaitingForAdmin() {
  return (
    <div className="text-center flex flex-col items-center gap-3">
      <FaHeadphones style={{ color: C.muted, fontSize: 30 }} />
      <Title sub="الأدمن بيختار طريقة اللعب.">مستنيين الأدمن</Title>
    </div>
  );
}

/* ═══════════════ Team Setup ═══════════════ */
function TeamSetup({ state, playerId, isAdmin, socket, roomCode }) {
  const myTeamId = useMemo(() => {
    if (!state?.teams) return null;
    if (state.teams.A.players.find((p) => p.id === playerId)) return 'A';
    if (state.teams.B.players.find((p) => p.id === playerId)) return 'B';
    return null;
  }, [state?.teams, playerId]);
  const updateTeam = (tid, patch) => socket.emit('reverse_audio_update_team', { roomCode, teamId: tid, playerId, ...patch });
  const bothNamed = state.teams.A.name?.trim() && state.teams.B.name?.trim();

  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-6">
      <Title sub="سمّي الفريقين واختار لون لكل فريق.">جهّز الفرق</Title>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {['A', 'B'].map((tid) => {
          const team = state.teams[tid]; const mine = myTeamId === tid;
          return (
            <Panel key={tid} className="p-4" style={{ borderColor: mine ? team.color : C.line }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-3 h-3 rounded-full" style={{ background: team.color }} />
                <span style={{ fontSize: 13, color: team.color, fontWeight: 700 }}>{mine ? 'فريقك' : `فريق ${tid}`}</span>
              </div>
              <TextInput value={team.name} onChange={(e) => updateTeam(tid, { name: e.target.value })} maxLength={20} aria-label={`اسم فريق ${tid}`} />
              <div className="flex flex-wrap gap-2 mt-3">
                {state.palette.map((c) => (
                  <button key={c.id} aria-label={`لون ${c.id}`} onClick={() => updateTeam(tid, { color: c.color })} className="w-7 h-7 rounded-full"
                    style={{ background: c.color, border: team.color === c.color ? `2px solid ${C.text}` : `2px solid transparent` }} />
                ))}
              </div>
            </Panel>
          );
        })}
      </div>
      {isAdmin && <Btn kind="primary" onClick={() => socket.emit('reverse_audio_confirm_teams', { roomCode, playerId })} disabled={!bothNamed} className="w-full max-w-sm">ابدأ اللعبة</Btn>}
    </div>
  );
}

/* ═══════════════ Main Component ═══════════════ */
export default function ReverseAudioRound({ socket, roomCode, players, playerId, isAdmin, onLeaveRoom, onScoreChange }) {
  const [state, setState] = useState(null);
  const [showIntro, setShowIntro] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const lastCatRef = useRef('');
  const debugMusic = typeof window !== 'undefined' && /[?&]debugMusic/.test(window.location.search);

  const unlockAudio = () => {
    if (!sfxCtx) { try { sfxCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} }
    if (sfxCtx && sfxCtx.state === 'suspended') sfxCtx.resume();
    MUSIC_TRACKS.forEach((t) => musicEngine.preload(t)); // نحمّل الأغاني من بدري عشان تشتغل فوراً
    setAudioUnlocked(true); setShowIntro(false);
  };

  useEffect(() => {
    // الموسيقى بتتوقف فوراً أول ما توصل أي حالة المتحدث فيها مش بيسجّل
    const onState = (st) => {
      setState(st);
      if (!st || st.phase !== 'recording' || !st.speakerIsRecording) musicEngine.stop();
    };
    const onEnded = () => { musicEngine.stop(); setState(null); };
    socket.on('reverse_audio_state', onState);
    socket.on('reverse_audio_ended', onEnded);
    return () => { socket.off('reverse_audio_state', onState); socket.off('reverse_audio_ended', onEnded); };
  }, [socket]);

  useEffect(() => { if (isAdmin && !state) socket.emit('reverse_audio_init', { roomCode }); }, [isAdmin, state, socket, roomCode]);

  const myTeamId = useMemo(() => {
    if (!state?.teams) return null;
    if (state.teams.A.players.find((p) => p.id === playerId)) return 'A';
    if (state.teams.B.players.find((p) => p.id === playerId)) return 'B';
    return null;
  }, [state?.teams, playerId]);
  const isSpeaker = state?.speakerId === playerId;
  const amIGuesser = useMemo(() => {
    if (!state) return false;
    if (state.mode === 'solo') return !isSpeaker;
    if (state.mode === 'team') return myTeamId === state.guessingTeamId;
    return false;
  }, [state, isSpeaker, myTeamId]);
  const adminCanReveal = useMemo(() => {
    if (!state || state.phase !== 'guessing') return false;
    if (state.mode === 'solo') return isSpeaker;
    if (state.mode === 'team') return !!(state.speakingTeamId && myTeamId === state.speakingTeamId);
    return false;
  }, [state, isSpeaker, myTeamId]);
  // الموسيقى بتشتغل عند المستمعين بس، من لحظة ما المتحدث يبدأ التسجيل لحد ما يوقفه
  const shouldPlayMusic = audioUnlocked && !!state && state.phase === 'recording' && !isSpeaker && !!state.speakerIsRecording;

  // تنبيه المستمعين لما المتحدث يأكّد الفئة
  useEffect(() => {
    if (!state || state.phase !== 'recording' || !state.chosenCategory) return;
    const key = `${state.roundNumber}:${state.chosenCategory}`;
    if (lastCatRef.current === key) return;
    lastCatRef.current = key;
    if (isSpeaker) return;
    setToast(`${state.speakerName} اختار الفئة: ${state.chosenCategory}`);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }, [state?.phase, state?.chosenCategory, state?.roundNumber, state?.speakerName, isSpeaker]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(toastTimerRef.current); musicEngine.stop(); }, []);
  const inActiveGame = isAdmin && state && !['result', 'mode_select', 'team_setup', 'game_over'].includes(state.phase);

  return (
    <div dir="rtl" className="ra-root fixed inset-0 z-40 flex flex-col overflow-hidden" style={{ fontFamily: uiFont, background: C.bg, color: C.text }}>
      <style>{GLOBAL_CSS}</style>
      <BackgroundMusic shouldPlay={shouldPlayMusic} roundNumber={state?.roundNumber || 0} />
      <Toast message={toast} />
      {debugMusic && (
        <div className="fixed bottom-2 left-2 z-[80] px-2 py-1 rounded" style={{ background: C.panel, border: `1px solid ${C.line}`, color: C.dim, fontSize: 10, direction: 'ltr' }}>
          speakerIsRecording:{String(!!state?.speakerIsRecording)} | isSpeaker:{String(isSpeaker)} | shouldPlay:{String(shouldPlayMusic)} | engine:{musicEngine.isPlaying() ? 'ON' : 'off'}
        </div>
      )}

      <AnimatePresence>
        {showIntro && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: `${C.bg}F2` }}>
            <div className="max-w-sm w-full text-center flex flex-col items-center">
              <Reel size={96} spin reverse />
              <h2 style={{ fontSize: 30, fontWeight: 700, margin: '20px 0 20px' }}>الصوت المعكوس</h2>
              <Panel className="p-5 mb-6 w-full text-right space-y-3">
                {['لاعب بيسجّل كلمة، والتطبيق بيعكسها.',
                  'الباقي بيسمعوا الصوت المعكوس وبيقلّدوه.',
                  'التطبيق بيعكس تقليدهم، فيطلع قريب من الكلمة الأصلية. خمّنها.'].map((t, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <span style={{ width: 22, height: 22, flexShrink: 0, borderRadius: '50%', background: C.primary, color: C.onPrimary, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                    <p style={{ fontSize: 14, color: C.text, lineHeight: 1.6 }}>{t}</p>
                  </div>
                ))}
              </Panel>
              <Btn kind="primary" onClick={unlockAudio} className="w-full">ابدأ اللعب</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-5 py-3" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="flex items-center gap-2">
          <Reel size={26} color={C.primary} />
          <span style={{ fontSize: 15, fontWeight: 700 }}>الصوت المعكوس</span>
        </div>
        <div className="px-3 py-1 rounded-full" style={{ background: C.panel, border: `1px solid ${C.line}`, color: C.dim, fontSize: 12, fontWeight: 600 }}>
          غرفة {roomCode}
        </div>
        <div className="flex items-center gap-4">
          {inActiveGame && (
            <button onClick={() => socket.emit('reverse_audio_end', { roomCode })} className="flex items-center gap-1" style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
              <FaTimesCircle size={12} /> إنهاء اللعبة
            </button>
          )}
          <button onClick={onLeaveRoom} className="flex items-center gap-1" style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
            <FaSignOutAlt size={12} /> خروج
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-4 overflow-y-auto w-full">
        {!state && <div style={{ color: C.dim, fontWeight: 600 }}>جاري التحضير...</div>}
        {state?.phase === 'mode_select' && (isAdmin ? <ModeSelect playerCount={state.playerCount || players.length} socket={socket} roomCode={roomCode} /> : <WaitingForAdmin />)}
        {state?.phase === 'team_setup' && <TeamSetup state={state} playerId={playerId} isAdmin={isAdmin} socket={socket} roomCode={roomCode} />}
        {state?.phase === 'recording' && (
          isSpeaker
            ? <SpeakerCard state={state} playerId={playerId} socket={socket} roomCode={roomCode} />
            : <ListeningAnimation speakerName={state.speakerName} speakingTeam={state.mode === 'team' && state.speakingTeamId ? state.teams[state.speakingTeamId] : null} isRecording={!!state.speakerIsRecording} category={state.chosenCategory} />
        )}
        {state?.phase === 'guessing' && (
          isSpeaker ? (
            <div className="text-center flex flex-col items-center gap-3">
              <FaCheck style={{ color: C.ok, fontSize: 30 }} />
              <Title sub="الباقي بيسمعوا ويخمّنوا دلوقتي.">تمام، استنى التخمينات</Title>
            </div>
          ) : amIGuesser ? (
            <GuesserCard state={state} playerId={playerId} socket={socket} roomCode={roomCode} />
          ) : (
            <Title sub="استنى لحد ما الفريق التاني يخلص.">فريقك مش بيخمّن في الجولة دي</Title>
          )
        )}
        {state?.phase === 'result' && state.results && <ResultCard state={state} isAdmin={isAdmin} socket={socket} roomCode={roomCode} />}
        {state?.phase === 'game_over' && state.gameOverStats && <GameOverScreen state={state} />}
      </main>

      {/* Bottom: scores + history */}
      {state?.phase !== 'game_over' && (
        <footer className="relative z-10 px-5 pb-5 pt-3 w-full max-w-3xl mx-auto flex flex-col items-center gap-3" style={{ borderTop: `1px solid ${C.line}` }}>
          {state?.mode === 'team' && state.teams ? (
            <TeamScoreStrip teams={state.teams} myTeamId={myTeamId} />
          ) : state?.mode === 'solo' ? (
            <SoloScoreStrip players={players} playerId={playerId} isAdmin={isAdmin} onScoreChange={onScoreChange} streaks={state?.streaks} />
          ) : null}

          {state?.guessHistory?.length > 0 && (
            <div className="w-full flex justify-center gap-2 overflow-x-auto">
              {state.guessHistory.map((h, i) => (
                <span key={i} className="px-2.5 py-1 rounded-md whitespace-nowrap" style={{ background: C.panel, border: `1px solid ${C.line}`, color: C.dim, fontSize: 11 }}>{h.word}</span>
              ))}
            </div>
          )}

          {isAdmin && state?.phase === 'guessing' && adminCanReveal && (
            <Btn kind="ghost" onClick={() => socket.emit('reverse_audio_reveal', { roomCode })} className="w-full max-w-xs !py-2 !text-xs">اكشف الإجابة</Btn>
          )}
        </footer>
      )}
    </div>
  );
}

/* ═══════════════ Audio Utilities (من غير تغيير) ═══════════════ */
async function reverseAudio(blob) {
  if (!blob || blob.size === 0) throw new Error('الملف الصوتي فاضي');
  const arrayBuffer = await blob.arrayBuffer();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  let audioBuffer;
  try { audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0)); } catch (e) { audioContext.close().catch(() => {}); throw new Error('فشل فك تشفير الصوت'); }
  const numCh = audioBuffer.numberOfChannels; const length = audioBuffer.length; const sr = audioBuffer.sampleRate;
  const reversedBuffer = audioContext.createBuffer(numCh, length, sr);
  for (let ch = 0; ch < numCh; ch++) {
    const src = audioBuffer.getChannelData(ch); const dst = reversedBuffer.getChannelData(ch);
    for (let i = 0; i < length; i++) dst[i] = src[length - 1 - i];
  }
  audioContext.close().catch(() => {});
  const targetRate = 22050; const targetLength = Math.max(1, Math.floor(length * (targetRate / sr)));
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const offline = new OfflineCtx(1, targetLength, targetRate);
  const src = offline.createBufferSource(); src.buffer = reversedBuffer; src.connect(offline.destination); src.start(0);
  const monoBuffer = await offline.startRendering();
  return audioBufferToWav(monoBuffer);
}
function audioBufferToWav(buffer) {
  const numCh = buffer.numberOfChannels; const sr = buffer.sampleRate; const length = buffer.length * numCh * 2;
  const ab = new ArrayBuffer(44 + length); const view = new DataView(ab);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + length, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * numCh * 2, true); view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true); ws(36, 'data'); view.setUint32(40, length, true);
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true); offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}
function blobToBase64(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onloadend = () => resolve(r.result);
    r.readAsDataURL(blob);
  });
}