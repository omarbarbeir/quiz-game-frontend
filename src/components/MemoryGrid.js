import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RulesModal from './RulesModal';

// ═══════════════════════════════════════════════════════════════
// 🎨 Theme — "صندوق ألعاب": كاكاو غامق دافي + ضهر كروت غروب (مرجاني/دهبي)
//             + وش عاجي + نعناعي للتطابق
// ═══════════════════════════════════════════════════════════════
const C = {
  bg0: '#140D0A',        // كاكاو غامق جدًا
  bg1: '#1E140F',
  border: '#3B2A20',     // حدود دافية
  red: '#FF4D5E',        // أخطاء / إعادة تعيين
  green: '#3DF5A6',      // نعناعي — تطابق / نجاح
  amber: '#F5B942',      // دهبي — الدور / الفائز
  purple: '#2DD4BF',     // تيل — "أنا" واللون الأساسي (الاسم قديم، اللون بقى تيل)
  blue: '#7DC4E8',       // سماوي — الوقت
  pink: '#FF6B4A',       // مرجاني — شارة العنوان والاختيار
  ivory: '#F3EAD7',
  text: '#F6EFE2',       // عاجي دافي
  textDim: '#C9B9A3',
  textMuted: '#8C7B68',
};

const SUNSET = 'linear-gradient(145deg, #FF6B4A 0%, #FF9A4D 55%, #F5B942 100%)';

const THEME_LIST = [
  { id: 'animals', name: 'حيوانات', emoji: '🐶' },
  { id: 'fruits', name: 'فواكه', emoji: '🍎' },
  { id: 'vehicles', name: 'عربيات', emoji: '🚗' },
  { id: 'landmarks', name: 'معالم', emoji: '🗽' },
  { id: 'nature', name: 'طبيعة', emoji: '🌳' },
  { id: 'sports', name: 'رياضة', emoji: '⚽' },
  { id: 'objects', name: 'أشياء', emoji: '🎮' },
];

