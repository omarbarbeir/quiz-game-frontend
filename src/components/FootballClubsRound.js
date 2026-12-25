// src/components/FootballClubsRound.jsx
// 🏟️ Pitch Prism Theme — emerald + gold + coral on deep navy
import React, { useState, useEffect, useRef } from 'react';
import { FaRedo, FaClock } from 'react-icons/fa';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { CLUB_CATEGORIES, CLUBS } from '../data/footballClubs';
import { searchPlayers, PLAYERS } from '../data/footballPlayers';
import { AVATARS } from '../data/avatars';
import RulesModal from './RulesModal';

const PUBLIC_URL = process.env.PUBLIC_URL || '';

const PLAYER_COLORS = [
  { id: 'emerald', name: 'زمردي',   hex: '#10b981' },
  { id: 'gold',    name: 'ذهبي',    hex: '#fbbf24' },
  { id: 'sky',     name: 'سماوي',   hex: '#38bdf8' },
  { id: 'rose',    name: 'مرجاني',  hex: '#f43f5e' },
  { id: 'violet',  name: 'بنفسجي',  hex: '#a855f7' },
  { id: 'orange',  name: 'برتقالي', hex: '#fb923c' },
  { id: 'pink',    name: 'وردي',    hex: '#ec4899' },
  { id: 'cyan',    name: 'فيروزي',  hex: '#06b6d4' },
];

const T = {
  bg0: '#060912',
  bg1: '#0a0e1a',
  bg2: '#101627',
  emerald: '#10b981',
  gold: '#fbbf24',
  coral: '#f43f5e',
  sky: '#38bdf8',
  text: '#ffffff',
  muted: 'rgba(255,255,255,0.5)',
  border: 'rgba(255,255,255,0.08)',
};

const logoSrc = (logo) => {
  if (!logo) return null;
  if (/^(https?:|data:)/.test(logo)) return logo;
  return `${PUBLIC_URL}/${logo.replace(/^\/+/, '')}`;
};

function useScreenWidth() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return w;
}

// ─── الأصوات (Web Audio، من غير ملفات) ───
const sfx = {
  ctx: null,
  muted: localStorage.getItem('fc2_muted') === '1',
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = this.ctx || new AC();
    this.ctx.resume();
  },
  tone(from, to, dur, type = 'sine', delay = 0, vol = 0.12) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur);
  },
  crowd(dur = 1.2) {
    if (this.muted || !this.ctx) return;
    const { sampleRate, currentTime } = this.ctx;
    const buf = this.ctx.createBuffer(1, sampleRate * dur, sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length);
    const src = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    src.buffer = buf;
    f.type = 'bandpass';
    f.frequency.value = 900;
    g.gain.setValueAtTime(0.35, currentTime);
    src.connect(f).connect(g).connect(this.ctx.destination);
    src.start();
  },
  whistle() { this.tone(2300, 2250, 0.18, 'square', 0, 0.06); this.tone(2300, 2200, 0.45, 'square', 0.25, 0.06); },
  tick() { this.tone(1000, 900, 0.07, 'square', 0, 0.05); },
  cheer() { this.crowd(); this.tone(520, 1040, 0.3, 'triangle'); },
  ooh() { this.tone(330, 140, 0.7, 'sawtooth', 0, 0.07); },
  fanfare() { [523, 659, 784, 1046].forEach((n, i) => this.tone(n, n, 0.35, 'triangle', i * 0.15)); this.crowd(2); },
};

function Party({ title, names }) {
  return (
    <div className="fc2-party fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {Array.from({ length: 45 }, (_, i) => (
        <span key={i} className="absolute w-2 h-3 rounded-sm"
              style={{
                left: `${(i * 37) % 100}%`, top: -20,
                background: PLAYER_COLORS[i % PLAYER_COLORS.length].hex,
                animation: `fc2-fall ${1.8 + (i % 5) * 0.3}s ${(i % 9) * 0.1}s linear forwards`,
              }} />
      ))}
      <div className="absolute inset-x-0 top-1/3 text-center px-4" style={{ animation: 'fc2-banner 3s ease-out forwards' }}>
        <p className="text-5xl sm:text-7xl font-black" style={{ color: T.gold, textShadow: '0 4px 20px #000' }}>{title}</p>
        <p className="text-lg font-black text-white" style={{ textShadow: '0 2px 10px #000' }}>{names}</p>
      </div>
    </div>
  );
}

function PitchLineup({ players, results, cardWidth }) {
  const ranked = players
    .map((p) => ({ ...p, points: results.find(x => x.socketId === p.socketId)?.roundPoints || 0 }))
    .sort((a, b) => b.points - a.points);
  const formation = [ranked[1], ranked[0], ranked[2], ranked[3]].filter(Boolean);
  return (
    <div className="relative overflow-hidden rounded-2xl mb-3 flex items-end justify-center gap-1.5 pb-2"
         style={{ height: cardWidth * 1.36 + 80, background: '#06140d' }}>
      <Pitch />
      {formation.map((p, i) => (
        <div key={p.socketId} className="relative fc2-drop flex flex-col items-center"
             style={{ animationDelay: `${i * 180}ms`, marginBottom: p === ranked[0] ? 0 : 24 }}>
          <CardSlot data={buildCardData(p.guess)} width={cardWidth} />
          <span className="mt-1 max-w-full truncate px-2 rounded-full text-[10px] font-black text-white bg-black/70" style={{ maxWidth: cardWidth }}>
            {p.name} <bdi dir="ltr">{p.points > 0 ? '+' : ''}{p.points}</bdi>
          </span>
        </div>
      ))}
    </div>
  );
}

