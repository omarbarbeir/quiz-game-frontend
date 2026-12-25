// src/components/PenaltyDuelRound.jsx
import React, { useState, useEffect, useId, useRef } from 'react';
import { FaArrowLeft, FaRedo, FaClock } from 'react-icons/fa';
import { searchPenaltyDuelClubs } from '../data/penaltyDuelClubs';

const ZONES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const POWER_LABELS = {
  1: { name: 'هادية',  icon: '🎯', desc: 'مضمونة — بس لو الحارس قراها يصدها' },
  2: { name: 'متوسطة', icon: '⚡', desc: 'توازن — خطر Miss 5%' },
  3: { name: 'صاروخ',  icon: '🔥', desc: 'قوية — خطر Miss 20%' },
};

// ───────────────────────── Audio ─────────────────────────
function useCrowdAudio() {
  const ctxRef = useRef(null);
  const ensure = () => {
    if (ctxRef.current) {
      if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
      return ctxRef.current;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctxRef.current = new AC();
    return ctxRef.current;
  };

  const playNoise = ({ duration = 1.5, volume = 0.25, freq = 600, q = 0.8 }) => {
    const ctx = ensure();
    if (!ctx) return;
    const sr = ctx.sampleRate;
    const size = Math.floor(sr * duration);
    const buffer = ctx.createBuffer(1, size, sr);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < size; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.0990460;
      b1 = 0.96300 * b1 + w * 0.2965164;
      b2 = 0.57000 * b2 + w * 1.0526913;
      data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.28;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.15);
    gain.gain.linearRampToValueAtTime(volume * 0.5, ctx.currentTime + duration * 0.65);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(); src.stop(ctx.currentTime + duration);
  };

  const playGoal  = () => playNoise({ duration: 2.6, volume: 0.42, freq: 900, q: 0.7 });
  const playSave  = () => playNoise({ duration: 1.4, volume: 0.28, freq: 500, q: 1.0 });
  const playMiss  = () => playNoise({ duration: 1.2, volume: 0.22, freq: 400, q: 1.2 });
  const playWhistle = () => {
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, ctx.currentTime);
    osc.frequency.setValueAtTime(2400, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.35);
  };

  return { playGoal, playSave, playMiss, playWhistle };
}

// ───────────────────────── Jersey ─────────────────────────
function Jersey({ club, number = 10, size = 120 }) {
  const gid = useId();
  if (!club) return null;
  const c = club.colors || { primary: '#3b82f6', secondary: '#ffffff', accent: '#ffffff', text: '#ffffff' };
  const p = club.pattern || 'plain';
  const logoUrl = club.logo
    ? (club.logo.startsWith('http') ? club.logo : `${process.env.PUBLIC_URL || ''}${club.logo}`)
    : null;

  return (
    <div className="relative inline-block" style={{ width: size, height: size * 1.15 }}>
      <svg viewBox="0 0 100 115" className="w-full h-full drop-shadow-xl">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.primary} stopOpacity="1" />
            <stop offset="100%" stopColor={c.primary} stopOpacity="0.82" />
          </linearGradient>
        </defs>
        <path d="M18,12 L4,30 L14,42 L24,34 Z" fill={c.primary} stroke="rgba(0,0,0,.35)" strokeWidth="1.2" />
        <path d="M82,12 L96,30 L86,42 L76,34 Z" fill={c.primary} stroke="rgba(0,0,0,.35)" strokeWidth="1.2" />
        <path d="M18,12 L34,7 Q50,17 66,7 L82,12 L78,34 L82,112 L18,112 L22,34 Z"
              fill={`url(#${gid})`} stroke="rgba(0,0,0,.35)" strokeWidth="1.2" />
        {p === 'stripes' && (
          <>
            <rect x="32" y="12" width="6" height="100" fill={c.secondary} opacity="0.95" />
            <rect x="47" y="12" width="6" height="100" fill={c.secondary} opacity="0.95" />
            <rect x="62" y="12" width="6" height="100" fill={c.secondary} opacity="0.95" />
          </>
        )}
        {p === 'sleeves' && (
          <>
            <path d="M18,12 L4,30 L14,42 L24,34 Z" fill={c.secondary} opacity="0.9" />
            <path d="M82,12 L96,30 L86,42 L76,34 Z" fill={c.secondary} opacity="0.9" />
          </>
        )}
        <path d="M34,7 Q50,19 66,7 Q50,13 34,7 Z" fill={c.secondary} opacity="0.9" />
        {number != null && (
          <text x="50" y="95" textAnchor="middle" fontSize="20" fontWeight="900"
                fill={c.text || c.secondary} stroke="rgba(0,0,0,.25)" strokeWidth="0.5">
            {number}
          </text>
        )}
      </svg>
      {logoUrl && (
        <img src={logoUrl} alt={club.name} className="absolute object-contain pointer-events-none"
             style={{ top: '34%', left: '50%', transform: 'translateX(-50%)', width: '24%', height: '24%' }}
             onError={(e) => { e.target.style.display = 'none'; }} />
      )}
    </div>
  );
}