const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&family=Baloo+Bhaijaan+2:wght@700;800&display=swap');
    .mm-root { font-family: 'Cairo', system-ui, sans-serif; }
    .mm-display { font-family: 'Baloo Bhaijaan 2', 'Cairo', sans-serif; font-weight: 800; }
    .mm-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
    .mm-scroll::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 8px; }
  `}</style>
);

// =====================================================
// 🖼️ Twemoji
// =====================================================
function emojiToCodepoint(emoji) {
  const codepoints = [];
  for (const char of emoji) {
    const cp = char.codePointAt(0);
    if (cp === 0xFE0F) continue;
    codepoints.push(cp.toString(16));
  }
  return codepoints.join('-');
}
function twemojiPrimary(emoji) {
  return `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${emojiToCodepoint(emoji)}.svg`;
}
function twemojiFallback(emoji) {
  return `https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/svg/${emojiToCodepoint(emoji)}.svg`;
}

// =====================================================
// 🔊 Audio
// =====================================================
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { return null; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}
function playTones(freqs, durations, gainVal = 0.06, type = 'sine') {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.connect(gain);
  gain.connect(ctx.destination);
  let t = ctx.currentTime;
  freqs.forEach((f, i) => { osc.frequency.setValueAtTime(f, t); t += durations[i]; });
  const totalDur = t - ctx.currentTime;
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + totalDur);
  osc.start(ctx.currentTime);
  osc.stop(t + 0.02);
}
const playFlip = () => playTones([350, 550], [0.03, 0.05], 0.05, 'triangle');
const playMatch = () => {
  playTones([523, 659, 784], [0.07, 0.07, 0.16], 0.09, 'sine');
  setTimeout(() => playTones([1046], [0.18], 0.06, 'sine'), 140);
};
const playMiss = () => playTones([280, 180], [0.09, 0.16], 0.06, 'sawtooth');

// =====================================================
// 🔘 Buttons — الزرار المقفول باين دايمًا (مش بيختفي)
// =====================================================
const ActionButton = ({ children, onClick, disabled, tone = 'green', className = '' }) => {
  const tones = {
    green: { from: '#7BFAC2', to: C.green, fg: C.bg0, glow: '61,245,166' },
    red: { from: 'rgba(255,77,94,0.22)', to: 'rgba(255,77,94,0.10)', fg: '#FF8A96', glow: null, border: C.red },
  };
  const t = tones[tone];
  if (disabled) {
    return (
      <div
        role="button"
        aria-disabled="true"
        tabIndex={-1}
        className={`relative rounded-2xl select-none cursor-not-allowed text-center ${className}`}
        style={{
          display: 'block', opacity: 1, visibility: 'visible',
          background: '#2B1E17', color: C.textMuted, border: '1.5px dashed #5A4535',
        }}
      >
        {children}
      </div>
    );
  }
  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`relative rounded-2xl cursor-pointer ${className}`}
      style={{
        background: `linear-gradient(180deg, ${t.from}, ${t.to})`,
        color: t.fg,
        border: t.border ? `1.5px solid ${t.border}` : 'none',
        boxShadow: t.glow ? `0 12px 28px -12px rgba(${t.glow},0.7), inset 0 1px 0 rgba(255,255,255,0.45)` : 'none',
      }}
    >
      {children}
    </motion.button>
  );
};

// =====================================================
// 🎴 Memory Card
//   الضهر (قبل القلب): غروب مرجاني/دهبي بنقش معيّنات — من غير أي "?" تفضل ظاهرة
//   الوش (بعد القلب): عاجي، ولما يتطابق بياخد توهج نعناعي
// =====================================================
const MemoryCard = ({ card, width, height, onClick, disabled, isFlipped, isMatched }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgLoaded(false);
    setImgFailed(false);
  }, [card.imageUrl]);

  const flipped = isFlipped || isMatched;
  const showImage = flipped && card.imageUrl && imgLoaded && !imgFailed;
  const clickable = !disabled && !flipped;
  const emblem = Math.min(width, height) * 0.34;

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      style={{ width, height, perspective: 800, cursor: clickable ? 'pointer' : 'default' }}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        whileHover={clickable ? { y: -3 } : {}}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{
          width: '100%', height: '100%', position: 'relative',
          transformStyle: 'preserve-3d', willChange: 'transform',
        }}
      >
        {/* ══════ الضهر (الكارت مقفول) ══════ */}
        <div
          style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            borderRadius: 10,
            background: `
              repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 7px, transparent 7px 14px),
              repeating-linear-gradient(-45deg, rgba(0,0,0,0.07) 0 7px, transparent 7px 14px),
              ${SUNSET}
            `,
            boxShadow: '0 6px 14px -6px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {/* إطار داخلي */}
          <div style={{
            position: 'absolute', inset: 5, borderRadius: 7,
            border: '1.5px solid rgba(255,248,235,0.55)',
          }} />
          {/* شعار معيّن */}
          <div style={{
            width: emblem, height: emblem, transform: 'rotate(45deg)',
            border: '2px solid rgba(255,248,235,0.85)', borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              width: '46%', height: '46%', borderRadius: 3,
              background: 'rgba(255,248,235,0.85)',
            }} />
          </div>
        </div>

        {/* ══════ الوش (بعد القلب) ══════ */}
        <div
          style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            borderRadius: 10,
            background: isMatched
              ? `linear-gradient(145deg, #D9FFF0, #9BF7CE)`
              : 'linear-gradient(145deg, #FFFBF1, #EADFC8)',
            border: isMatched ? `2px solid ${C.green}` : '1.5px solid #D6C7A8',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 3, overflow: 'hidden',
            boxShadow: isMatched
              ? `0 0 20px rgba(61,245,166,0.7), inset 0 0 12px rgba(61,245,166,0.3)`
              : '0 4px 10px -4px rgba(0,0,0,0.5)',
          }}
        >
          {flipped && card.emoji && (
            <span style={{
              fontSize: Math.min(width, height) * 0.62,
              lineHeight: 1, userSelect: 'none',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.18))',
              visibility: showImage ? 'hidden' : 'visible',
            }}>
              {card.emoji}
            </span>
          )}

          {flipped && card.imageUrl && !imgFailed && (
            <img
              src={card.imageUrl}
              alt=""
              draggable={false}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit: 'contain', padding: 3,
                pointerEvents: 'none', userSelect: 'none',
                opacity: showImage ? 1 : 0, transition: 'opacity 0.2s',
              }}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
};