function Podium({ sorted, screenW }) {
  const width = screenW < 360 ? 74 : screenW < 640 ? 88 : 108;
  const spots = [[1, 'h-16'], [0, 'h-24'], [2, 'h-12']].filter(([i]) => sorted[i]);
  return (
    <div className="flex items-end justify-center gap-2 mb-4">
      {spots.map(([rank, height]) => {
        const p = sorted[rank];
        return (
          <div key={p.socketId} className="fc2-up flex flex-col items-center" style={{ animationDelay: `${(2 - rank) * 500}ms` }}>
            <FUTCard width={width} card={{ id: p.avatar || p.socketId, name: p.name, image: p.avatar, club: `${p.score} نقطة` }} />
            <div className={`${height} w-full mt-1 rounded-t-lg flex items-center justify-center text-3xl`}
                 style={{ background: `linear-gradient(180deg, ${p.color?.hex}, ${p.color?.hex}22)` }}>
              {['🥇', '🥈', '🥉'][rank]}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// BACKGROUND
// ═══════════════════════════════════════════════════════════
function PrismBackground() {
  return (
    <>
      <style>{`
        @keyframes prism-glow {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50%      { opacity: 0.7;  transform: scale(1.06); }
        }
        @keyframes fc2-pop-correct {
          0%   { transform: scale(0) rotate(-180deg); opacity: 0; }
          50%  { transform: scale(1.15) rotate(0deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes fc2-pop-wrong {
          0%   { transform: scale(0); opacity: 0; }
          40%  { transform: scale(1.15); opacity: 1; }
          55%  { transform: translateX(-4px); }
          70%  { transform: translateX(4px); }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes fc2-particle-burst {
          0%   { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--tx), var(--ty)) scale(0.2); opacity: 0; }
        }
        @keyframes fc2-fade { from { opacity: 0; transform: translateY(8px); } }
        .fc2-fade { animation: fc2-fade .25s ease-out; }
        @keyframes fc2-up { from { opacity: 0; transform: translateY(24px) scale(.92); } }
        @keyframes fc2-drop { 0% { opacity: 0; transform: translateY(-40px) scale(.6); } 70% { transform: translateY(5px) scale(1.06); } }
        @keyframes fc2-flip { from { opacity: 0; transform: perspective(600px) rotateY(90deg) scale(.8); } }
        @keyframes fc2-float { 50% { transform: translateY(-8px); } }
        @keyframes fc2-bump { 40% { transform: scale(1.4); } }
        @keyframes fc2-fall { to { transform: translateY(105vh) rotate(720deg); } }
        @keyframes fc2-banner { 0% { opacity: 0; transform: scale(.3); } 15%, 80% { opacity: 1; transform: scale(1); } 100% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .fc2-party { display: none; } }
        .fc2-up { animation: fc2-up .45s ease-out backwards; }
        .fc2-drop { animation: fc2-drop .6s ease-out backwards; }
        .fc2-flip { animation: fc2-flip .5s ease-out backwards; }
        .fc2-float { animation: fc2-float 3s ease-in-out infinite; }
        .fc2-bump { display: inline-block; animation: fc2-bump .45s ease-out; }
        button:not(:disabled) { transition: transform .15s, background-color .2s, border-color .2s; }
        button:not(:disabled):active { transform: scale(.94); }
        @media (prefers-reduced-motion: reduce) { [class*="fc2-"] { animation: none !important; } }
        .mazad-kora-scroll { scrollbar-width: thin; scrollbar-color: #10b981 rgba(0,0,0,0.28); }
      `}</style>
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute inset-0"
             style={{ background: `linear-gradient(160deg, ${T.bg0} 0%, ${T.bg1} 45%, ${T.bg2} 100%)` }} />
        <div className="absolute left-1/2 -translate-x-1/2"
             style={{
               top: '-30%', width: '80%', height: '80%',
               background: 'radial-gradient(ellipse at 50% 30%, rgba(16,185,129,0.28) 0%, transparent 55%)',
               filter: 'blur(60px)',
               animation: 'prism-glow 8s ease-in-out infinite',
             }} />
        <div className="absolute rounded-full"
             style={{
               width: 400, height: 400, bottom: '-20%', left: '-10%',
               background: 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, transparent 70%)',
               filter: 'blur(80px)',
             }} />
        <div className="absolute rounded-full"
             style={{
               width: 400, height: 400, top: '40%', right: '-10%',
               background: 'radial-gradient(circle, rgba(244,63,94,0.14) 0%, transparent 70%)',
               filter: 'blur(80px)',
             }} />
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════
// ClubDisplay
// ═══════════════════════════════════════════════════════════
function ClubDisplay({ club, size = 80, selected = false, showBadge = true }) {
  const [failedUrl, setFailedUrl] = useState(null);
  if (!club) return null;
  const url = logoSrc(club.logo);

  return (
    <div className="flex flex-col items-center w-full min-w-0">
      <div style={{ width: size, height: size }} className="relative flex items-center justify-center">
        {url && url !== failedUrl ? (
          <img
            src={url}
            alt={club.name}
            className="w-full h-full object-contain"
            style={{
              filter: selected
                ? `drop-shadow(0 0 24px ${club.colors?.primary || '#fbbf24'}cc)`
                : 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))',
            }}
            onError={() => setFailedUrl(url)}
          />
        ) : (
          <span className="font-black text-white/30" style={{ fontSize: size * 0.4 }}>
            {club.name?.[0]}
          </span>
        )}
      </div>
      {showBadge && (
        <div className="mt-2 px-2 py-0.5 rounded-md max-w-full text-center"
             style={{ background: '#0c0a09', border: `1.5px solid ${selected ? '#fde047' : '#fbbf24'}` }}>
          <span className="font-black" style={{ color: '#fde047', fontSize: 'clamp(8.5px, 1.6vw, 10.5px)' }}>
            {club.name}
          </span>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FUTCard
// ═══════════════════════════════════════════════════════════
const SHIELD = 'M 120 8 C 154 11, 188 18, 210 26 C 218 29, 224 38, 225 56 L 229 194 C 230 242, 202 282, 154 303 C 142 309, 131 313, 120 315 C 109 313, 98 309, 86 303 C 38 282, 10 242, 11 194 L 15 56 C 16 38, 22 29, 30 26 C 52 18, 86 11, 120 8 Z';

function FUTCard({ card, isRevealed = true, width = 76 }) {
  const [logoErr, setLogoErr] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setLogoErr(false);
    setImgErr(false);
  }, [card?.clubLogo, card?.id]);

  const showImage = isRevealed && card?.image && !imgErr;
  const displayName = isRevealed ? (card?.name || '---') : '؟؟؟';
  const displayClub = isRevealed ? (card?.club || '') : '؟؟؟';

  return (
    <div className="relative select-none shrink-0 pt-3" style={{ width }}>
      {card?.position && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 rounded-md whitespace-nowrap font-black"
             style={{
               padding: '2px 8px', background: '#0c0a09', border: '1.5px solid #fbbf24',
               color: '#fde047', fontSize: Math.max(8, width * 0.12),
             }}>
          {card.position}
        </div>
      )}

      <div className="relative w-full"
           style={{ aspectRatio: '240 / 326', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.75))' }}>
        <svg viewBox="0 0 240 326" className="w-full h-full absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id="futGoldFc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="22%" stopColor="#facc15" />
              <stop offset="50%" stopColor="#ca8a04" />
              <stop offset="76%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#713f12" />
            </linearGradient>
            <clipPath id="futShieldFc"><path d={SHIELD} /></clipPath>
          </defs>
          <path d={SHIELD} fill="url(#futGoldFc)" stroke="#fde047" strokeWidth="3" />
          <g clipPath="url(#futShieldFc)">
            <polygon points="120,8 226,84 144,106" fill="#fffbeb" opacity="0.32" />
            <polygon points="120,8 14,84 96,106" fill="#713f12" opacity="0.28" />
            <polygon points="10,195 120,150 230,198 120,315" fill="#fef08a" opacity="0.26" />
            <polygon points="120,106 230,84 230,195 120,150" fill="#854d0e" opacity="0.20" />
            <polygon points="120,106 10,84 10,195 120,150" fill="#ffffff" opacity="0.18" />
            <line x1="16" y1="28" x2="229" y2="194" stroke="#fffbeb" strokeWidth="1.5" opacity="0.42" />
            <line x1="224" y1="28" x2="11" y2="194" stroke="#713f12" strokeWidth="1.5" opacity="0.36" />
          </g>
        </svg>

        <div className="absolute inset-0 flex flex-col">
          <div className="relative flex-1 min-h-0 w-full flex items-end justify-center overflow-hidden" style={{ paddingTop: '8%' }}>
            {showImage ? (
              <img
                src={`${PUBLIC_URL}${card.image}`}
                alt={card.name}
                className="w-full h-full object-contain object-bottom"
                onError={() => setImgErr(true)}
              />
            ) : (
              <div className="rounded-full flex items-center justify-center font-black"
                   style={{
                     width: '52%', aspectRatio: '1', color: '#78350f',
                     background: 'rgba(120,53,15,0.2)', fontSize: Math.max(14, width * 0.4),
                   }}>
                ?
              </div>
            )}
          </div>

          <div className="shrink-0 w-full text-center z-10"
               style={{ padding: '4% 9% 7%', borderTop: '1.5px solid rgba(120,53,15,0.5)' }}>
            <p className="font-black leading-tight truncate" style={{ color: '#1c0f04', fontSize: Math.max(8, width * 0.14) }}>
              {displayName}
            </p>
            {displayClub && (
              <p className="font-black truncate" style={{ color: '#451a03', fontSize: Math.max(6, width * 0.1) }}>
                {displayClub}
              </p>
            )}
            <div className="flex items-center justify-center" style={{ minHeight: Math.max(10, width * 0.18) }}>
              {isRevealed && card?.clubLogo && !logoErr && (
                <img
                  src={logoSrc(card.clubLogo)}
                  alt={card.club}
                  className="object-contain"
                  style={{ height: Math.max(10, width * 0.2) }}
                  onError={() => setLogoErr(true)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════
// الملعب 3D + شاشة الهوية
// ═══════════════════════════════════════════════════════════
const LINE = 'rgba(255,255,255,0.45)';

function Pitch({ width = 'min(88vw, 420px)', glow }) {
  return (
    <div
      className="absolute left-1/2 top-1/2 rounded-2xl overflow-hidden"
      style={{
        width,
        aspectRatio: '500 / 700',
        transform: 'translate(-50%, -50%) perspective(1050px) rotateX(55deg)',
        background: 'repeating-linear-gradient(0deg,#15803d 0 40px,#166534 40px 80px)',
        boxShadow: glow
          ? 'inset 0 0 65px rgba(0,0,0,0.6), 0 0 25px 6px rgba(167,243,208,0.45), 0 0 90px 30px rgba(16,185,129,0.35)'
          : 'inset 0 0 65px rgba(0,0,0,0.65), 0 0 46px rgba(16,185,129,0.18)',
      }}
    >
      <svg viewBox="0 0 500 700" className="w-full h-full" fill="none" stroke={LINE} strokeWidth="3">
        <rect x="8" y="8" width="484" height="684" />
        <line x1="8" y1="350" x2="492" y2="350" />
        <circle cx="250" cy="350" r="70" />
        <rect x="115" y="8" width="270" height="132" />
        <rect x="185" y="8" width="130" height="47" />
        <path d="M195 140 A62 62 0 0 0 305 140" />
        <rect x="115" y="560" width="270" height="132" />
        <rect x="185" y="645" width="130" height="47" />
        <path d="M195 560 A62 62 0 0 1 305 560" />
      </svg>
    </div>
  );
}

function IdentityPitch({ mode, isAdmin, onMode, identity, setIdentity, takenColors, players, onSubmit, sent, cardWidth }) {
  const color = PLAYER_COLORS.find((c) => c.id === identity.color);
  const name = identity.name.trim();
  const ready = name && color && (mode !== 'teams' || identity.team);
  const accent = color?.hex || '#94a3b8';
  const update = (patch) => setIdentity({ ...identity, ...patch });
  const width = Math.round(cardWidth * 1.25);

  return (
    <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 7rem)' }}>
      <style>{`
        @keyframes fc2-shake {
          20% { transform: translateX(-7px) rotate(-3deg); }
          40% { transform: translateX(6px) rotate(2.5deg); }
          60% { transform: translateX(-4px) rotate(-1.5deg); }
          80% { transform: translateX(2px) rotate(.7deg); }
        }
        @keyframes fc2-ring { from { opacity: .9; transform: scale(.4); } to { opacity: 0; transform: scale(1.8); } }
        .fc2-shake { animation: fc2-shake .5s ease-in-out; }
        .fc2-ring { animation: fc2-ring .7s ease-out forwards; }
      `}</style>

      {/* سما الاستاد */}
      <div className="fixed inset-0 pointer-events-none"
           style={{ zIndex: -1, background: 'radial-gradient(ellipse at 15% 0%,rgba(255,255,255,.14),transparent 35%), radial-gradient(ellipse at 85% 0%,rgba(255,255,255,.14),transparent 35%), linear-gradient(#07130d,#020604)' }} />

      {/* الملعب المايل والكارت في نصه */}
      <div className="relative flex-1 flex items-center justify-center -mx-3 sm:-mx-6" style={{ minHeight: 'clamp(280px, 48vh, 520px)' }}>
        <div className="absolute rounded-full pointer-events-none"
             style={{ width: '90%', height: '70%', background: `radial-gradient(ellipse, rgba(167,243,208,.3), ${accent}26 45%, transparent 70%)`, filter: 'blur(40px)', animation: 'prism-glow 6s ease-in-out infinite' }} />
        <Pitch glow width="min(100vw, 70vh, 720px)" />
        <div className="relative -translate-y-[18%]">
          <div key={identity.color || 'none'} className="fc2-ring absolute left-1/2 bottom-0 rounded-full border-4 pointer-events-none"
               style={{ width: width * 1.4, height: width * 0.45, marginLeft: -width * 0.7, marginBottom: -width * 0.22, borderColor: accent }} />
          <div className="fc2-float">
            <div key={identity.avatar || 'none'} className="fc2-shake">
              <FUTCard width={width}
                card={{ id: identity.avatar || 'none', name: name || 'اسمك', image: identity.avatar, club: color?.name || '' }} />
            </div>
          </div>
        </div>
      </div>

      {/* لوحة التخصيص */}
      <div className="fc2-up relative w-full max-w-xl mx-auto rounded-3xl p-4 space-y-3 backdrop-blur-md"
           style={{
             background: `linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.04) 45%, ${accent}1f)`,
             backdropFilter: 'blur(22px) saturate(180%)', WebkitBackdropFilter: 'blur(22px) saturate(180%)',
             border: '1px solid rgba(255,255,255,.22)',
             boxShadow: `inset 0 1px 1px rgba(255,255,255,.55), inset 0 -10px 24px rgba(255,255,255,.06), 0 12px 40px rgba(0,0,0,.5), 0 0 30px ${accent}33`,
           }}>
        {isAdmin ? (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-black/30">
            {[['solo', '👤 فردي'], ['teams', '👥 فرق']].map(([id, label]) => (
              <button key={id} onClick={() => onMode(id)} aria-pressed={mode === id}
                className={`py-2 rounded-xl text-xs font-black ${mode === id ? 'bg-white/90 text-slate-900' : 'text-white/60'}`}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs font-black text-white/70">
            الطور: {mode === 'teams' ? '👥 فرق' : '👤 فردي'}
          </p>
        )}
        {mode === 'teams' && (
          <div className="fc2-up grid grid-cols-2 gap-2">
            {Object.entries(TEAMS).map(([id, t]) => (
              <button key={id} onClick={() => update({ team: id })} aria-pressed={identity.team === id}
                className="py-2 rounded-2xl border-2 text-white font-black text-sm"
                style={{ borderColor: identity.team === id ? t.hex : 'rgba(255,255,255,.12)', background: identity.team === id ? `${t.hex}66` : `${t.hex}1a` }}>
                {t.name}
                <span className="block text-[10px] text-white/70 truncate px-1">
                  {players.filter((p) => p.team === id).map((p) => p.name).join('، ') || 'فاضي'}
                </span>
              </button>
            ))}
          </div>
        )}
        <input value={identity.name} maxLength={20} placeholder="✏️ اكتب اسمك على الكارت" aria-label="اسمك"
          onChange={(e) => update({ name: e.target.value })}
          className="w-full px-4 py-3 rounded-2xl text-center bg-black/40 border border-white/10 text-white font-black text-base focus:outline-none focus:border-white/40" />

        <div>
          <p className="text-[11px] font-black text-white/50 text-center mb-1">اختار لاعبك</p>
          <div className="mazad-kora-scroll flex gap-2 overflow-x-auto p-1">
            {AVATARS.map((a) => {
              const mine = identity.avatar === a.image;
              return (
                <button key={a.id} onClick={() => update({ avatar: a.image })} aria-pressed={mine} aria-label={a.name}
                  className="relative shrink-0 w-16 h-20 rounded-2xl border-2 pt-1"
                  style={{ borderColor: mine ? accent : 'rgba(255,255,255,.08)', background: `linear-gradient(180deg,transparent,${mine ? accent : '#ffffff'}${mine ? '66' : '14'})` }}>
                  <img src={`${PUBLIC_URL}${a.image}`} alt="" className="w-full h-full object-contain object-bottom" />
                  {mine && <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-white text-black text-[10px] font-black flex items-center justify-center">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-black text-white/50 text-center mb-1">لونك: <span style={{ color: accent }}>{color?.name || '—'}</span></p>
          <div className="grid grid-cols-8 gap-1.5 rounded-2xl bg-black/40 p-2">
            {PLAYER_COLORS.map((c) => (
              <button key={c.id} disabled={takenColors.has(c.id)} onClick={() => update({ color: c.id })}
                aria-pressed={identity.color === c.id} aria-label={c.name}
                className="aspect-square w-full max-w-[40px] mx-auto rounded-full font-black text-black disabled:opacity-20"
                style={{ background: c.hex, boxShadow: identity.color === c.id ? `0 0 0 2px #020617, 0 0 0 4px ${c.hex}` : 'none' }}>
                {identity.color === c.id ? '✓' : ''}
              </button>
            ))}
          </div>
        </div>

        <button onClick={onSubmit} disabled={!ready || sent}
          className="w-full py-3.5 rounded-2xl font-black text-base disabled:opacity-40"
          style={{ background: `linear-gradient(135deg, ${accent}, ${accent}bb)`, color: '#0a0e1a', boxShadow: ready ? `0 6px 24px ${accent}66` : 'none' }}>
          {sent ? 'جاهز، مستني الباقي...' : ready ? '⚽ انزل الملعب' : 'اكتب اسمك واختار لون'}
        </button>

        <div className="flex flex-wrap justify-center gap-2">
          {players.map((p) => (
            <span key={p.socketId} className="px-2 py-1 rounded-full text-[11px] font-black text-white bg-white/5 border"
                  style={{ borderColor: p.color?.hex || T.border }}>
              {p.name} {p.color ? '✓' : '…'}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Shell + TopBar (برّه الكومبوننت عشان مفيش flicker)
// ═══════════════════════════════════════════════════════════
function Shell({ children }) {
  return (
    <>
      <PrismBackground />
      <div className="mazad-kora-scroll fixed inset-0 z-40 overflow-y-auto"
           style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}>
        <div className="relative z-10 min-h-full py-4 px-3 sm:px-6">{children}</div>
      </div>
    </>
  );
}

function TopBar({ title, subtitle, roomCode, onExit }) {
  const [muted, setMuted] = useState(sfx.muted);
  const [showRules, setShowRules] = useState(false);
  const toggle = () => {
    sfx.muted = !muted;
    localStorage.setItem('fc2_muted', sfx.muted ? '1' : '0');
    setMuted(sfx.muted);
  };
  return (
    <div className="mb-4">
    <div className="flex justify-between items-center gap-2 mb-2">
      <button onClick={() => window.confirm('متأكد إنك عايز تخرج من اللعبة؟') && onExit()}
        className="shrink-0 px-3 py-1.5 rounded-full font-black text-[11px] text-rose-200 bg-rose-600/20 border border-rose-500/60">
        🚪 خروج
      </button>
      <div className="text-center min-w-0">
        {subtitle && <p className="text-[9px] font-black" style={{ color: T.emerald }}>{subtitle}</p>}
        <p className="text-sm font-black text-white">{title}</p>
      </div>
      <div className="px-3 py-1.5 rounded-lg text-center" style={{ color: T.emerald, border: `1px solid ${T.emerald}55` }}>
        <p className="text-[8px] font-black">غرفة</p>
        <p className="text-[11px] font-mono font-black">{roomCode}</p>
      </div>
    </div>
      <div className="flex justify-center gap-2">
        <button onClick={() => setShowRules(true)} className="px-4 py-1.5 rounded-full text-[11px] font-black text-emerald-200 bg-emerald-500/15 border border-emerald-400/40">
          📖 قواعد اللعبة
        </button>
        <button onClick={toggle} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} className="px-3 py-1.5 rounded-full bg-white/5">
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
      <RulesModal gameId="footballClubs" open={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// الكارت والخانات
// ═══════════════════════════════════════════════════════════
function buildCardData(guessStr) {
  const norm = (s) => String(s || '').trim().toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, '');
  const q = norm(guessStr);
  if (!q) return null;

  const names = (p) => [p.name, ...(p.aliases || [])].map(norm);
  const player =
    PLAYERS.find((p) => names(p).includes(q)) ||
    PLAYERS.find((p) => names(p).some((n) => n.includes(q) || q.includes(n)));
  if (!player) return null;

  let club = null;
  for (let i = player.clubs.length - 1; i >= 0 && !club; i--) {
    club = CLUBS.find((c) => c.id === player.clubs[i]);
  }

  return {
    id: player.name,
    name: player.name,
    image: player.image || null,
    position: player.position || '',
    club: club?.name || '',
    clubLogo: club?.logo || '',
  };
}

function CardSlot({ data, width }) {
  if (data) return <div key={data.id} className="fc2-flip shrink-0"><FUTCard card={data} width={width} /></div>;
  return (
    <div className="shrink-0 mt-3 rounded-xl flex items-center justify-center border border-dashed border-white/15 text-3xl font-black text-white/15"
         style={{ width, height: width * 326 / 240 }}>?</div>
  );
}

function AnswerCell({ correct, revealed }) {
  const color = correct ? T.emerald : T.coral;
  return (
    <div className="h-12 sm:h-14 rounded-lg border flex items-center justify-center relative overflow-hidden transition-colors duration-300"
         style={{
           background: revealed ? `${color}2e` : 'rgba(0,0,0,0.25)',
           borderColor: revealed ? color : T.border,
           boxShadow: revealed ? `0 0 20px ${color}59` : 'none',
         }}>
      {!revealed && <span className="text-white/10 text-base font-black">?</span>}
      {revealed && (
        <>
          <span className="text-2xl font-black" style={{
            color,
            animation: `${correct ? 'fc2-pop-correct' : 'fc2-pop-wrong'} .6s ease-out forwards`,
          }}>
            {correct ? '✓' : '✕'}
          </span>
          {correct && [0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className="absolute w-1 h-1 rounded-full pointer-events-none" style={{
              background: color,
              '--tx': `${Math.cos((i / 7) * Math.PI * 2) * 30}px`,
              '--ty': `${Math.sin((i / 7) * Math.PI * 2) * 30}px`,
              animation: 'fc2-particle-burst .75s ease-out forwards',
            }} />
          ))}
        </>
      )}
    </div>
  );
}

function ClubCells({ clubs, cells, revealed, pIdx }) {
  return (
    <div className="grid gap-1 w-full" style={{ gridTemplateColumns: `repeat(${clubs.length}, minmax(0, 1fr))` }} dir="rtl">
      {clubs.map((club, i) => (
        <div key={club.id} className="flex flex-col items-center gap-1 min-w-0">
          <img src={logoSrc(club.logo)} alt={club.name} title={club.name} className="w-6 h-6 object-contain" />
          <div className="w-full">
            <AnswerCell correct={!!cells?.[i]?.correct} revealed={!!revealed[`${pIdx}-${i}`]} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Titles({ players }) {
  const list = [
    ['hat', '👑 ملك الهاتريك'],
    ['expert', '🧠 الخبير'],
    ['zero', '🥚 الصفري'],
  ].map(([key, label]) => {
    const best = Math.max(...players.map((p) => p.stats?.[key] || 0));
    const names = players.filter((p) => best && p.stats?.[key] === best).map((p) => p.name).join(' و ');
    return names && { label, names, best };
  }).filter(Boolean);
  return (
    <div className="grid sm:grid-cols-3 gap-2 my-3">
      {list.map((t, i) => (
        <div key={t.label} className="fc2-up rounded-xl p-3 bg-white/5 border border-amber-400/40" style={{ animationDelay: `${1.5 + i * 0.3}s` }}>
          <p className="text-sm font-black text-amber-300">{t.label}</p>
          <p className="text-base font-black text-white truncate">{t.names}</p>
          <p className="text-[10px] text-white/50">{t.best} جولة</p>
        </div>
      ))}
    </div>
  );
}

const TEAMS = {
  a: { name: 'الفريق الأحمر', hex: '#ef4444', dot: '🔴' },
  b: { name: 'الفريق الأزرق', hex: '#3b82f6', dot: '🔵' },
};

// pending = نقط الجولة اللي لسه ما اتكشفتش
function TeamScores({ state, pending = [] }) {
  if (state.mode !== 'teams') return null;
  return (
    <div className="grid grid-cols-2 gap-2 max-w-md mx-auto mb-3">
      {Object.entries(TEAMS).map(([id, t]) => {
        const hidden = pending.reduce((sum, r) => sum + (state.players.find((p) => p.socketId === r.socketId)?.team === id ? r.roundPoints : 0), 0);
        const score = (state.teamScores?.[id] || 0) - hidden;
        return (
          <div key={id} className="rounded-2xl px-3 py-2 flex items-center justify-between" style={{ background: `${t.hex}26`, border: `1px solid ${t.hex}` }}>
            <span className="text-xs font-black text-white truncate">{t.dot} {t.name}</span>
            <span key={score} className="fc2-bump text-2xl font-black text-white">{score}</span>
          </div>
        );
      })}
    </div>
  );
}

function ResultCard({ player, index, isMe, result, clubs, revealed, showScore, cardWidth }) {
  const color = player.color?.hex || '#666';
  const points = result?.roundPoints || 0;
  const perfect = showScore && !!result?.cells.every((c) => c.correct);
  const edge = perfect ? T.gold : color;

  return (
    <div className="fc2-up rounded-2xl overflow-hidden min-w-0 transition-shadow duration-500"
         style={{
           animationDelay: `${index * 120}ms`,
           background: `linear-gradient(160deg, ${color}26, rgba(10,14,26,0.92) 55%)`,
           border: `1px solid ${edge}80`,
           boxShadow: perfect ? `0 0 30px ${T.gold}66` : 'none',
         }}>
      <div className="flex items-center justify-between gap-2 px-3 py-2" style={{ borderBottom: `2px solid ${edge}` }}>
        <p className="truncate text-sm font-black text-white">
          {TEAMS[player.team]?.dot} {player.name}{isMe && <span className="text-white/50"> (أنت)</span>}
        </p>
        <span className="shrink-0 h-8 min-w-[2.75rem] px-2 rounded-lg flex items-center justify-center text-lg font-black"
              style={{ background: showScore ? (points > 0 ? T.emerald : T.coral) : 'rgba(255,255,255,0.08)', color: '#fff' }}>
          {showScore ? <span className="fc2-bump">{result?.doubled && '⚡'}<bdi dir="ltr">{points > 0 ? '+' : ''}{points}</bdi></span> : '؟'}
        </span>
      </div>

      <div className="flex items-center gap-3 p-3" dir="rtl">
        <CardSlot data={buildCardData(player.guess)} width={cardWidth} />
        <div className="flex-1 min-w-0 space-y-3">
          <p className="truncate text-center text-xs font-black text-white/80 rounded-lg bg-black/30 px-2 py-1.5">
            {player.guess || 'ما جاوبش'}
          </p>
          <ClubCells clubs={clubs} cells={result?.cells} revealed={revealed} pIdx={index} />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Countdown + LiveBoard
// ═══════════════════════════════════════════════════════════
function Countdown({ deadline, durationMs, tick: withTick }) {
  const [left, setLeft] = useState(durationMs || 0);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => setLeft(Math.max(0, deadline - Date.now()));
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [deadline]);
  const pct = durationMs ? (left / durationMs) * 100 : 0;
  const danger = left < 5000;
  const secs = Math.ceil(left / 1000);
  useEffect(() => {
    if (withTick && secs > 0 && secs <= 5) sfx.tick();
  }, [withTick, secs]);
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="h-1 rounded-full overflow-hidden bg-white/5">
        <div className="h-full rounded-full"
             style={{ width: `${pct}%`, background: danger ? T.coral : `linear-gradient(90deg, ${T.emerald}, ${T.sky})` }} />
      </div>
      <div className={`text-center text-[10px] mt-1 font-black flex items-center justify-center gap-1 ${danger ? 'text-rose-400 animate-pulse' : 'text-white/40'}`}>
        <FaClock className="text-[8px]" /> {Math.ceil(left / 1000)}s
      </div>
    </div>
  );
}

function LiveBoard({ players, scores }) {
  const [open, setOpen] = useState(false);
  const sorted = players
    .map((p, i) => ({ ...p, displayScore: scores[i] ?? p.score }))
    .sort((a, b) => b.displayScore - a.displayScore);

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="الترتيب"
        className="fixed left-2 bottom-24 z-40 w-11 h-11 rounded-full text-xl bg-slate-900 border border-emerald-500/60 shadow-lg">
        🏆
      </button>
      {open && <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />}
      <aside className={`fixed top-0 left-0 bottom-0 z-40 w-60 max-w-[80vw] p-3 overflow-y-auto border-r border-white/10 transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full invisible'}`}
             style={{ background: T.bg1 }} dir="rtl">
        <div className="flex justify-between items-center mb-3">
          <p className="font-black text-white">الترتيب</p>
          <button onClick={() => setOpen(false)} aria-label="إغلاق" className="w-8 h-8 rounded-full bg-white/5 text-white">✕</button>
        </div>
        <LayoutGroup>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {sorted.map((p, idx) => (
                <motion.div key={p.socketId} layout="position"
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: `${p.color?.hex || '#666'}1f`, border: `1px solid ${p.color?.hex || '#666'}60` }}>
                  <span className="text-xs font-black text-white/40">{idx + 1}</span>
                  <span className="flex-1 truncate text-sm font-black text-white">{p.name}</span>
                  <span key={p.displayScore} className="fc2-bump text-lg font-black" style={{ color: p.color?.hex }}>{p.displayScore}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </LayoutGroup>
      </aside>
    </>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export default function FootballClubsRound({
  socket, roomCode, playerName, isAdmin, onGameEnd,
}) {
  const [state, setState] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const [identity, setIdentity] = useState({ name: playerName || '', color: null, avatar: null, team: null });
  const [category, setCategory] = useState(null);
  const [selectedClub, setSelectedClub] = useState(null);
  const [guess, setGuess] = useState('');
  const [useDouble, setUseDouble] = useState(false);
  const [guessSuggestOpen, setGuessSuggestOpen] = useState(false);

  const [revealedCells, setRevealedCells] = useState({});
  const [revealedScores, setRevealedScores] = useState({});
  const screenW = useScreenWidth();

  const myIdx = state?.players?.findIndex(p => p.socketId === socket.id) ?? -1;
  const me = myIdx !== -1 ? state.players[myIdx] : null;

  const onGameEndRef = useRef(onGameEnd);
  useEffect(() => { onGameEndRef.current = onGameEnd; }, [onGameEnd]);

  useEffect(() => {
    const onState = (s) => setState(s);
    const onResults = (r) => setResults(r);
    const onError = (e) => {
      setError(e?.message || 'خطأ');
      setTimeout(() => setError(null), 2500);
    };
    const onStopped = () => onGameEndRef.current?.();

    socket.on('fc2_state', onState);
    socket.on('fc2_results', onResults);
    socket.on('fc2_error', onError);
    socket.on('fc2_stopped', onStopped);
    if (isAdmin) socket.emit('fc2_start', { roomCode });

    return () => {
      socket.off('fc2_state', onState);
      socket.off('fc2_results', onResults);
      socket.off('fc2_error', onError);
      socket.off('fc2_stopped', onStopped);
    };
  }, [socket, roomCode, isAdmin]);

  // إعادة المحاولة لو الحالة لسه ما وصلتش
  useEffect(() => {
    if (state) return;
    const timers = [800, 1800, 3500, 6000].map((delay) => setTimeout(() => {
      socket.emit('fc2_request_state', { roomCode });
      if (isAdmin) socket.emit('fc2_start', { roomCode });
    }, delay));
    return () => timers.forEach(clearTimeout);
  }, [state, socket, roomCode, isAdmin]);

  useEffect(() => {
    if (state?.phase !== 'results') {
      setResults(null);
      setRevealedCells({});
      setRevealedScores({});
    }
    if (state?.phase !== 'club-select') {
      setCategory(null);
      setSelectedClub(null);
    }
    if (state?.phase === 'guessing') {
      setGuess('');
      setGuessSuggestOpen(false);
      setUseDouble(false);
    }
    if (state?.phase === 'surprise') sfx.fanfare();
  }, [state?.phase]);

  useEffect(() => {
    window.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
  }, []);

  useEffect(() => {
    if (state?.phase === 'guessing') sfx.whistle();
  }, [state?.phase, state?.round, state?.totalRounds]);

  const matchDone = Object.keys(revealedScores).length > 0 && !!state?.matchOver;
  useEffect(() => { if (matchDone) sfx.fanfare(); }, [matchDone]);

  // كشف نادي نادي عند الكل في نفس اللحظة
  useEffect(() => {
    if (!results) return;
    const timers = [];
    const clubCount = results.results[0]?.cells.length || 0;
    for (let c = 0; c < clubCount; c++) {
      timers.push(setTimeout(() => {
        setRevealedCells(prev => {
          const next = { ...prev };
          results.results.forEach((_, p) => { next[`${p}-${c}`] = true; });
          return next;
        });
        if (results.results.some((x) => x.cells[c]?.correct)) sfx.cheer();
        else sfx.ooh();
      }, 600 + c * 1800));
    }
    timers.push(setTimeout(() => {
      setRevealedScores(Object.fromEntries(results.results.map((_, p) => [p, true])));
      if (results.results.some((x) => x.cells.every((c) => c.correct))) sfx.fanfare();
    }, 600 + clubCount * 1800));
    return () => timers.forEach(clearTimeout);
  }, [results]);

  const submitIdentity = () => {
    if (!identity.name.trim() || !identity.color) return;
    socket.emit('fc2_set_identity', {
      roomCode, name: identity.name.trim(), color: identity.color, avatar: identity.avatar, team: identity.team,
    });
  };

  const pickCategory = (catId) => {
    setCategory(catId);
    setSelectedClub(null);
    socket.emit('fc2_set_category', { roomCode, categoryId: catId });
  };

  const confirmClub = () => {
    if (selectedClub) socket.emit('fc2_set_club', { roomCode, clubId: selectedClub });
  };

  const submitGuess = () => {
    if (!guess.trim() || !me || me.submitted || me.used?.includes(buildCardData(guess)?.name)) return;
    socket.emit('fc2_submit_guess', { roomCode, guess: guess.trim(), double: useDouble });
    setGuessSuggestOpen(false);
  };

  const requestRematch = () => socket.emit('fc2_rematch', { roomCode });

  const handleExit = () => {
    socket.emit('fc2_leave', { roomCode });
    onGameEnd?.();
  };

  const errorBox = error && <p className="mb-3 text-center text-xs font-black text-rose-300">{error}</p>;

  if (!state) {
    return (
      <Shell>
        <div className="min-h-[80vh] flex items-center justify-center text-7xl animate-bounce">⚽</div>
      </Shell>
    );
  }

  // ─────────── IDENTITY ───────────
  if (state.phase === 'identity') {
    const takenColors = new Set(state.players.filter(p => p.socketId !== socket.id && p.color).map(p => p.color.id));
    const sent = me?.color?.id === identity.color && me?.name === identity.name.trim()
      && (me?.avatar || null) === identity.avatar && (me?.team || null) === identity.team;

    return (
      <Shell>
        <div className="max-w-3xl mx-auto">
          <TopBar roomCode={roomCode} onExit={handleExit} title="جهّز كارتك" />
          {state.deadline && <div className="mb-3"><Countdown deadline={state.deadline} durationMs={state.durationMs} /></div>}
          {errorBox}
          <IdentityPitch mode={state.mode} isAdmin={isAdmin} onMode={(mode) => socket.emit('fc2_set_mode', { roomCode, mode })}
            identity={identity} setIdentity={setIdentity} takenColors={takenColors}
            players={state.players} onSubmit={submitIdentity} sent={sent} cardWidth={screenW < 640 ? 104 : 136} />
        </div>
      </Shell>
    );
  }

  if (state.phase === 'surprise') {
    const info = {
      double: 'كل النقط دبل',
      random: 'اللعبة هي اللي هتختار الأندية',
      speed: '15 ثانية بس للتخمين',
    }[state.surprise];
    return (
      <Shell>
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center px-4 bg-black/60 backdrop-blur-sm">
          <div style={{ animation: 'fc2-drop .8s ease-out backwards' }}>
            <p className="fc2-float text-4xl sm:text-6xl font-black text-transparent bg-clip-text py-2"
               style={{ backgroundImage: 'linear-gradient(90deg,#f43f5e,#fbbf24,#38bdf8,#a855f7)' }}>
              الجولة العشوائية
            </p>
          </div>
          <p className="fc2-up mt-4 text-xl font-black text-white" style={{ animationDelay: '.9s' }}>{info}</p>
        </div>
      </Shell>
    );
  }

  // ─────────── CLUB SELECT ───────────
  if (state.phase === 'club-select') {
    const categoryData = CLUB_CATEGORIES.find(c => c.id === category);
    const availableClubs = categoryData
      ? categoryData.clubs.map(id => CLUBS.find(c => c.id === id)).filter(Boolean)
          .map(c => ({ ...c, logo: state.clubLogos?.[c.id] || c.logo }))
      : [];
    const takenClubIds = new Set(state.players.filter(p => p.socketId !== socket.id && p.club).map(p => p.club.id));
    const selectedClubObj = selectedClub ? CLUBS.find(c => c.id === selectedClub) : null;

    const backToCategories = () => {
      setCategory(null);
      setSelectedClub(null);
      socket.emit('fc2_set_category', { roomCode, categoryId: null });
    };

    return (
      <Shell>
        <div className="max-w-3xl mx-auto">
          <TopBar roomCode={roomCode} onExit={handleExit} subtitle={`الجولة ${state.round}`} title="اختر ناديك" />
          <LiveBoard players={state.players} scores={state.players.map(p => p.score)} />
          <TeamScores state={state} />
          {state.deadline && <div className="mb-4"><Countdown deadline={state.deadline} durationMs={state.durationMs} /></div>}
          {errorBox}

          {!state.pickers.includes(socket.id) ? (
            <div className="fc2-up rounded-2xl p-6 text-center bg-white/5 border border-white/10">
              <p className="fc2-float text-5xl mb-3">⏳</p>
              <p className="text-lg font-black text-white">دورك في الاختيار جاي</p>
              <p className="text-xs font-black text-white/60 mt-1 mb-4">الجولة دي بيختاروا:</p>
              <div className="flex flex-wrap justify-center gap-3">
                {state.players.filter(p => state.pickers.includes(p.socketId)).map(p => (
                  <div key={p.socketId} className="w-24 flex flex-col items-center gap-1">
                    {p.club ? <ClubDisplay club={p.club} size={52} /> : <span className="h-12 text-3xl animate-pulse">🤔</span>}
                    <span className="max-w-full truncate text-xs font-black" style={{ color: p.color?.hex }}>{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : me?.club ? (
            <div className="fc2-fade rounded-2xl p-6 text-center bg-white/5 flex flex-col items-center gap-3"
                 style={{ border: `1px solid ${me.color?.hex}80` }}>
              <ClubDisplay club={me.club} size={96} />
              <p className="text-lg font-black text-white">اخترت {me.club.name}</p>
              <p className="text-xs font-black animate-pulse" style={{ color: T.emerald }}>
                بانتظار الباقي ({state.players.filter(p => p.club).length}/{state.pickers.length})
              </p>
            </div>
          ) : (
            <div key={category || 'cats'} className="fc2-fade">
              {!categoryData ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {CLUB_CATEGORIES.map((cat, i) => (
                    <button key={cat.id} onClick={() => pickCategory(cat.id)}
                      style={{ animationDelay: `${i * 60}ms` }}
                      className="fc2-up rounded-2xl p-4 flex flex-col items-center gap-2 bg-white/5 border border-white/10 transition-colors hover:bg-white/10 active:bg-emerald-500/20">
                      {cat.logo ? (
                        <img src={logoSrc(cat.logo)} alt="" className="w-14 h-14 object-contain" />
                      ) : (
                        <span className="text-4xl">{cat.flag}</span>
                      )}
                      <span className="text-sm font-black text-white">{cat.name}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <button onClick={backToCategories}
                    className="w-full mb-3 px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 bg-sky-500/10 border border-sky-400/40">
                    <span className="text-xs font-black text-sky-300">↩ رجوع للدوريات</span>
                    <span className="text-sm font-black text-white truncate">{categoryData.name}</span>
                  </button>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-4">
                    {availableClubs.map((club, i) => (
                      <button key={club.id} disabled={takenClubIds.has(club.id)} onClick={() => setSelectedClub(club.id)}
                        style={{ animationDelay: `${i * 45}ms` }}
                        className={`fc2-drop min-w-0 flex justify-center rounded-2xl p-1 py-2 border-2 transition-colors disabled:opacity-20 ${selectedClub === club.id ? 'border-emerald-400 bg-emerald-400/10' : 'border-transparent'}`}>
                        <ClubDisplay club={club} size={screenW < 400 ? 60 : 82} selected={selectedClub === club.id} />
                      </button>
                    ))}
                  </div>
                  <button onClick={confirmClub} disabled={!selectedClubObj}
                    className="sticky bottom-2 w-full mt-4 py-3.5 rounded-xl font-black text-white bg-emerald-600 disabled:bg-slate-700 disabled:text-white/40">
                    {selectedClubObj ? `تأكيد ${selectedClubObj.name}` : 'اختار ناديك'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </Shell>
    );
  }

  // ─────────── GUESSING / RESULTS ───────────
  if (state.phase === 'guessing' || state.phase === 'results') {
    const isResults = state.phase === 'results';
    const suggestions = guess.trim().length >= 2 ? searchPlayers(guess) : [];
    const showList = guessSuggestOpen && suggestions.length > 0 && !suggestions.some(p => p.name === guess);
    const liveScores = state.players.map((p, i) => {
      const r = isResults && results?.results?.find(x => x.socketId === p.socketId);
      if (!r) return p.score;
      return revealedScores[i] ? r.totalScore : r.oldScore;
    });
    const cardW = screenW < 360 ? 84 : screenW < 640 ? 96 : 112;
    const myColor = me?.color?.hex || T.emerald;
    const shownClub = state.clubs.reduce((last, _, i) => (revealedCells[`0-${i}`] ? i : last), -1);
    const revealDone = Object.keys(revealedScores).length > 0;
    const voted = state.rematchVotes?.includes(socket.id);
    const ranking = [...state.players].sort((a, b) => b.score - a.score);
    const { a = 0, b = 0 } = state.teamScores || {};
    const champions = state.mode === 'teams'
      ? (a === b ? 'تعادل الفريقين' : TEAMS[a > b ? 'a' : 'b'].name)
      : ranking.filter(p => p.score === ranking[0]?.score).map(p => p.name).join(' و ');

    return (
      <Shell>
        <div className="max-w-3xl mx-auto">
          <TopBar roomCode={roomCode} onExit={handleExit} subtitle={`الجولة ${state.round}`}
            title={isResults ? 'النتيجة' : state.surprise === 'double' ? 'مفاجأة: النقط دبل' : `خمّن اللاعب (${state.players.filter(p => p.submitted).length}/${state.players.length})`} />
          <LiveBoard players={state.players} scores={liveScores} />
          <TeamScores state={state} pending={isResults && !revealDone ? results?.results : []} />
          {errorBox}

          <div className="grid gap-2 mb-4" style={{ gridTemplateColumns: `repeat(${state.clubs.length}, minmax(0, 1fr))` }} dir="rtl">
            {state.clubs.map((club, i) => {
              const active = isResults && !revealDone && i === shownClub;
              const waiting = isResults && i > shownClub;
              return (
                <div key={club.id}
                     style={{ animationDelay: `${i * 180}ms` }}
                     className={`fc2-drop flex justify-center rounded-xl py-2 transition-all duration-500 ${active ? 'bg-amber-300/10 scale-105' : ''} ${waiting ? 'opacity-30' : ''}`}>
                  <ClubDisplay club={club} size={screenW < 640 ? 56 : 72} selected={active} />
                </div>
              );
            })}
          </div>

          {!isResults && state.deadline && (
            <div className="mb-3"><Countdown tick deadline={state.deadline} durationMs={state.durationMs} /></div>
          )}

          {/* وقت التخمين: المستطيل بتاعك انت بس */}
          {!isResults && me && (
            <div className="fc2-up max-w-xl mx-auto rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-3 bg-white/5 relative z-20"
                 style={{ border: `1.5px solid ${myColor}80` }} dir="rtl">
              <CardSlot data={buildCardData(guess)} width={cardW} />
              <div className="flex-1 w-full min-w-0 space-y-3">
                {me.submitted ? (
                  <p className="text-center text-xs font-black" style={{ color: T.emerald }}>إجابتك اتبعتت، مستني الباقي...</p>
                ) : (
                  <div className="relative">
                    <div className="flex gap-2">
                      <input value={guess} autoFocus placeholder="اسم اللاعب..."
                        onChange={e => { setGuess(e.target.value); setGuessSuggestOpen(true); }}
                        onBlur={() => setTimeout(() => setGuessSuggestOpen(false), 150)}
                        onKeyDown={e => { if (e.key === 'Enter') submitGuess(); }}
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/30 border text-white font-black text-base focus:outline-none"
                        style={{ borderColor: guess ? myColor : T.border }} />
                      <button onClick={submitGuess} disabled={!guess.trim() || me.used?.includes(buildCardData(guess)?.name)}
                        className="shrink-0 px-4 rounded-lg font-black text-xs text-white disabled:opacity-30"
                        style={{ background: myColor }}>إرسال</button>
                    </div>
                    {me.used?.includes(buildCardData(guess)?.name) && (
                      <p className="mt-1 text-[11px] font-black text-rose-300">اللاعب ده قلته قبل كده</p>
                    )}
                    {!me.doubleUsed && (
                      <button type="button" onClick={() => setUseDouble(!useDouble)} aria-pressed={useDouble}
                        className={`mt-2 w-full py-2 rounded-lg text-xs font-black border-2 ${useDouble ? 'bg-amber-400 border-amber-200 text-black' : 'border-amber-400/50 text-amber-300'}`}>
                        ⚡ كارت الدبل {useDouble ? 'متفعّل' : '(مرة واحدة)'}: صح يتضاعف، غلط -1
                      </button>
                    )}
                    {showList && (
                      <div className="absolute z-30 mt-1 w-full max-h-44 overflow-y-auto rounded-lg border border-white/10" style={{ background: T.bg1 }}>
                        {suggestions.map(p => (
                          <button key={p.name} type="button" disabled={me.used?.includes(p.name)}
                            onMouseDown={e => { e.preventDefault(); setGuess(p.name); setGuessSuggestOpen(false); }}
                            className="w-full px-3 py-2 text-right text-xs font-black text-white hover:bg-white/5 disabled:opacity-40 disabled:line-through disabled:decoration-white/50">
                            {p.name}{me.used?.includes(p.name) && <span className="float-left text-[9px]">اتقال قبل كده</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <ClubCells clubs={state.clubs} revealed={{}} pIdx={myIdx} />
              </div>
            </div>
          )}

          {!isResults && (
            <div className="flex flex-wrap justify-center gap-2 mt-3">
              {state.players.filter((_, i) => i !== myIdx).map(p => (
                <span key={p.socketId} className="px-2 py-1 rounded-full text-[11px] font-black text-white bg-white/5"
                      style={{ border: `1px solid ${p.color?.hex}60` }}>
                  {p.name} {p.submitted ? '✓ جاهز' : '… بيفكر'}
                </span>
              ))}
            </div>
          )}

          {/* الكشف: الكل */}
          {isResults && revealDone && results && (matchDone ? (
            <div className="fc2-up text-center mb-4">
              <h2 className="text-2xl font-black mb-3" style={{ color: T.gold }}>البطل: {champions}</h2>
              <Podium sorted={ranking} screenW={screenW} />
              <Titles players={state.players} />
              <Party title="🏆" names={champions} />
            </div>
          ) : (
            <>
              <PitchLineup players={state.players} results={results.results} cardWidth={screenW < 640 ? 64 : 84} />
              {results.results.some(x => x.cells.every(c => c.correct)) && (
                <Party title="هاتريك!" names={results.results.filter(x => x.cells.every(c => c.correct)).map(x => x.playerName).join(' و ')} />
              )}
            </>
          ))}

          {isResults && (
            <div className="grid sm:grid-cols-2 gap-3">
              {state.players.map((p, i) => (
                <ResultCard key={p.socketId} player={p} index={i} isMe={i === myIdx}
                  result={results?.results?.find(x => x.socketId === p.socketId)} clubs={state.clubs} revealed={revealedCells}
                  showScore={!!revealedScores[i]} cardWidth={screenW < 360 ? 76 : screenW < 640 ? 92 : 100} />
              ))}
            </div>
          )}

          {isAdmin && isResults && revealDone && !state.matchOver && (
            <button onClick={() => window.confirm('تنهي المنافسة؟') && socket.emit('fc2_end_match', { roomCode })}
              className="block w-full max-w-md mx-auto mt-4 py-3 rounded-xl font-black text-sm text-amber-300 border border-amber-400/50">
              🏁 إنهاء المنافسة
            </button>
          )}
          {isResults && (revealDone || !results) && (
            <button onClick={requestRematch} disabled={voted}
              className="fc2-up w-full max-w-md mx-auto mt-4 py-3.5 rounded-xl font-black flex items-center justify-center gap-2 text-white bg-emerald-600 disabled:bg-white/5 disabled:text-white/50">
              <FaRedo className="text-xs" />
              {voted ? `بانتظار الباقي (${state.rematchVotes.length}/${state.players.length})` : matchDone ? 'ماتش جديد' : 'الجولة التالية'}
            </button>
          )}
        </div>
      </Shell>
    );
  }

  return null;
}