// ───────────────────────── Stadium SVG ─────────────────────────
function StadiumBackground() {
  const uid = useId().replace(/:/g, '');
  const sky = `sky-${uid}`;
  const stand = `stand-${uid}`;
  const crowd = `crowd-${uid}`;
  const light = `light-${uid}`;
  const grassL = `grassL-${uid}`;
  const grassD = `grassD-${uid}`;
  const vignette = `vig-${uid}`;
  const beam = `beam-${uid}`;

  const stripes = [];
  for (let i = -3; i <= 15; i++) {
    if (i % 2 === 0) {
      const x1 = -240 + i * 120;
      const x2 = x1 + 120;
      stripes.push(<polygon key={i} points={`600,420 ${x1},800 ${x2},800`} fill={`url(#${grassD})`} />);
    }
  }

  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="50%" stopColor="#071a33" />
          <stop offset="100%" stopColor="#0b2a4a" />
        </linearGradient>
        <linearGradient id={stand} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1220" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <pattern id={crowd} width="18" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="1.5" fill="#f87171" opacity=".75" />
          <circle cx="8" cy="9" r="1.5" fill="#fbbf24" opacity=".75" />
          <circle cx="13" cy="3" r="1.5" fill="#60a5fa" opacity=".75" />
          <circle cx="16" cy="10" r="1.3" fill="#34d399" opacity=".65" />
          <circle cx="6" cy="2" r="1.1" fill="#e5e7eb" opacity=".55" />
        </pattern>
        <radialGradient id={light} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#fde68a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={grassL} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#207a3b" />
          <stop offset="100%" stopColor="#145c2a" />
        </linearGradient>
        <linearGradient id={grassD} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#17652f" />
          <stop offset="100%" stopColor="#0f4a22" />
        </linearGradient>
        <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fff7cc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vignette} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(0,0,0,0.45)" />
          <stop offset="35%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.6)" />
        </linearGradient>
      </defs>

      <rect width="1200" height="800" fill={`url(#${sky})`} />

      {[...Array(24)].map((_, i) => (
        <circle key={i} cx={(i * 137) % 1200} cy={(i * 53) % 180}
                r={i % 3 === 0 ? 1.6 : 1} fill="#e0f2fe" opacity="0.5" />
      ))}

      <path d="M0 150 Q600 92 1200 150 L1200 195 Q600 137 0 195 Z" fill="#0b1220" opacity="0.95" />
      <path d="M0 195 Q600 137 1200 195 L1200 430 L0 430 Z" fill={`url(#${stand})`} />
      <path d="M0 225 Q600 167 1200 225 L1200 430 L0 430 Z" fill={`url(#${crowd})`} opacity="0.9" />

      <path d="M0 155 L170 220 L170 430 L0 430 Z" fill="#0b1220" opacity="0.9" />
      <path d="M0 185 L170 245 L170 430 L0 430 Z" fill={`url(#${crowd})`} opacity="0.7" />
      <path d="M1200 155 L1030 220 L1030 430 L1200 430 Z" fill="#0b1220" opacity="0.9" />
      <path d="M1200 185 L1030 245 L1030 430 L1200 430 Z" fill={`url(#${crowd})`} opacity="0.7" />

      <path d="M0 190 Q600 132 1200 190" fill="none" stroke="rgba(250,204,21,0.35)" strokeWidth="3" />

      <circle cx="160" cy="90" r="130" fill={`url(#${light})`} />
      <circle cx="1040" cy="90" r="130" fill={`url(#${light})`} />
      <circle cx="600" cy="40" r="160" fill={`url(#${light})`} opacity="0.75" />
      <polygon points="160,90 60,430 520,430" fill={`url(#${beam})`} />
      <polygon points="1040,90 680,430 1140,430" fill={`url(#${beam})`} />
      <polygon points="600,40 360,430 840,430" fill={`url(#${beam})`} />

      <rect x="0" y="420" width="1200" height="380" fill={`url(#${grassL})`} />
      {stripes}
      <rect x="0" y="420" width="1200" height="380" fill={`url(#${vignette})`} />

      <line x1="0" y1="420" x2="1200" y2="420" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <polygon points="390,420 810,420 1120,790 80,790" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="3" />
      <polygon points="470,420 730,420 890,630 310,630" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
      <ellipse cx="600" cy="700" rx="9" ry="3.5" fill="rgba(255,255,255,0.55)" />
      <path d="M 520 700 Q 600 760 680 700" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />

      <rect width="1200" height="800" fill={`url(#${vignette})`} />
    </svg>
  );
}