// =====================================================
// 🪟 Glass panel
// =====================================================
const Panel = ({ children, className = '', style = {}, accent = null }) => (
  <div
    className={`rounded-2xl ${className}`}
    style={{
      background: 'linear-gradient(145deg, rgba(243,234,215,0.07), rgba(20,13,10,0.55))',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      border: `1.5px solid ${accent ? accent + '66' : C.border}`,
      boxShadow: '0 14px 34px -22px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)',
      ...style,
    }}
  >
    {children}
  </div>
);

// =====================================================
// 🎮 Main Component
// =====================================================
export default function MemoryGrid({
  socket, roomCode, playerId, playerName, isAdmin = false, onExit, players: roomPlayers = [],
}) {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [showMatchPopup, setShowMatchPopup] = useState(null);
  const [showMissPopup, setShowMissPopup] = useState(null);
  const [dims, setDims] = useState({ w: 70, h: 98 });
  const [elapsed, setElapsed] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const prevStateRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    const onState = (s) => {
      const prev = prevStateRef.current;
      if (s.lastMatch && (!prev || prev.lastMatch?.timestamp !== s.lastMatch.timestamp)) {
        playMatch();
        setShowMatchPopup(s.lastMatch);
        setTimeout(() => setShowMatchPopup(null), 1800);
      }
      if (s.lastMiss && (!prev || !prev.lastMiss)) {
        playMiss();
        setShowMissPopup(s.lastMiss);
        setTimeout(() => setShowMissPopup(null), 1500);
      } else if (!s.lastMiss) {
        setShowMissPopup(null);
      }
      prevStateRef.current = s;
      setState(s);
    };
    const onError = ({ message }) => {
      setError(message);
      setTimeout(() => setError(null), 3000);
    };

    socket.on('memory_state', onState);
    socket.on('memory_error', onError);
    socket.emit('memory_join', { roomCode, playerId, playerName, isAdmin });

    return () => {
      socket.off('memory_state', onState);
      socket.off('memory_error', onError);
      socket.emit('memory_leave', { roomCode });
    };
  }, [socket, roomCode, playerId, playerName, isAdmin]);

  useEffect(() => {
    if (!isAdmin || !socket || !roomCode) return;
    if (!roomPlayers || roomPlayers.length === 0) return;
    const playerIds = roomPlayers.map(p => p.id);
    const t1 = setTimeout(() => socket.emit('memory_set_order', { roomCode, playerIds }), 300);
    const t2 = setTimeout(() => socket.emit('memory_set_order', { roomCode, playerIds }), 1000);
    const t3 = setTimeout(() => socket.emit('memory_set_order', { roomCode, playerIds }), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [isAdmin, socket, roomCode, roomPlayers]);

  useEffect(() => {
    const calc = () => {
      const cols = state?.gridSize?.cols || 4;
      const vw = window.innerWidth;
      const isMobile = vw < 640;
      const gap = cols > 6 ? 6 : 8;
      const horizontalPad = isMobile ? 8 : 48;
      const widthFromWidth = (vw - horizontalPad - (cols - 1) * gap) / cols;
      let w;
      if (isMobile) {
        const minMobileWidth = cols > 6 ? 55 : 75;
        w = Math.max(minMobileWidth, Math.min(widthFromWidth, 95));
      } else {
        w = Math.min(widthFromWidth, 150);
        w = Math.max(w, 95);
      }
      const aspect = isMobile ? 1.4 : 1.25;
      const h = w * aspect;
      setDims({ w: Math.floor(w), h: Math.floor(h) });
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [state?.gridSize?.cols]);

  useEffect(() => {
    if (!state?.isSolo || !state?.startTime || state?.phase !== 'playing') {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(Math.floor((Date.now() - state.startTime) / 1000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [state?.isSolo, state?.startTime, state?.phase]);

  const emit = useCallback((ev, payload) => {
    socket?.emit(ev, { roomCode, ...payload });
  }, [socket, roomCode]);

  const handleCardClick = useCallback((idx) => {
    playFlip();
    socket?.emit('memory_flip', { roomCode, cardIndex: idx });
  }, [socket, roomCode]);

  if (!state) {
    return (
      <div dir="rtl" className="mm-root relative min-h-screen flex items-center justify-center" style={{ background: C.bg0, color: C.text }}>
        <FontStyle />
        <motion.div className="w-14 h-14 rounded-full"
          style={{ border: '4px solid transparent', borderTopColor: C.pink, borderRightColor: C.amber }}
          animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
      </div>
    );
  }

  const { me, phase, isAdmin: iAmAdmin, players, grid, gridSize, currentTurnName, isSolo } = state;
  const isMyTurn = me?.isTurn;
  const myScore = me?.score || 0;
  const totalPairs = (gridSize.rows * gridSize.cols) / 2;
  const matchedPairs = grid.filter(c => c.matched).length / 2;
  const cols = gridSize.cols;

  // ============================================================
  // HUD
  // ============================================================
  const renderHUD = () => (
    <div className="relative z-30 max-w-7xl mx-auto px-3 sm:px-4 pt-3">
      <Panel className="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button onClick={onExit} className="text-xs font-bold flex items-center gap-1" style={{ color: C.textDim }}>
            <span>←</span><span>خروج</span>
          </button>
          <span className="rounded-full px-3 py-1.5 text-xs font-black"
            style={{ background: SUNSET, color: C.bg0, boxShadow: '0 8px 18px -8px rgba(255,107,74,0.7)' }}>
            🧠 الذاكرة {isSolo && '(فردي)'}
          </span>
          {iAmAdmin && (
            <span className="rounded-full px-2.5 py-1 text-[10px] font-black"
              style={{ background: `${C.amber}22`, border: `1px solid ${C.amber}66`, color: C.amber }}>
              🎩 أدمن
            </span>
          )}
          <motion.button onClick={() => setShowLeaderboard(true)} whileTap={{ scale: 0.95 }}
            className="relative rounded-full px-2.5 py-1 text-[11px] font-bold flex items-center gap-1"
            style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}55`, color: C.amber }}>
            <span>🏆</span><span>الترتيب</span>
          </motion.button>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="text-center">
            <p className="text-[9px]" style={{ color: C.textMuted }}>التقدم</p>
            <p className="text-sm font-black tabular-nums">{matchedPairs}/{totalPairs}</p>
          </div>
          {isSolo ? (
            <>
              <div className="text-center">
                <p className="text-[9px]" style={{ color: C.textMuted }}>الوقت</p>
                <p className="text-sm font-black tabular-nums" style={{ color: C.blue }}>{elapsed}ث</p>
              </div>
              <div className="text-center">
                <p className="text-[9px]" style={{ color: C.textMuted }}>حركاتك</p>
                <p className="text-sm font-black tabular-nums" style={{ color: C.amber }}>{me?.moves || 0}</p>
              </div>
            </>
          ) : (
            <>
              <div className="text-center">
                <p className="text-[9px]" style={{ color: C.textMuted }}>الدور</p>
                <p className="text-sm font-black" style={{ color: C.amber }}>{currentTurnName || '—'}</p>
              </div>
              {me && (
                <div className="text-center">
                  <p className="text-[9px]" style={{ color: C.textMuted }}>نقاطك</p>
                  <p className="text-sm font-black tabular-nums" style={{ color: C.green }}>{myScore}</p>
                </div>
              )}
            </>
          )}
        </div>
        <div className="text-xs font-mono hidden sm:block" style={{ color: C.textMuted }}>{roomCode}</div>
      </Panel>
    </div>
  );

  // ============================================================
  // Admin Controls
  // ============================================================
  const renderAdminControls = () => (
    <Panel accent={C.purple} className="mt-6 p-4 sm:p-5">
      <h3 className="mm-display text-xl mb-4 flex items-center gap-2" style={{ color: C.purple }}>
        <span>🎩</span><span>لوحة الأدمن</span>
      </h3>

      <div className="mb-4">
        <p className="text-[11px] mb-2" style={{ color: C.textMuted }}>الثيم</p>
        <div className="grid grid-cols-4 gap-2">
          {THEME_LIST.map(t => {
            const active = state.theme === t.id;
            return (
              <motion.button key={t.id}
                onClick={() => emit('memory_set_theme', { theme: t.id })}
                disabled={state.phase === 'playing'}
                whileHover={state.phase !== 'playing' ? { scale: 1.05 } : {}}
                whileTap={state.phase !== 'playing' ? { scale: 0.95 } : {}}
                className="relative rounded-2xl py-2 px-1 font-black text-[10px] flex flex-col items-center gap-0.5 disabled:opacity-50"
                style={{
                  background: active ? `linear-gradient(135deg, ${C.pink}40, ${C.pink}12)` : 'rgba(243,234,215,0.05)',
                  border: `1.5px solid ${active ? C.pink : C.border}`,
                  color: active ? C.text : C.textDim,
                }}>
                <span className="text-lg">{t.emoji}</span>
                <span>{t.name}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-[11px] mb-2" style={{ color: C.textMuted }}>مستوى الصعوبة</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'easy', name: 'سهل', emoji: '🌱', desc: '4×4', color: C.green },
            { id: 'medium', name: 'متوسط', emoji: '🌤️', desc: '6×6', color: C.amber },
            { id: 'hard', name: 'صعب', emoji: '🔥', desc: '8×8', color: C.red },
          ].map(d => {
            const active = state.difficulty === d.id;
            return (
              <motion.button key={d.id}
                onClick={() => emit('memory_set_difficulty', { difficulty: d.id })}
                disabled={state.phase === 'playing'}
                whileHover={state.phase !== 'playing' ? { scale: 1.02 } : {}}
                whileTap={state.phase !== 'playing' ? { scale: 0.98 } : {}}
                className="relative rounded-2xl py-3 px-2 font-black text-xs flex flex-col items-center gap-1 disabled:opacity-50"
                style={{
                  background: active ? `linear-gradient(135deg, ${d.color}40, ${d.color}12)` : 'rgba(243,234,215,0.05)',
                  border: `1.5px solid ${active ? d.color : C.border}`,
                  color: active ? C.text : C.textDim,
                }}>
                <span className="text-xl">{d.emoji}</span>
                <span>{d.name}</span>
                <span className="text-[10px] opacity-70">{d.desc}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ActionButton tone="green" disabled={state.phase === 'playing'} onClick={() => emit('memory_start')}
          className="py-4 px-4 font-black text-base flex flex-col items-center gap-1.5">
          <span className="text-2xl">🎬</span><span>ابدأ اللعب</span>
        </ActionButton>
        <ActionButton tone="red" disabled={state.phase === 'waiting'}
          onClick={() => { if (window.confirm('إعادة تعيين؟')) emit('memory_reset'); }}
          className="py-4 px-4 font-black text-base flex flex-col items-center gap-1.5">
          <span className="text-2xl">🔄</span><span>إعادة تعيين</span>
        </ActionButton>
      </div>
      <div className="mt-4 pt-4 text-xs" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>
        عدد اللاعبين: <span className="font-black" style={{ color: C.text }}>{state.players.length}</span>
        {state.players.length === 1 && (
          <span className="mr-2 text-[10px]" style={{ color: C.pink }}>(وضع فردي)</span>
        )}
      </div>
    </Panel>
  );

  // ============================================================
  // Lobby
  // ============================================================
  const renderLobby = () => (
    <Panel className="mt-6 p-4">
      <h3 className="text-sm font-black mb-3 flex items-center gap-2" style={{ color: C.textDim }}>
        <span>👥</span><span>اللاعبين ({state.players.length})</span>
      </h3>
      <div className="flex flex-wrap gap-2">
        {state.players.map(p => (
          <div key={p.id} className="px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-2"
            style={{
              background: p.isMe ? `${C.purple}22` : 'rgba(243,234,215,0.05)',
              border: `1px solid ${p.isMe ? C.purple + '77' : C.border}`,
              color: p.isMe ? C.purple : C.text,
            }}>
            <span>{p.name}</span>
            {p.isMe && <span className="text-[10px]">(أنت)</span>}
            {p.isAdmin && <span className="text-[10px]">🎩</span>}
          </div>
        ))}
      </div>
    </Panel>
  );

  // ============================================================
  // Players Row
  // ============================================================
  const renderPlayersRow = () => {
    if (isSolo) return null;
    return (
      <div className="mb-2 flex gap-2 overflow-x-auto pb-1 mm-scroll">
        {players.map(p => (
          <motion.div key={p.id}
            className="shrink-0 rounded-2xl p-2 flex flex-col items-center gap-1 min-w-[90px]"
            style={{
              background: p.isTurn ? `linear-gradient(145deg, ${C.amber}30, ${C.amber}0D)` : 'rgba(243,234,215,0.05)',
              border: `1.5px solid ${p.isTurn ? C.amber + '99' : C.border}`,
              boxShadow: p.isTurn ? `0 10px 22px -12px ${C.amber}` : 'none',
            }}>
            <p className="text-xs font-black truncate max-w-full"
              style={{ color: p.isTurn ? C.amber : C.text }}>
              {p.isTurn && '🎯 '}{p.name}{p.isAdmin && ' 🎩'}
            </p>
            <span className="text-base font-black tabular-nums" style={{ color: C.green }}>
              {p.score} 🎴
            </span>
          </motion.div>
        ))}
      </div>
    );
  };

  // ============================================================
  // Grid
  // ============================================================
  const renderGrid = () => (
    <div className="w-full overflow-x-auto pb-2 mm-scroll" style={{ WebkitOverflowScrolling: 'touch' }}>
      <div className="grid mx-auto"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${dims.w}px)`,
          gridAutoRows: `${dims.h}px`,
          gap: `${cols > 6 ? 6 : 8}px`,
          width: 'fit-content',
          paddingLeft: 4, paddingRight: 4,
        }}>
        {grid.map((card, idx) => (
          <MemoryCard
            key={card.id}
            card={card}
            width={dims.w}
            height={dims.h}
            isFlipped={card.flipped}
            isMatched={card.matched}
            disabled={!isMyTurn || state.flippedCards.length >= 2}
            onClick={() => {
              if (!isMyTurn) return;
              if (state.flippedCards.length >= 2) return;
              handleCardClick(idx);
            }}
          />
        ))}
      </div>
    </div>
  );

  // ============================================================
  // Turn Banner
  // ============================================================
  const renderTurnBanner = () => {
    if (isSolo) {
      return (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-2 rounded-2xl px-4 py-2 flex items-center justify-between gap-3"
          style={{ background: `linear-gradient(135deg, ${C.pink}28, ${C.pink}0A)`, border: `1.5px solid ${C.pink}88` }}>
          <div className="flex items-center gap-2">
            <motion.div className="w-2.5 h-2.5 rounded-full"
              style={{ background: C.pink, boxShadow: `0 0 10px ${C.pink}` }}
              animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
            <p className="text-sm font-black">🎯 اختار كرتين — طابق الأزواج</p>
          </div>
          {state.flippedCards.length === 1 && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
              style={{ background: `${C.amber}30`, color: C.amber }}>
              اختار الكارت التاني
            </span>
          )}
        </motion.div>
      );
    }
    return (
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="mb-2 rounded-2xl px-4 py-2 flex items-center justify-between gap-3"
        style={{
          background: isMyTurn ? `linear-gradient(135deg, ${C.green}30, ${C.green}0C)` : `linear-gradient(135deg, ${C.amber}28, ${C.amber}0A)`,
          border: `1.5px solid ${isMyTurn ? C.green : C.amber}`,
        }}>
        <div className="flex items-center gap-2">
          <motion.div className="w-2.5 h-2.5 rounded-full"
            style={{ background: isMyTurn ? C.green : C.amber, boxShadow: `0 0 10px ${isMyTurn ? C.green : C.amber}` }}
            animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
          <p className="text-sm font-black">
            {isMyTurn ? '🎯 دورك — اختار كرتين' : `دور: ${currentTurnName}`}
          </p>
        </div>
        {isMyTurn && state.flippedCards.length === 1 && (
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
            style={{ background: `${C.amber}30`, color: C.amber }}>
            اختار الكارت التاني
          </span>
        )}
      </motion.div>
    );
  };

  // ============================================================
  // Game End
  // ============================================================
  const GradText = ({ children }) => (
    <span style={{ background: `linear-gradient(135deg, ${C.amber}, ${C.pink})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
      {children}
    </span>
  );

  const renderGameEnd = () => {
    if (isSolo) {
      const soloScore = Object.values(state.scores)[0];
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto px-4 py-6">
          <div className="text-center mb-6">
            <motion.div className="text-7xl mb-4 inline-block"
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              🎉
            </motion.div>
            <h2 className="mm-display text-5xl mb-2"><GradText>خلّصت!</GradText></h2>
          </div>
          <div className="space-y-3">
            <Panel accent={C.blue} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⏱️</span>
                <p className="font-black">الوقت</p>
              </div>
              <p className="text-3xl font-black tabular-nums" style={{ color: C.blue }}>{elapsed}ث</p>
            </Panel>
            <Panel accent={C.amber} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🎯</span>
                <p className="font-black">الحركات</p>
              </div>
              <p className="text-3xl font-black tabular-nums" style={{ color: C.amber }}>{soloScore?.moves || 0}</p>
            </Panel>
          </div>
          {iAmAdmin && (
            <ActionButton tone="green" onClick={() => emit('memory_reset')} className="w-full mt-6 py-4 font-black text-lg">
              🔄 العب تاني
            </ActionButton>
          )}
        </motion.div>
      );
    }

    const sorted = Object.entries(state.scores).map(([id, s]) => ({ id, ...s })).sort((a, b) => b.score - a.score);
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto px-4 py-6">
        <div className="text-center mb-6">
          <motion.div className="text-7xl mb-4 inline-block"
            animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            🏆
          </motion.div>
          <h2 className="mm-display text-5xl mb-2"><GradText>خلصت اللعبة!</GradText></h2>
        </div>
        <div className="space-y-2">
          {sorted.map((s, i) => {
            const isMe = s.id === me?.id;
            const isWinner = i === 0;
            return (
              <motion.div key={s.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3 p-3 rounded-2xl"
                style={{
                  background: isWinner ? `linear-gradient(135deg, ${C.amber}2B, ${C.amber}0D)`
                            : isMe ? `${C.purple}18` : 'rgba(243,234,215,0.05)',
                  border: `1.5px solid ${isWinner ? C.amber + '99' : isMe ? C.purple + '66' : C.border}`,
                  boxShadow: isWinner ? `0 14px 30px -16px ${C.amber}` : 'none',
                }}>
                <span className="text-2xl">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                <div className="flex-1">
                  <p className="font-black">
                    {s.name} {isMe && <span className="text-[10px]" style={{ color: C.purple }}>(أنت)</span>}
                  </p>
                  <p className="text-[10px]" style={{ color: C.textMuted }}>{s.moves} حركة</p>
                </div>
                <div className="text-2xl font-black tabular-nums" style={{ color: isWinner ? C.amber : C.text }}>{s.score} 🎴</div>
              </motion.div>
            );
          })}
        </div>
        {iAmAdmin && (
          <ActionButton tone="green" onClick={() => emit('memory_reset')} className="w-full mt-6 py-4 font-black text-lg">
            🔄 العب تاني
          </ActionButton>
        )}
      </motion.div>
    );
  };

  // ============================================================
  // Render
  // ============================================================
  return (
    <div dir="rtl" className="mm-root mm-scroll relative h-screen overflow-y-auto" style={{ color: C.text }}>
      <FontStyle />

      {/* ══════ الخلفية: كاكاو دافي + هالات غروب + نقش معيّنات خفيف ══════ */}
      <div className="fixed inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 15% 15%, rgba(245,185,66,0.13) 0%, transparent 45%),
            radial-gradient(circle at 85% 85%, rgba(255,107,74,0.12) 0%, transparent 45%),
            radial-gradient(circle at 50% 55%, rgba(61,245,166,0.05) 0%, transparent 55%),
            linear-gradient(180deg, ${C.bg1}, ${C.bg0})
          `,
        }} />
      <div className="fixed inset-0 pointer-events-none"
        style={{
          opacity: 0.5,
          backgroundImage: `
            repeating-linear-gradient(45deg, rgba(243,234,215,0.025) 0 1px, transparent 1px 34px),
            repeating-linear-gradient(-45deg, rgba(243,234,215,0.025) 0 1px, transparent 1px 34px)
          `,
        }} />

      <div className="relative z-30">{renderHUD()}</div>

      <div className="relative z-10 w-full flex flex-col items-center px-2 py-3">
        <AnimatePresence mode="wait">
          {phase === 'waiting' && (
            <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="relative w-full max-w-4xl">
              <div className="text-center py-6">
                <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}
                  className="text-6xl mb-3">🧠</motion.div>
                <h2 className="mm-display text-5xl sm:text-6xl mb-2"><GradText>الذاكرة</GradText></h2>
                <p className="text-sm" style={{ color: C.textDim }}>
                  {state.players.length === 1 ? 'طابق كل الأزواج في أقل وقت' : 'طابق الأزواج — الأكثر يفوز'}
                </p>
              </div>
              {iAmAdmin && renderAdminControls()}
              {renderLobby()}
              {!iAmAdmin && <p className="text-center text-sm mt-6" style={{ color: C.textMuted }}>في انتظار المُيسّر...</p>}
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full">
              <div className="max-w-7xl mx-auto px-1">
                {renderTurnBanner()}
                {renderPlayersRow()}
              </div>
              <div className="mt-2">{renderGrid()}</div>
            </motion.div>
          )}

          {phase === 'gameEnd' && (
            <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full">
              {renderGameEnd()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Match Popup */}
      <AnimatePresence>
        {showMatchPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[96] flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0.4, y: 30, rotate: -8 }} animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 1.4, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="rounded-3xl px-8 py-6 text-center"
              style={{
                background: 'rgba(61, 245, 166, 0.20)',
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                border: `1.5px solid rgba(61, 245, 166, 0.6)`,
                boxShadow: `0 20px 60px rgba(61, 245, 166, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.4)`,
              }}>
              {showMatchPopup.imageUrl && (
                <img src={showMatchPopup.imageUrl} alt="" draggable={false}
                  style={{ width: 72, height: 72, objectFit: 'contain', margin: '0 auto 8px' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              )}
              <p className="text-xl font-black">{isSolo ? '🎉 ممتاز!' : `🎉 ${showMatchPopup.playerName}!`}</p>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.85)' }}>طابق زوج!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Miss Popup */}
      <AnimatePresence>
        {showMissPopup && (
          <div className="fixed top-20 inset-x-0 z-[96] flex justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="rounded-full px-5 py-3"
              style={{
                background: 'rgba(255, 77, 94, 0.24)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: `1.5px solid rgba(255, 77, 94, 0.5)`,
              }}>
              <p className="text-sm font-black">❌ مش متطابق!</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {showLeaderboard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[94] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowLeaderboard(false); }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-2xl rounded-3xl p-5 max-h-[80vh] overflow-y-auto mm-scroll"
              style={{ background: `linear-gradient(145deg, #2A1D16, ${C.bg0})`, border: `1.5px solid ${C.amber}66` }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="mm-display text-3xl flex items-center gap-2" style={{ color: C.amber }}>
                  <span>🏆</span><span>ترتيب اللاعبين</span>
                </h2>
                <button onClick={() => setShowLeaderboard(false)} className="text-2xl leading-none" style={{ color: C.textDim }}>×</button>
              </div>
              {state.players.length === 0 ? (
                <p className="text-center py-8" style={{ color: C.textMuted }}>مفيش لاعبين لسه...</p>
              ) : (
                <div className="space-y-2">
                  {[...state.players].sort((a, b) => b.score - a.score).map((p, i) => (
                    <div key={p.id} className="flex items-center gap-3 p-3 rounded-2xl"
                      style={{
                        background: i === 0 ? `linear-gradient(135deg, ${C.amber}2B, ${C.amber}0D)` : 'rgba(243,234,215,0.05)',
                        border: `1.5px solid ${i === 0 ? C.amber + '99' : C.border}`,
                      }}>
                      <span className="text-2xl">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                      <div className="flex-1">
                        <p className="font-black">
                          {p.name}
                          {p.isAdmin && <span className="text-[10px] mr-2" style={{ color: C.amber }}>🎩</span>}
                        </p>
                        <p className="text-[10px]" style={{ color: C.textMuted }}>{p.moves} حركة</p>
                      </div>
                      <div className="text-2xl font-black tabular-nums" style={{ color: i === 0 ? C.amber : C.text }}>{p.score} 🎴</div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
            className="fixed top-4 inset-x-0 z-[100] flex justify-center pointer-events-none">
            <div className="px-5 py-3 rounded-full font-bold text-sm"
              style={{
                background: C.pink, color: C.bg0,
                boxShadow: `0 12px 30px -10px ${C.pink}`,
              }}>
              ⚠️ {error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}