// ───────────────────────── Goal SVG ─────────────────────────
function GoalGrid({
  selectedZone, onSelect, disabled, mode = 'pick',
  shooterZone, keeperZone, result, role = 'shooter',
}) {
  const uid = useId().replace(/:/g, '');
  const netId = `net-${uid}`;
  const postId = `post-${uid}`;
  const insideId = `inside-${uid}`;
  const crowdId = `gcrowd-${uid}`;

  const reveal = mode === 'reveal';
  const pickerIsKeeper = role === 'keeper';

  return (
    <div className="relative w-full max-w-[520px] mx-auto aspect-[4/3] select-none">
      <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full drop-shadow-[0_25px_40px_rgba(0,0,0,0.65)]">
        <defs>
          <pattern id={netId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0 V7 M0 0 H7" stroke="rgba(255,255,255,0.42)" strokeWidth="1" />
            <path d="M0 0 V7 M0 0 H7" stroke="rgba(255,255,255,0.22)" strokeWidth="1" transform="rotate(90)" />
          </pattern>
          <linearGradient id={postId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#f3f4f6" />
            <stop offset="100%" stopColor="#9ca3af" />
          </linearGradient>
          <linearGradient id={insideId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1f33" />
            <stop offset="55%" stopColor="#d9343b" />
            <stop offset="100%" stopColor="#020a12" />
          </linearGradient>
          <pattern id={crowdId} width="14" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r="1.1" fill="#f87171" opacity=".55" />
            <circle cx="7" cy="7" r="1.1" fill="#fbbf24" opacity=".55" />
            <circle cx="11" cy="2" r="1.1" fill="#60a5fa" opacity=".55" />
            <circle cx="5" cy="1" r="0.9" fill="#e5e7eb" opacity=".4" />
          </pattern>
        </defs>

        <ellipse cx="200" cy="276" rx="155" ry="16" fill="rgba(0,0,0,0.55)" />
        <path d="M86 70 L314 70 L314 244 L86 244 Z" fill={`url(#${insideId})`} />
        <path d="M86 70 L314 70 L314 160 L86 160 Z" fill={`url(#${crowdId})`} opacity=".35" />
        <path d="M60 54 L86 70 L86 244 L60 260 Z" fill={`url(#${netId})`} opacity=".55" />
        <path d="M340 54 L314 70 L314 244 L340 260 Z" fill={`url(#${netId})`} opacity=".55" />
        <path d="M86 70 L314 70 L314 244 L86 244 Z" fill={`url(#${netId})`} opacity=".9" />
        <path d="M86 70 L314 70 L314 244 L86 244 Z" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <path d="M60 54 L86 70 M340 54 L314 70" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />

        <rect x="50" y="44" width="14" height="222" rx="2" fill={`url(#${postId})`} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
        <rect x="336" y="44" width="14" height="222" rx="2" fill={`url(#${postId})`} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
        <rect x="50" y="34" width="300" height="14" rx="2" fill={`url(#${postId})`} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />

        <rect x="63" y="48" width="2" height="215" fill="rgba(0,0,0,0.25)" />
        <rect x="335" y="48" width="2" height="215" fill="rgba(0,0,0,0.25)" />
        <rect x="52" y="47" width="296" height="2" fill="rgba(0,0,0,0.25)" />

        <g opacity="9.28" fill="#3ab0a2">
          <circle cx="200" cy="206" r="8" />
          <path d="M190 216 Q200 210 210 216 L214 252 L186 252 Z" />
          <path d="M188 222 L172 238 M212 222 L228 238" stroke="#3ab0a2" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>

      <div className="absolute grid grid-cols-3 grid-rows-3" style={{ left: '16%', right: '16%', top: '16%', bottom: '12%' }}>
        {ZONES.map((z) => {
          const isSelected = selectedZone === z;
          const isShooterZone = shooterZone === z;
          const isKeeperZone = keeperZone === z;

          let cls = 'relative flex items-center justify-center transition-all border border-white/10 ';
          if (!disabled && !reveal) cls += 'cursor-pointer hover:bg-white/15 active:bg-white/25 ';
          if (isSelected) {
            cls += pickerIsKeeper ? 'bg-blue-500/40 ring-2 ring-blue-300 ' : 'bg-yellow-400/45 ring-2 ring-yellow-300 ';
          }
          if (reveal && isShooterZone) cls += 'bg-red-500/60 ';
          if (reveal && isKeeperZone) cls += 'bg-blue-500/60 ';
          if (reveal && isShooterZone && isKeeperZone) cls += 'bg-purple-500/55 ';

          return (
            <button key={z} disabled={disabled || reveal} onClick={() => onSelect?.(z)} className={cls}>
              {!reveal && <span className="text-white/90 text-xs sm:text-sm font-black select-none">{z}</span>}
            </button>
          );
        })}
      </div>

      {reveal && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-3 text-xs z-10">
          <span className="flex items-center gap-1 text-white/95 font-black bg-black/50 px-2 py-1 rounded">
            <span className="w-3 h-3 rounded bg-red-500/80 border border-white/50" /> تسديدة
          </span>
          <span className="flex items-center gap-1 text-white/95 font-black bg-black/50 px-2 py-1 rounded">
            <span className="w-3 h-3 rounded bg-blue-500/80 border border-white/50" /> حارس
          </span>
        </div>
      )}

      {reveal && result && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className={`text-4xl sm:text-6xl font-black tracking-wider drop-shadow-[0_0_20px_rgba(0,0,0,0.95)] animate-pulse
            ${result === 'goal' ? 'text-emerald-300' : result === 'save' ? 'text-blue-300' : 'text-red-400'}`}>
            {result === 'goal' ? '⚽ GOAL!' : result === 'save' ? '🧤 SAVE!' : '❌ MISS!'}
          </div>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Timer ─────────────────────────
function TurnTimer({ deadline, durationMs }) {
  const [left, setLeft] = useState(durationMs || 0);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => setLeft(Math.max(0, deadline - Date.now()));
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [deadline]);

  const pct = durationMs ? (left / durationMs) * 100 : 0;
  const danger = left < 4000;
  return (
    <div className="w-full">
      <div className="h-2 bg-black/60 rounded-full overflow-hidden border border-white/10">
        <div className={`h-full transition-all duration-100 ${danger ? 'bg-red-500' : 'bg-yellow-400'}`}
             style={{ width: `${pct}%` }} />
      </div>
      <div className={`text-center mt-1 text-xs font-black flex items-center justify-center gap-1 ${danger ? 'text-red-400 animate-pulse' : 'text-yellow-300'}`}>
        <FaClock className="text-[10px]" /> {Math.ceil(left / 1000)}s
      </div>
    </div>
  );
}

// ───────────────────────── Penalty Tracker ─────────────────────────
function PenaltyTracker({ state, playerIdx, side = 'left' }) {
  const myShots = state.shots.filter(s => s.shooterIdx === playerIdx);
  const regularShots = myShots.slice(0, 5);
  const sdShots = myShots.slice(5);

  return (
    <div className={`flex flex-col items-center gap-1.5 ${side === 'right' ? 'items-end' : 'items-start'}`}>
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => {
          const shot = regularShots[i];
          const status = !shot ? 'empty' : (shot.result === 'goal' ? 'goal' : 'miss');
          return (
            <div key={i} title={shot ? `${shot.kickerName}: ${shot.result === 'goal' ? 'هدف' : 'لم يسجل'}` : 'لم يسدد'}
                 className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                   status === 'goal'
                     ? 'bg-emerald-500 border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.8)]'
                     : status === 'miss'
                     ? 'bg-red-500 border-red-300 shadow-[0_0_10px_rgba(239,68,68,0.8)]'
                     : 'bg-black/50 border-white/40'
                 }`} />
          );
        })}
      </div>
      {sdShots.length > 0 && (
        <div className="flex gap-1.5">
          {sdShots.map((shot, i) => (
            <div key={i} className={`w-3 h-3 rounded-full border-2 ${
              shot.result === 'goal' ? 'bg-emerald-500 border-emerald-300' : 'bg-red-500 border-red-300'
            }`} />
          ))}
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Main ─────────────────────────
export default function PenaltyDuelRound({
  socket, roomCode, playerId, playerName, isAdmin, players = [],
  onGameEnd, // ✅ الدالة اللي بترجع لشاشة الباز (مش onLeaveRoom)
}) {
  const [state, setState] = useState(null);
  const [revealData, setRevealData] = useState(null);
  const [error, setError] = useState(null);

  const [clubQuery, setClubQuery] = useState('');
  const [clubSuggestOpen, setClubSuggestOpen] = useState(false);

  const [kickerNames, setKickerNames] = useState(['', '', '', '', '']);

  const [myZone, setMyZone] = useState(null);
  const [myPower, setMyPower] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const audio = useCrowdAudio();

  const myIdx = state?.players?.findIndex((p) => p.socketId === socket.id) ?? -1;
  const isDuelist = myIdx !== -1;
  const currentTurn = state?.currentTurn;
  const isShooter = currentTurn && myIdx === currentTurn.shooterIdx;
  const isKeeper = currentTurn && myIdx === (1 - currentTurn.shooterIdx);
  const iAmActive = isShooter || isKeeper;

  // ── listeners ──
  useEffect(() => {
    const onState = (s) => {
      setState((prev) => {
        if (s.phase === 'playing' && prev?.turnIndex !== s.turnIndex) {
          setMyZone(null);
          setMyPower(null);
          setHasSubmitted(false);
        }
        return s;
      });
    };
    const onReveal = (data) => {
      setRevealData(data);
      if (data.result === 'goal') audio.playGoal();
      else if (data.result === 'save') audio.playSave();
      else audio.playMiss();
    };
    const onError = (data) => {
      setError(data?.message || 'حدث خطأ');
      setTimeout(() => setError(null), 3000);
    };
    const onStopped = () => {
      // ✅ اللعبة وقفت — رجع للباز (مش خروج من الغرفة)
      if (onGameEnd) onGameEnd();
    };

    socket.on('penalty_duel_state', onState);
    socket.on('penalty_duel_reveal', onReveal);
    socket.on('penalty_duel_error', onError);
    socket.on('penalty_duel_stopped', onStopped);

    if (isAdmin) socket.emit('penalty_duel_start', { roomCode });

    return () => {
      socket.off('penalty_duel_state', onState);
      socket.off('penalty_duel_reveal', onReveal);
      socket.off('penalty_duel_error', onError);
      socket.off('penalty_duel_stopped', onStopped);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, roomCode, isAdmin]);

  useEffect(() => {
    if (!revealData) return;
    const t = setTimeout(() => setRevealData(null), revealData.durationMs || 3500);
    return () => clearTimeout(t);
  }, [revealData]);

  // ── actions ──
  const submitClub = (rawName) => {
    const value = (rawName ?? clubQuery).trim();
    if (!value) return;
    audio.playWhistle();
    socket.emit('penalty_duel_set_club', { roomCode, clubName: value });
    setClubSuggestOpen(false);
  };

  const submitKickers = () => {
    if (kickerNames.some(n => !n)) return;
    socket.emit('penalty_duel_set_kickers', { roomCode, kickers: kickerNames });
  };

  const submitPick = () => {
    if (hasSubmitted) return;
    if (isShooter && (!myZone || !myPower)) return;
    if (isKeeper && !myZone) return;
    socket.emit('penalty_duel_pick', {
      roomCode, zone: myZone, power: isShooter ? myPower : undefined,
    });
    setHasSubmitted(true);
  };

  const requestRematch = () => socket.emit('penalty_duel_rematch', { roomCode });

  // ✅ خروج: يوقف اللعبة للكل — والكل يرجع للباز عن طريق onStopped
  const handleExit = () => {
    if (isDuelist || isAdmin) {
      socket.emit('penalty_duel_stop', { roomCode });
    } else {
      // متفرج: بس يقفل الشاشة محليًا
      if (onGameEnd) onGameEnd();
    }
  };

  // ── Shell: fixed fullscreen + خلفية ملعب ──
  const Shell = ({ children }) => (
    <div className="fixed inset-0 z-40 overflow-y-auto mazad-kora-scroll bg-[#020617]">
      <div className="fixed inset-0 pointer-events-none">
        <StadiumBackground />
      </div>
      <div className="relative z-10 min-h-full py-4 px-3 sm:px-6">
        {children}
      </div>
    </div>
  );

  // ── loading ──
  if (!state) {
    return (
      <Shell>
        <div className="min-h-[calc(100vh-2rem)]  flex items-center justify-center">
          <div className="text-center">
            <div className="text-7xl mb-4 animate-bounce">⚽</div>
            <p className="text-2xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">جاري تجهيز الملعب...</p>
          </div>
        </div>
      </Shell>
    );
  }

  // ── CLUB SELECT ──
  if (state.phase === 'club-select') {
    const suggestions = searchPenaltyDuelClubs(clubQuery);
    const myPlayer = state.players[myIdx];
    const iHaveClub = !!myPlayer?.club;

    return (
      <Shell>
        <div className="max-w-3xl mx-auto ">
          <div className="flex justify-between items-center mb-6 ">
            <button onClick={handleExit}
                    className="px-4 py-2 rounded-xl font-black text-xs bg-black/60 border border-yellow-400/40 text-yellow-300 flex items-center gap-2 hover:bg-black/80">
              <FaArrowLeft /> خروج
            </button>
            <div className="text-center bg-black/40 px-4 py-2 rounded-xl border border-yellow-400/30">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-300/70">رمز الغرفة</p>
              <p className="text-lg font-mono font-black tracking-[0.3em] text-yellow-300">{roomCode}</p>
            </div>
            <div className="w-20" />
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/25 border border-red-500/60 text-red-100 text-sm text-center font-black">{error}</div>
          )}

          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-black text-yellow-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] mb-2">⚽ اختر ناديك</h1>
            <p className="text-emerald-100/90 text-sm font-bold drop-shadow">اكتب اسم النادي وهيظهرلك التيشيرت بتاعه</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
            {state.players.map((p, idx) => {
              const isMe = idx === myIdx;
              return (
                <div key={p.socketId}
                     className={`rounded-3xl p-5 border-2 backdrop-blur-sm transition-all ${
                       isMe ? 'bg-black/55 border-yellow-400/70 shadow-[0_0_40px_rgba(250,204,21,0.35)]' : 'bg-black/35 border-white/15'
                     }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-black text-white truncate text-lg drop-shadow">{p.name}</div>
                    {isMe && (
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded bg-yellow-400/25 text-yellow-300 border border-yellow-400/50">أنت</span>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-3 min-h-[200px] justify-center">
                    {p.club ? (
                      <>
                        <Jersey club={p.club} number={idx + 1} size={150} />
                        <div className="text-center">
                          <p className="text-xl font-black text-white drop-shadow">{p.club.name}</p>
                          <p className="text-[10px] uppercase tracking-widest text-emerald-300/90">
                            {p.club.id === 'custom' ? 'نادي مخصص' : `✓ ${p.club.players?.length || 0} لاعب`}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="text-center text-emerald-100/70">
                        <FaClock className="text-5xl mx-auto mb-2 animate-pulse" />
                        <p className="text-sm font-black">بانتظار الاختيار...</p>
                      </div>
                    )}
                  </div>

                  {isMe && !iHaveClub && (
                    <div className="mt-4 relative">
                      <div className="flex gap-2">
                        <input type="text" value={clubQuery}
                               onChange={(e) => { setClubQuery(e.target.value); setClubSuggestOpen(true); }}
                               onFocus={() => setClubSuggestOpen(true)}
                               placeholder="اكتب اسم النادي..."
                               className="flex-1 px-4 py-3 rounded-xl bg-black/70 border border-yellow-400/40 text-white font-black placeholder:text-white/40 focus:outline-none focus:border-yellow-400" />
                        <button onClick={() => submitClub()} disabled={!clubQuery.trim()}
                                className="px-5 py-3 rounded-xl font-black text-sm bg-yellow-400 text-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-yellow-300 transition-all">تأكيد</button>
                      </div>
                      {clubSuggestOpen && suggestions.length > 0 && (
                        <div className="absolute z-20 mt-2 w-full max-h-64 overflow-y-auto rounded-xl bg-black/95 border border-yellow-400/40 shadow-2xl">
                          {suggestions.map((c) => (
                            <button key={c.id} onClick={() => { setClubQuery(c.name); submitClub(c.name); }}
                                    className="w-full px-4 py-3 text-right flex items-center justify-between hover:bg-yellow-400/20 transition-all text-sm font-black text-white border-b border-white/5 last:border-0">
                              <div className="flex flex-col items-end">
                                <span>{c.name}</span>
                                <span className="text-[10px] text-white/50">{c.players?.length || 0} لاعب</span>
                              </div>
                              <div className="flex gap-1">
                                <span className="w-4 h-4 rounded-full border border-white/30" style={{ background: c.colors.primary }} />
                                <span className="w-4 h-4 rounded-full border border-white/30" style={{ background: c.colors.secondary }} />
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!isDuelist && (
            <p className="text-center text-emerald-100/80 mt-6 text-sm font-black">👀 أنت متفرج — استمتع بالمباراة!</p>
          )}
        </div>
      </Shell>
    );
  }

  // ── KICKER SELECT ──
  if (state.phase === 'kicker-select') {
    const myPlayer = state.players[myIdx];
    const iHaveKickers = !!myPlayer?.kickers;
    const myClub = myPlayer?.club;
    const squad = myClub?.players || [];

    return (
      <Shell>
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <button onClick={handleExit}
                    className="px-4 py-2 rounded-xl font-black text-xs bg-black/60 border border-yellow-400/40 text-yellow-300 flex items-center gap-2">
              <FaArrowLeft /> خروج
            </button>
            <div className="text-center bg-black/40 px-4 py-2 rounded-xl border border-yellow-400/30">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-300/70">رمز الغرفة</p>
              <p className="text-lg font-mono font-black tracking-[0.3em] text-yellow-300">{roomCode}</p>
            </div>
            <div className="w-20" />
          </div>

          <div className="text-center mb-6">
            <h1 className="text-3xl sm:text-4xl font-black text-yellow-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] mb-2">📝 اختر 5 مسددين</h1>
            <p className="text-emerald-100/90 text-sm font-bold drop-shadow">
              اختر من لاعيبة {myClub?.name} بالترتيب — الأول اللي هيسدد أول
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {state.players.map((p, idx) => {
              const isMe = idx === myIdx;
              const myClubHere = p.club;
              const squadHere = myClubHere?.players || [];
              return (
                <div key={p.socketId}
                     className={`rounded-2xl p-4 border-2 backdrop-blur-sm ${
                       isMe ? 'bg-black/55 border-yellow-400/70 shadow-[0_0_30px_rgba(250,204,21,0.25)]' : 'bg-black/35 border-white/15'
                     }`}>
                  <div className="flex items-center gap-3 mb-3">
                    <Jersey club={p.club} number={idx + 1} size={55} />
                    <div>
                      <p className="font-black text-white text-sm">{p.name}</p>
                      <p className="text-[10px] text-emerald-300/80 font-black">{p.club?.name}</p>
                    </div>
                  </div>

                  {isMe && !iHaveKickers ? (
                    <div>
                      {/* اختيار الـ 5 بالترتيب */}
                      <div className="mb-3 p-3 rounded-xl bg-black/50 border border-yellow-400/30">
                        <p className="text-[10px] font-black uppercase tracking-widest text-yellow-300/80 mb-2">ترتيب المسددين</p>
                        <div className="space-y-1.5">
                          {kickerNames.map((n, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-yellow-400/30 border border-yellow-400/60 text-yellow-300 text-[11px] font-black flex items-center justify-center shrink-0">{i + 1}</span>
                              <span className={`text-sm font-black ${n ? 'text-white' : 'text-white/30'}`}>{n || '—'}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* لاعيبة النادي */}
                      <p className="text-[10px] font-black uppercase tracking-widest text-yellow-300/80 mb-2">
                        لاعيبة {myClub?.name} — اضغط للاختيار
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 mb-3">
                        {squad.map((player) => {
                          const selectedIdx = kickerNames.indexOf(player);
                          const isSelected = selectedIdx !== -1;
                          return (
                            <button key={player}
                                    onClick={() => {
                                      if (isSelected) {
                                        const next = [...kickerNames];
                                        next[selectedIdx] = '';
                                        setKickerNames(next);
                                      } else {
                                        const emptyIdx = kickerNames.findIndex(n => !n);
                                        if (emptyIdx === -1) return;
                                        const next = [...kickerNames];
                                        next[emptyIdx] = player;
                                        setKickerNames(next);
                                      }
                                    }}
                                    className={`px-2 py-2 rounded-lg text-xs font-black border-2 transition-all flex items-center justify-center gap-1 ${
                                      isSelected
                                        ? 'bg-yellow-400/30 border-yellow-400 text-yellow-300'
                                        : 'bg-black/50 border-white/20 text-white hover:border-yellow-400/50'
                                    }`}>
                              {isSelected && <span className="text-yellow-300">#{selectedIdx + 1}</span>}
                              {player}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex gap-2 mb-3">
                        <button onClick={() => {
                                  const first5 = squad.slice(0, 5);
                                  while (first5.length < 5) first5.push(`مسدد ${first5.length + 1}`);
                                  setKickerNames(first5);
                                }}
                                className="flex-1 py-2 rounded-lg text-xs font-black bg-white/10 border border-white/20 text-white hover:bg-white/20">
                          🎲 تلقائي
                        </button>
                        <button onClick={() => setKickerNames(['', '', '', '', ''])}
                                className="flex-1 py-2 rounded-lg text-xs font-black bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20">
                          🗑️ مسح
                        </button>
                      </div>

                      <button onClick={submitKickers} disabled={kickerNames.some(n => !n)}
                              className="w-full py-3 rounded-xl font-black text-sm bg-gradient-to-r from-yellow-500 to-yellow-300 text-black disabled:opacity-30 disabled:cursor-not-allowed hover:from-yellow-400 hover:to-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.4)] transition-all">
                        ✓ تأكيد ({kickerNames.filter(n => n).length}/5)
                      </button>
                    </div>
                  ) : p.kickers ? (
                    <div className="space-y-1">
                      {p.kickers.map((k, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <span className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-400/60 text-emerald-300 text-[10px] font-black flex items-center justify-center">{i + 1}</span>
                          <span className="font-black text-white">{k}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-emerald-100/60">
                      <FaClock className="text-2xl mx-auto mb-1 animate-pulse" />
                      <p className="text-xs font-black">بانتظار الخصم...</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Shell>
    );
  }

  // ── STARTING ──
  if (state.phase === 'starting') {
    return (
      <Shell>
        <div className="min-h-[calc(100vh-2rem)]  flex items-center justify-center">
          <div className="text-center">
            <div className="grid grid-cols-3 items-center gap-6 mb-8">
              <div className="flex flex-col items-center">
                <Jersey club={state.players[0].club} number={1} size={140} />
                <p className="mt-2 font-black text-white text-lg drop-shadow">{state.players[0].name}</p>
              </div>
              <div className="text-6xl font-black text-yellow-300 drop-shadow-[0_0_30px_rgba(250,204,21,0.7)]">VS</div>
              <div className="flex flex-col items-center">
                <Jersey club={state.players[1].club} number={2} size={140} />
                <p className="mt-2 font-black text-white text-lg drop-shadow">{state.players[1].name}</p>
              </div>
            </div>
            <p className="text-3xl font-black text-yellow-300 animate-pulse drop-shadow-[0_0_20px_rgba(250,204,21,0.6)]">⚽ استعد...</p>
          </div>
        </div>
      </Shell>
    );
  }

  // ── PLAYING / REVEAL ──
  if (state.phase === 'playing' || state.phase === 'reveal') {
    const revealShot = revealData || (state.phase === 'reveal' ? state.shots[state.shots.length - 1] : null);
    const shooterIdx = currentTurn?.shooterIdx ?? (revealShot?.shooterIdx ?? -1);
    const shooter = state.players[shooterIdx];
    const keeper = state.players[1 - shooterIdx];

    const myPickSubmitted =
      hasSubmitted ||
      (isShooter && currentTurn?.shooterPicked) ||
      (isKeeper && currentTurn?.keeperPicked);

    const kickerName = currentTurn?.kickerName || revealShot?.kickerName;

    const isMatchPoint = (() => {
      if (state.suddenDeath) return true;
      const t = state.turnIndex;
      if (t >= 9) return true;
      const leftA = Math.floor((10 - t) / 2);
      const leftB = Math.floor((11 - t) / 2);
      const diff = Math.abs(state.scores[0] - state.scores[1]);
      return diff >= Math.min(leftA, leftB);
    })();

    const myRole = isShooter ? 'shooter' : isKeeper ? 'keeper' : 'spectator';

    return (
      <Shell>
        <div className="max-w-2xl mx-auto ">
          <div className="rounded-2xl bg-black/55 backdrop-blur border border-yellow-400/40 p-3 mb-4 flex items-center justify-between flex-wrap gap-3">
            <button onClick={handleExit}
                    className="px-3 py-2 rounded-xl text-xs font-black bg-black/70 border border-yellow-400/40 text-yellow-300 flex items-center gap-1">
              <FaArrowLeft /> خروج
            </button>

            <div className="flex items-center gap-5">
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-widest text-yellow-300/80 font-black truncate max-w-[90px]">{state.players[0].name}</p>
                <p className="text-3xl font-black text-white tabular-nums drop-shadow">{state.scores[0]}</p>
              </div>
              <div className="text-yellow-300/60 text-2xl font-black">–</div>
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-widest text-yellow-300/80 font-black truncate max-w-[90px]">{state.players[1].name}</p>
                <p className="text-3xl font-black text-white tabular-nums drop-shadow">{state.scores[1]}</p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-[9px] uppercase tracking-widest text-yellow-300/80 font-black">الجولة</p>
              <p className="text-sm font-black text-yellow-300 tabular-nums">
                {Math.min(state.turnIndex + 1, 10)} / 10
                {state.suddenDeath && <span className="ml-1 text-red-400 animate-pulse">• حسم</span>}
              </p>
              {isMatchPoint && !state.suddenDeath && (
                <p className="text-[9px] font-black text-red-400 animate-pulse mt-0.5">⚡ كرة الحسم</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex flex-col items-start bg-black/45 rounded-xl p-3 border border-white/10">
              <p className="text-[10px] uppercase tracking-widest text-yellow-300/80 font-black mb-2">{state.players[0].name}</p>
              <PenaltyTracker state={state} playerIdx={0} />
            </div>
            <div className="flex flex-col items-end bg-black/45 rounded-xl p-3 border border-white/10">
              <p className="text-[10px] uppercase tracking-widest text-yellow-300/80 font-black mb-2">{state.players[1].name}</p>
              <PenaltyTracker state={state} playerIdx={1} side="right" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <div className={`flex flex-col items-center transition-all ${isShooter ? 'scale-110' : 'opacity-70'}`}>
              <Jersey club={shooter?.club} number={1} size={70} />
              <p className="mt-1 text-[11px] font-black text-white truncate max-w-[100px] drop-shadow">{kickerName || shooter?.name}</p>
              {isShooter && (
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-yellow-400/25 border border-yellow-400/60 text-yellow-300 mt-1">🎯 يسدد</span>
              )}
            </div>

            <div className="text-yellow-300 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg bg-black/50 border border-yellow-400/40">
              {state.phase === 'reveal' ? '⚽' : isShooter ? 'VS' : '🧤'}
            </div>

            <div className={`flex flex-col items-center transition-all ${isKeeper ? 'scale-110' : 'opacity-70'}`}>
              <Jersey club={keeper?.club} number={1} size={70} />
              <p className="mt-1 text-[11px] font-black text-white truncate max-w-[100px] drop-shadow">{keeper?.name}</p>
              {isKeeper && (
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-500/25 border border-blue-400/60 text-blue-300 mt-1">🧤 يحرس</span>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-2 rounded-xl bg-red-500/25 border border-red-500/60 text-red-100 text-sm text-center font-black">{error}</div>
          )}

          {state.phase === 'playing' && iAmActive && !myPickSubmitted && (
            <p className={`text-center text-base font-black mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] ${isKeeper ? 'text-blue-300' : 'text-yellow-300'}`}>
              {isKeeper ? '🧤 اختر زاوية التصدي (طيران الحارس)' : '🎯 اختر زاوية التسديد'}
            </p>
          )}

          <div className="mb-5">
            <GoalGrid
              selectedZone={myZone}
              onSelect={(z) => {
                if (!iAmActive || myPickSubmitted || state.phase !== 'playing') return;
                setMyZone(z);
              }}
              disabled={!iAmActive || myPickSubmitted || state.phase !== 'playing'}
              mode={state.phase === 'reveal' ? 'reveal' : 'pick'}
              shooterZone={state.phase === 'reveal' ? revealShot?.zone : undefined}
              keeperZone={state.phase === 'reveal' ? revealShot?.keeperZone : undefined}
              result={state.phase === 'reveal' ? revealShot?.result : undefined}
              role={myRole}
            />
          </div>

          {state.phase === 'playing' && isShooter && !myPickSubmitted && (
            <div className="mb-4">
              <p className="text-center text-xs font-black text-yellow-300/90 uppercase tracking-widest mb-2 drop-shadow">اختر نوع التسديدة</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                {[1, 2, 3].map((pw) => {
                  const info = POWER_LABELS[pw];
                  const active = myPower === pw;
                  return (
                    <button key={pw} onClick={() => setMyPower(pw)}
                            className={`p-3 rounded-xl border-2 transition-all text-center backdrop-blur-sm ${
                              active
                                ? 'bg-yellow-400/35 border-yellow-400 shadow-[0_0_25px_rgba(250,204,21,0.5)] scale-105'
                                : 'bg-black/55 border-white/25 hover:border-yellow-400/60 hover:bg-black/70'
                            }`}>
                      <div className="text-2xl mb-1">{info.icon}</div>
                      <div className={`text-xs font-black ${active ? 'text-yellow-300' : 'text-white'}`}>{info.name}</div>
                      <div className="text-[9px] text-white/60 mt-0.5 font-bold leading-tight">{info.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {state.phase === 'playing' && iAmActive && !myPickSubmitted && (
            <div className="max-w-md mx-auto mb-4">
              <button onClick={submitPick}
                      disabled={(isShooter && (!myZone || !myPower)) || (isKeeper && !myZone)}
                      className={`w-full py-4 rounded-2xl font-black text-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-[0_0_30px_rgba(250,204,21,0.4)] ${
                        isKeeper
                          ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white hover:from-blue-500 hover:to-blue-300'
                          : 'bg-gradient-to-r from-yellow-500 to-yellow-300 text-black hover:from-yellow-400 hover:to-yellow-200'
                      }`}>
                {isShooter ? '🚀 سدد!' : '🧤 تصدى!'}
              </button>
            </div>
          )}

          {state.phase === 'playing' && myPickSubmitted && (
            <p className="text-center text-sm font-black text-yellow-300 animate-pulse mb-3 drop-shadow">
              ⏳ بانتظار الخصم... {isKeeper && currentTurn?.shooterPicked && 'اللاعب سدد ✓'}
            </p>
          )}

          {state.phase === 'playing' && !isDuelist && (
            <p className="text-center text-sm font-black text-emerald-100/80 mb-3">👀 بتتفرج على المباراة...</p>
          )}

          {state.phase === 'playing' && currentTurn?.deadline && (
            <div className="max-w-md mx-auto">
              <TurnTimer deadline={currentTurn.deadline} durationMs={currentTurn.durationMs} />
            </div>
          )}

          {state.phase === 'reveal' && revealShot && (
            <div className="mt-4 text-center bg-black/55 rounded-2xl p-4 border border-yellow-400/30">
              <p className="text-xs font-black uppercase tracking-widest text-yellow-300/90 mb-1">
                {revealShot.kickerName || revealShot.shooterName} سدد
              </p>
              <p className="text-lg font-black text-white drop-shadow">
                {revealShot.result === 'goal' && `⚽ هدف! ${revealShot.kickerName || revealShot.shooterName} يسجل!`}
                {revealShot.result === 'save' && `🧤 ${revealShot.keeperName} يتصدى!`}
                {revealShot.result === 'miss' && `❌ تسديدة خارج المرمى!`}
              </p>
              {revealShot.auto?.shooter && (
                <p className="text-[10px] text-white/50 mt-1 font-black">(اختيار تلقائي)</p>
              )}
            </div>
          )}
        </div>
      </Shell>
    );
  }

  // ── ENDED ──
  if (state.phase === 'ended') {
    const winnerIdx = state.winnerIdx;
    const winner = state.players[winnerIdx];
    const loser = state.players[1 - winnerIdx];
    const iWon = myIdx === winnerIdx;
    const iLost = isDuelist && !iWon;
    const rematchVoted = state.rematchVotes?.includes(socket.id);

    return (
      <Shell>
        <div className="min-h-[calc(100vh-2rem)] flex items-center justify-center">
          <div className="max-w-lg w-full rounded-3xl bg-black/65 backdrop-blur border-2 border-yellow-400/60 p-8 text-center shadow-[0_0_80px_rgba(250,204,21,0.3)]">
            <div className="text-7xl mb-4">{iWon ? '🏆' : iLost ? '😔' : '🎉'}</div>
            <h1 className="text-4xl font-black text-yellow-300 mb-2 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">
              {iWon ? 'فزت!' : iLost ? 'خسرت' : `${winner.name} فاز!`}
            </h1>
            {state.suddenDeath && (
              <p className="text-xs font-black uppercase tracking-widest text-red-400 mb-2 animate-pulse">⚡ ركلات الحسم</p>
            )}

            <div className="flex items-center justify-center gap-6 my-6">
              <div className="flex flex-col items-center">
                <Jersey club={winner.club} number={1} size={120} />
                <p className="mt-2 text-sm font-black text-white">{winner.name}</p>
                <p className="text-4xl font-black text-yellow-300 tabular-nums drop-shadow">{state.scores[winnerIdx]}</p>
              </div>
              <div className="text-yellow-300/60 text-4xl font-black">–</div>
              <div className="flex flex-col items-center opacity-70">
                <Jersey club={loser.club} number={2} size={110} />
                <p className="mt-2 text-sm font-black text-white">{loser.name}</p>
                <p className="text-3xl font-black text-white/70 tabular-nums">{state.scores[1 - winnerIdx]}</p>
              </div>
            </div>

            <div className="space-y-3 mt-6">
              {isDuelist && (
                <button onClick={requestRematch} disabled={rematchVoted}
                        className={`w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                          rematchVoted
                            ? 'bg-black/50 border border-white/20 text-white/50 cursor-not-allowed'
                            : 'bg-gradient-to-r from-yellow-500 to-yellow-300 text-black hover:from-yellow-400 hover:to-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.4)]'
                        }`}>
                  <FaRedo />
                  {rematchVoted ? `بانتظار الخصم (${state.rematchVotes.length}/2)` : 'إعادة المباراة'}
                </button>
              )}
              <button onClick={handleExit}
                      className="w-full py-3 rounded-xl font-black text-sm bg-black/50 border border-red-500/50 text-red-300 flex items-center justify-center gap-2 hover:bg-red-500/15">
                <FaArrowLeft /> خروج
              </button>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  return null;
}