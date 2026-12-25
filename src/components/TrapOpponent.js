import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// =====================================================
// 🎨 Design tokens — "ساحة المعركة" : كحلي عميق + أزرق/برتقالي + نعناعي للنجاح
// Palettes: #080F1B #329DD2 #FF4C2B  +  #0B1426 #EEF2F6 #3DF5A6
// =====================================================
const K = {
  bg: '#080F1B',
  panel: '#0B1426',
  panel2: '#111C33',
  line: '#1E2D4A',
  lineHi: '#2E4570',
  text: '#EEF2F6',
  dim: '#8FA0B8',
  mute: '#5B6B82',
  mint: '#3DF5A6',
  mintRgb: '61,245,166',
  warn: '#FF4C2B',
};

const TEAM = {
  A: { solid: '#329DD2', glowRgb: '50,157,210', dark: '#0E3A52' },
  B: { solid: '#FF4C2B', glowRgb: '255,76,43', dark: '#591B0F' },
};

const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap');
    .tr-root { font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif; }
    .tr-num { font-family: 'Space Grotesk', 'IBM Plex Sans Arabic', sans-serif; font-variant-numeric: tabular-nums; }
  `}</style>
);

// =====================================================
// 🔊 SOUND HOOK
// =====================================================
function useSoundEffects() {
  const soundsRef = useRef({});

  useEffect(() => {
    const files = {
      // dice: '/F1/dice.mp3',
      // ready: '/F1/ready.mp3',
      correct: '/F1/correct.mp3',
      wrong: '/F1/wrong.mp3',
      // tick: '/F1/tick.mp3',
      win: '/F1/win.mp3',
    };
    Object.entries(files).forEach(([key, path]) => {
      try {
        const audio = new Audio(path);
        audio.preload = 'auto';
        audio.volume = 0.5;
        soundsRef.current[key] = audio;
      } catch {
        /* ignore */
      }
    });
  }, []);

  const play = useCallback((key) => {
    try {
      const audio = soundsRef.current[key];
      if (!audio) return;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
    } catch {
      /* ignore */
    }
  }, []);

  const stop = useCallback((key) => {
    try {
      const audio = soundsRef.current[key];
      if (!audio) return;
      audio.pause();
      audio.currentTime = 0;
    } catch {
      /* ignore */
    }
  }, []);

  const stopAll = useCallback(() => {
    try {
      Object.values(soundsRef.current).forEach((audio) => {
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
      });
    } catch {
      /* ignore */
    }
  }, []);

  return { play, stop, stopAll };
}

// =====================================================
// 🌌 BACKGROUND — شبكة خفيفة + وهج للفريق اللي بيجاوب
// =====================================================
const BackgroundFX = ({ answeringTeam }) => {
  const tint = answeringTeam ? TEAM[answeringTeam] : null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: K.bg }} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(${K.line}55 1px, transparent 1px), linear-gradient(90deg, ${K.line}55 1px, transparent 1px)`,
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(circle at 50% 30%, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 30%, black 20%, transparent 75%)',
        }}
      />
      {/* خطين جانبيين بلون الفريقين */}
      <div className="absolute inset-y-0 left-0 w-1" style={{ background: TEAM.A.solid, opacity: 0.7 }} />
      <div className="absolute inset-y-0 right-0 w-1" style={{ background: TEAM.B.solid, opacity: 0.7 }} />

      <AnimatePresence>
        {tint && (
          <motion.div
            key={answeringTeam}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={{
              background: `radial-gradient(ellipse at 50% 0%, rgba(${tint.glowRgb},0.16), transparent 60%)`,
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// =====================================================
// 🔘 BUTTON — زرار بإطار وزوايا حادة
// =====================================================
const BTN = {
  primary: { bg: K.mint, fg: K.bg, bd: K.mint, glow: K.mintRgb },
  success: { bg: K.mint, fg: K.bg, bd: K.mint, glow: K.mintRgb },
  danger: { bg: TEAM.B.solid, fg: K.bg, bd: TEAM.B.solid, glow: TEAM.B.glowRgb },
  amber: { bg: K.text, fg: K.bg, bd: K.text, glow: '238,242,246' },
  neutral: { bg: 'transparent', fg: K.dim, bd: K.lineHi, glow: '143,160,184' },
};
const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
  xl: 'px-10 py-5 text-xl',
};

const GlassButton = ({ children, onClick, disabled = false, variant = 'primary', size = 'md', className = '' }) => {
  const v = BTN[variant] || BTN.primary;
  return (
    <motion.button
      whileHover={!disabled ? { y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`font-bold rounded-lg ${SIZES[size]} ${disabled ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={{
        background: v.bg,
        color: v.fg,
        border: `1.5px solid ${v.bd}`,
        boxShadow: !disabled && variant !== 'neutral' ? `0 0 24px -8px rgba(${v.glow},0.7)` : 'none',
      }}
    >
      {children}
    </motion.button>
  );
};

// =====================================================
// 🪟 PANEL — لوحة مع أقواس زوايا (HUD)
// =====================================================
const Corner = ({ pos, color }) => {
  const base = { position: 'absolute', width: 14, height: 14, borderColor: color, pointerEvents: 'none' };
  const map = {
    tl: { top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2, borderStyle: 'solid', borderRightWidth: 0, borderBottomWidth: 0 },
    tr: { top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2, borderStyle: 'solid', borderLeftWidth: 0, borderBottomWidth: 0 },
    bl: { bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2, borderStyle: 'solid', borderRightWidth: 0, borderTopWidth: 0 },
    br: { bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2, borderStyle: 'solid', borderLeftWidth: 0, borderTopWidth: 0 },
  };
  return <span style={{ ...base, ...map[pos] }} />;
};

const GlassCard = ({ children, className = '', accent = null }) => {
  const edge = accent || K.lineHi;
  return (
    <div
      className={`relative rounded-md ${className}`}
      style={{
        background: K.panel,
        border: `1px solid ${accent ? accent + '55' : K.line}`,
        boxShadow: accent ? `0 0 40px -20px ${accent}` : 'none',
      }}
    >
      <Corner pos="tl" color={edge} />
      <Corner pos="tr" color={edge} />
      <Corner pos="bl" color={edge} />
      <Corner pos="br" color={edge} />
      <div className="relative">{children}</div>
    </div>
  );
};

// نقطة فريق صغيرة
const TeamDot = ({ team, size = 10 }) => (
  <span
    className="inline-block shrink-0"
    style={{ width: size, height: size, background: TEAM[team].solid, boxShadow: `0 0 10px ${TEAM[team].solid}` }}
  />
);

// =====================================================
// ⏱️ COUNTDOWN RING
// =====================================================
const CountdownRing = ({ value, total, size = 140, color = K.mint, label }) => {
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  const dashoffset = circumference * (1 - progress);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={K.line} strokeWidth="3" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="4"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          strokeLinecap="butt"
          style={{ transition: 'stroke-dashoffset 0.3s linear', filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="relative z-10 text-center">
        <motion.div
          key={value}
          initial={{ scale: 1.25, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="tr-num font-bold"
          style={{ color, fontSize: size * 0.32, lineHeight: 1 }}
        >
          {value}
        </motion.div>
        {label && <div className="text-[10px] mt-0.5" style={{ color: K.mute }}>{label}</div>}
      </div>
    </div>
  );
};

// =====================================================
// 🎲 DICE
// =====================================================
const Dice3D = ({ value, rolling, canRoll, onRoll, color = K.mint }) => {
  const dots = {
    1: [[50, 50]],
    2: [[30, 30], [70, 70]],
    3: [[30, 30], [50, 50], [70, 70]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
    6: [[30, 30], [70, 30], [30, 50], [70, 50], [30, 70], [70, 70]],
  };

  return (
    <motion.button
      onClick={canRoll ? onRoll : undefined}
      disabled={!canRoll}
      whileHover={canRoll ? { scale: 1.05 } : {}}
      whileTap={canRoll ? { scale: 0.95 } : {}}
      className={`relative w-36 h-36 sm:w-40 sm:h-40 ${canRoll ? 'cursor-pointer' : ''}`}
      style={{ perspective: 800 }}
    >
      <motion.span
        className="absolute inset-0 rounded-2xl flex items-center justify-center"
        animate={
          rolling
            ? { rotateY: [0, 360, 720], rotateX: [0, 360, 720], scale: [1, 1.12, 1] }
            : { rotateY: 0, rotateX: 0, scale: 1 }
        }
        transition={{ duration: rolling ? 0.9 : 0.4, ease: 'easeOut' }}
        style={{
          transformStyle: 'preserve-3d',
          background: K.panel2,
          border: `2px solid ${canRoll ? color : K.lineHi}`,
          boxShadow: canRoll ? `0 0 36px -10px ${color}` : 'none',
        }}
      >
        {value != null && !rolling ? (
          <svg viewBox="0 0 100 100" className="w-24 h-24">
            {dots[value].map(([x, y], i) => (
              <motion.circle
                key={i}
                cx={x}
                cy={y}
                r="9"
                fill={color}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 400 }}
              />
            ))}
          </svg>
        ) : (
          <span className="text-6xl opacity-30">🎲</span>
        )}
      </motion.span>
    </motion.button>
  );
};

// =====================================================
// 🎊 CONFETTI
// =====================================================
const Confetti = () => {
  const colors = [TEAM.A.solid, TEAM.B.solid, K.mint, K.text];
  const pieces = Array.from({ length: 70 });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-20">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 1.5;
        const duration = 3 + Math.random() * 2.5;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 6 + Math.random() * 8;
        return (
          <motion.div
            key={i}
            className="absolute rounded-sm"
            style={{ left: `${left}%`, top: '-5%', width: size, height: size * 1.8, background: color }}
            initial={{ y: 0, rotate: 0, opacity: 1 }}
            animate={{ y: '110vh', rotate: 900 + Math.random() * 720, opacity: [1, 1, 1, 0] }}
            transition={{ duration, delay, ease: 'easeIn', repeat: Infinity, repeatDelay: Math.random() * 2 }}
          />
        );
      })}
    </div>
  );
};

// =====================================================
// ⏱️ COUNTDOWN HOOK
// =====================================================
function useCountdown(phaseStartedAt, durationMs, active) {
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!active || !phaseStartedAt || !durationMs) {
      setRemaining(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((durationMs - (Date.now() - phaseStartedAt)) / 1000));
      setRemaining(left);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [phaseStartedAt, durationMs, active]);
  return remaining;
}

// =====================================================
// 🎬 PHASE TRANSITION — fade + إزاحة بسيطة (من غير blur)
// =====================================================
const phaseVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
};

const PhaseWrapper = ({ children, phaseKey }) => (
  <motion.div
    key={phaseKey}
    variants={phaseVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

// عنوان صغير فوق الأقسام
const Eyebrow = ({ children, color = K.mute }) => (
  <p className="text-[11px] mb-1.5" style={{ color }}>{children}</p>
);

// =====================================================
// 🎮 MAIN COMPONENT
// =====================================================
export default function TrapOpponent({
  socket,
  roomCode,
  playerId,
  playerName,
  isAdmin = false,
  players = [],
  onExit,
}) {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [localSubmitted, setLocalSubmitted] = useState(false);
  const [rollingTeam, setRollingTeam] = useState(null);
  const [teamNameInput, setTeamNameInput] = useState('');

  const { play: playSound, stop: stopSound, stopAll: stopAllSounds } = useSoundEffects();
  const prevPhaseRef = useRef(null);
  const tickRef = useRef({ preview: null, writing: null, reveal: null });

  // ✅ نحتفظ بآخر اسم تم مزامنته للفريق عشان ما نـ resetش الـ input أثناء الكتابة
  const lastSyncedTeamNameRef = useRef('');
  // ✅ نحتفظ بحالة "القائد بيكتب دلوقتي"
  const isEditingTeamNameRef = useRef(false);

  useEffect(() => {
    if (!socket) return;
    const onState = (st) => setState(st);
    const onError = ({ message }) => {
      setError(message);
      setTimeout(() => setError(null), 3000);
    };
    const onDiceRolling = ({ team }) => {
      setRollingTeam(team);
      playSound('dice');
      setTimeout(() => setRollingTeam(null), 900);
    };

    socket.on('trap_state', onState);
    socket.on('trap_error', onError);
    socket.on('trap_dice_rolling', onDiceRolling);

    socket.emit('trap_join', { roomCode, playerId, playerName, isAdmin });

    return () => {
      socket.off('trap_state', onState);
      socket.off('trap_error', onError);
      socket.off('trap_dice_rolling', onDiceRolling);
      socket.emit('trap_leave', { roomCode });
    };
    // eslint-disable-next-line
  }, [socket, roomCode, playerId, playerName, isAdmin]);

  useEffect(() => {
    if (!isAdmin || !socket) return;
    socket.emit('trap_sync_players', {
      roomCode,
      players: players.map((p) => ({ id: p.id, name: p.name })),
    });
  }, [players, isAdmin, socket, roomCode]);

  useEffect(() => {
    if (state?.phase === 'writing') {
      setAnswerText('');
      setLocalSubmitted(false);
    }
  }, [state?.phase, state?.currentQuestion?.id]);

  // ✅ مزامنة اسم الفريق للقائد — بس لما الاسم يتغير فعلاً ومش بيكتب دلوقتي
  useEffect(() => {
    if (!state || !state.me?.isCaptain) return;
    const myTeamKey = state.me.team;
    if (!myTeamKey) return;

    const serverName = state.teams[myTeamKey]?.name || '';
    if (!serverName) return;

    if (serverName !== lastSyncedTeamNameRef.current) {
      lastSyncedTeamNameRef.current = serverName;
      if (!isEditingTeamNameRef.current) {
        setTeamNameInput(serverName);
      }
    }
  }, [state]);

  const emit = useCallback(
    (ev, payload) => {
      socket?.emit(ev, { roomCode, ...payload });
    },
    [socket, roomCode]
  );

  const previewLeft = useCountdown(state?.phaseStartedAt, state?.phaseDurations?.preview, state?.phase === 'preview');
  const writingLeft = useCountdown(state?.phaseStartedAt, state?.phaseDurations?.writing, state?.phase === 'writing');
  const revealLeft = useCountdown(state?.phaseStartedAt, state?.phaseDurations?.reveal, state?.phase === 'reveal');

  useEffect(() => {
    if (!state) return;
    const prev = prevPhaseRef.current;
    const cur = state.phase;
    if (prev === cur) return;

    stopAllSounds();

    if (cur === 'ready') playSound('ready');
    else if (cur === 'reveal') {
      const won = state.roundWinnerTeam === state.currentAnsweringTeam;
      playSound(won ? 'correct' : 'wrong');
    } else if (cur === 'gameover') {
      playSound('win');
    }
    prevPhaseRef.current = cur;
  }, [state?.phase, state?.roundWinnerTeam, state?.currentAnsweringTeam, playSound, stopAllSounds, state]);

  useEffect(() => {
    if (!state) return;
    const checkTick = (phase, left) => {
      if (left <= 3 && left > 0 && tickRef.current[phase] !== left) {
        tickRef.current[phase] = left;
        playSound('tick');
      }
      if (left > 3) tickRef.current[phase] = null;
      if (left === 0 && tickRef.current[phase] !== 0) {
        tickRef.current[phase] = 0;
        stopSound('tick');
      }
    };
    if (state.phase === 'preview') checkTick('preview', previewLeft);
    else if (state.phase === 'writing') checkTick('writing', writingLeft);
    else if (state.phase === 'reveal') checkTick('reveal', revealLeft);
  }, [state?.phase, previewLeft, writingLeft, revealLeft, playSound, stopSound, state]);

  if (!state) {
    return (
      <div dir="rtl" className="tr-root relative min-h-screen flex items-center justify-center" style={{ color: K.text }}>
        <FontStyle />
        <BackgroundFX answeringTeam={null} />
        <div className="relative z-10 text-center">
          <motion.div
            className="w-14 h-14 rounded-full mx-auto mb-4"
            style={{ border: '3px solid transparent', borderTopColor: TEAM.A.solid, borderRightColor: TEAM.B.solid }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p style={{ color: K.dim }}>جاري تجهيز الساحة...</p>
        </div>
      </div>
    );
  }

  const { phase, me } = state;
  const myTeam = me?.team;
  const answeringTeam = state.currentAnsweringTeam;
  const amAnswering = myTeam && myTeam === answeringTeam;
  const amWriter = myTeam && myTeam !== answeringTeam;

  // ============================================================
  // TOP HUD
  // ============================================================
  const renderHUD = () => (
    <div className="relative z-10 max-w-6xl mx-auto px-4 pt-4">
      <GlassCard className="px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <button onClick={onExit} className="text-sm flex items-center gap-1 transition" style={{ color: K.dim }}>
            <span>←</span>
            <span>خروج</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-6 flex-1 justify-center">
            {['A', 'B'].map((teamKey, idx) => {
              const t = state.teams[teamKey];
              const isAnswering = answeringTeam === teamKey;
              const theme = TEAM[teamKey];
              return (
                <React.Fragment key={teamKey}>
                  {idx === 1 && <span className="text-xl" style={{ color: K.lineHi }}>:</span>}
                  <div
                    className="relative text-center px-3 sm:px-5 py-1.5 rounded"
                    style={{
                      background: isAnswering ? `rgba(${theme.glowRgb},0.14)` : 'transparent',
                      borderBottom: `3px solid ${isAnswering ? theme.solid : K.line}`,
                    }}
                  >
                    <p className="text-[11px] flex items-center gap-1.5 justify-center" style={{ color: isAnswering ? K.text : K.mute }}>
                      <TeamDot team={teamKey} size={7} />
                      {t.name}
                    </p>
                    <motion.p
                      key={t.score}
                      initial={{ scale: 1.5, color: theme.solid }}
                      animate={{ scale: 1, color: K.text }}
                      transition={{ duration: 0.4 }}
                      className="tr-num text-2xl sm:text-3xl font-bold"
                    >
                      {t.score}
                    </motion.p>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          <div className="flex flex-col items-end gap-1">
            {me?.isAdmin && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded"
                style={{ background: K.text, color: K.bg }}
              >
                🎩 أدمن
              </span>
            )}
            <span className="text-[10px]" style={{ color: K.mute }}>
              {state.roundNumber > 0 ? `دور ${state.roundNumber}` : 'الغرفة'}
            </span>
            <span className="tr-num text-xs" style={{ color: K.mint }}>{roomCode}</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  // ============================================================
  // ADMIN LOBBY
  // ============================================================
  const renderAdminLobby = () => {
    const allPlayers = state.allPlayers || [];
    const teamA = state.teams.A;
    const teamB = state.teams.B;

    const onlinePlayers = allPlayers.filter((p) => p.isOnline);
    const unassignedOnline = onlinePlayers.filter((p) => !p.team);
    const allAssigned = unassignedOnline.length === 0;

    const captainsSelected = !!(teamA.captainId && teamB.captainId);
    const bothTeamsHavePlayers = teamA.players.length > 0 && teamB.players.length > 0;

    const canStart = captainsSelected && bothTeamsHavePlayers && allAssigned;

    const renderTeamPicker = (teamKey) => {
      const t = state.teams[teamKey];
      const otherTeamKey = teamKey === 'A' ? 'B' : 'A';
      const otherCaptain = state.teams[otherTeamKey].captainId;
      const theme = TEAM[teamKey];

      return (
        <GlassCard className="p-5" accent={theme.solid}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <TeamDot team={teamKey} size={12} />
              <h3 className="text-xl font-bold">{t.name}</h3>
            </div>
            <span className="text-xs px-2 py-1 rounded" style={{ background: K.panel2, color: K.dim }}>
              {t.players.length} لاعب
            </span>
          </div>

          <Eyebrow>القائد</Eyebrow>
          <select
            className="w-full rounded-lg p-3 text-sm mb-4 outline-none transition"
            style={{ background: K.panel2, border: `1px solid ${K.lineHi}`, color: K.text }}
            value={t.captainId || ''}
            onChange={(e) => {
              const newCapA = teamKey === 'A' ? e.target.value : state.teams.A.captainId || '';
              const newCapB = teamKey === 'B' ? e.target.value : state.teams.B.captainId || '';
              emit('trap_select_captains', { captainA: newCapA, captainB: newCapB });
            }}
          >
            <option value="">— اختر —</option>
            {allPlayers
              .filter((p) => p.id !== otherCaptain)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isOnline ? '' : '(غير متصل)'}
                </option>
              ))}
          </select>

          <div className="space-y-1.5">
            {t.players.length === 0 && (
              <p className="text-xs italic" style={{ color: K.mute }}>لا يوجد لاعبون بعد...</p>
            )}
            <AnimatePresence>
              {t.players.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 text-sm py-1"
                >
                  <span className="w-1.5 h-1.5" style={{ background: theme.solid }} />
                  <span>{p.name}</span>
                  {p.id === t.captainId && <span className="text-xs">👑</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </GlassCard>
      );
    };

    const myTeamKey = me?.team;
    const myTeamName = myTeamKey ? state.teams[myTeamKey]?.name : null;
    const amCaptain = me?.isCaptain;

    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* لوحة الأدمن نفسه كلاعب */}
        <GlassCard className="p-4 mb-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-1 rounded" style={{ background: K.text, color: K.bg }}>
                🎩 أنت الأدمن
              </span>
              <span className="text-xs" style={{ color: K.dim }}>
                {myTeamKey
                  ? amCaptain
                    ? `قائد ${myTeamName} ⭐`
                    : `في ${myTeamName}`
                  : 'اختر فريقك للعب معاهم:'}
              </span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {!myTeamKey ? (
                <>
                  <button
                    onClick={() => emit('trap_join_team', { team: 'A' })}
                    className="px-4 py-2 text-sm font-bold rounded-lg"
                    style={{ background: TEAM.A.solid, color: K.bg }}
                  >
                    انضم لـ {state.teams.A.name}
                  </button>
                  <button
                    onClick={() => emit('trap_join_team', { team: 'B' })}
                    className="px-4 py-2 text-sm font-bold rounded-lg"
                    style={{ background: TEAM.B.solid, color: K.bg }}
                  >
                    انضم لـ {state.teams.B.name}
                  </button>
                </>
              ) : (
                !amCaptain && (
                  <GlassButton size="sm" variant="neutral" onClick={() => emit('trap_leave_team', {})}>
                    اخرج من الفريق
                  </GlassButton>
                )
              )}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 mb-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold mb-2">البس خصمك</h2>
          <p className="text-sm" style={{ color: K.dim }}>لوحة المُيسّر — اختر القادة ثم ابدأ المعركة</p>
        </GlassCard>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {renderTeamPicker('A')}
          {renderTeamPicker('B')}
        </div>

        <GlassCard className="p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold" style={{ color: K.dim }}>كل اللاعبين</h3>
            <span className="tr-num text-xs" style={{ color: K.mute }}>{allPlayers.length}</span>
          </div>
          {allPlayers.length === 0 && (
            <p className="text-sm italic text-center py-4" style={{ color: K.mute }}>في انتظار انضمام اللاعبين...</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <AnimatePresence>
              {allPlayers.map((p) => {
                const theme = p.team ? TEAM[p.team] : null;
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="rounded p-2.5 text-sm"
                    style={{
                      border: `1px solid ${theme ? theme.solid + '88' : K.line}`,
                      background: theme ? `rgba(${theme.glowRgb},0.08)` : K.panel2,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate flex items-center gap-1">
                        {p.isAdmin && <span title="أدمن">🎩</span>}
                        {p.name}
                      </span>
                      <span className="flex items-center gap-1 shrink-0 text-xs">
                        {p.isCaptain && <span title="قائد">👑</span>}
                        {p.team && !p.isCaptain && <span style={{ color: theme?.solid }}>{p.team}</span>}
                        {!p.isOnline && <span style={{ color: K.mute }}>⚪</span>}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </GlassCard>

        <AnimatePresence>
          {captainsSelected && !allAssigned && onlinePlayers.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-4">
              <GlassCard className="p-4" accent={K.text}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl shrink-0">⏳</span>
                  <div className="flex-1">
                    <p className="font-bold text-sm mb-2">في {unassignedOnline.length} لاعب لسه ما انضمش لفريق</p>
                    <div className="flex flex-wrap gap-1.5">
                      {unassignedOnline.map((p) => (
                        <span key={p.id} className="text-xs px-2 py-1 rounded" style={{ background: K.panel2, border: `1px solid ${K.lineHi}` }}>
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        <GlassButton
          variant={canStart ? 'success' : 'neutral'}
          size="lg"
          disabled={!canStart}
          onClick={() => emit('trap_start_dice', {})}
          className="w-full"
        >
          {!captainsSelected
            ? '👑 حدد قائدين أولاً'
            : !bothTeamsHavePlayers
            ? '👥 لازم كل فريق فيه لاعب'
            : !allAssigned
            ? `⏳ في ${unassignedOnline.length} لاعب لسه ما انضم`
            : '🎲 ابدأ المعركة'}
        </GlassButton>
      </div>
    );
  };

  // ============================================================
  // PLAYER LOBBY
  // ============================================================
  const renderPlayerLobby = () => {
    const captainsSelected = !!(state.teams.A.captainId && state.teams.B.captainId);

    const renderTeam = (teamKey) => {
      const t = state.teams[teamKey];
      const isMyTeam = myTeam === teamKey;
      const iAmCaptain = me.isCaptain && isMyTeam;
      const theme = TEAM[teamKey];

      return (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: teamKey === 'A' ? 0.1 : 0.2 }}
        >
          <GlassCard className="p-5" accent={isMyTeam ? theme.solid : null}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TeamDot team={teamKey} size={11} />
                <h3 className="text-xl font-bold">{t.name}</h3>
              </div>
              <span className="text-xs" style={{ color: K.dim }}>{t.players.length} لاعب</span>
            </div>

            {iAmCaptain ? (
              <div className="mb-4">
                <Eyebrow>✏️ اسم فريقك (اكتب واضغط Enter)</Eyebrow>
                <div className="relative">
                  <input
                    type="text"
                    value={teamNameInput}
                    onChange={(e) => {
                      isEditingTeamNameRef.current = true;
                      setTeamNameInput(e.target.value);
                    }}
                    onFocus={() => {
                      isEditingTeamNameRef.current = true;
                    }}
                    onBlur={() => {
                      isEditingTeamNameRef.current = false;
                      const clean = teamNameInput.trim();
                      if (clean && clean !== t.name) {
                        emit('trap_set_team_name', { name: clean });
                      } else if (!clean) {
                        setTeamNameInput(t.name);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.target.blur();
                    }}
                    maxLength={30}
                    placeholder="اسم الفريق"
                    className="w-full rounded-lg p-3 text-base font-bold outline-none transition"
                    style={{ background: K.panel2, border: `1.5px solid ${theme.solid}`, color: theme.solid }}
                  />
                  <span className="tr-num absolute bottom-1.5 left-3 text-[9px]" style={{ color: K.mute }}>
                    {teamNameInput.length}/30
                  </span>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <Eyebrow>القائد</Eyebrow>
                <p className="font-semibold" style={{ color: theme.solid }}>
                  {t.captainName || '— لم يتم اختياره —'}
                </p>
              </div>
            )}

            <div className="space-y-1.5 mb-4 min-h-[40px]">
              {t.players.length === 0 && <p className="text-xs italic" style={{ color: K.mute }}>لا يوجد لاعبون</p>}
              {t.players.map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-sm">
                  <span className="w-1.5 h-1.5" style={{ background: K.mute }} />
                  <span>{p.name}</span>
                  {p.id === t.captainId && <span className="text-xs">👑</span>}
                </div>
              ))}
            </div>

            {!me.isCaptain && (
              <div className="mt-2">
                {!captainsSelected ? (
                  <motion.div
                    className="w-full rounded-lg px-4 py-2 text-center text-xs font-bold"
                    style={{ border: `1px dashed ${K.lineHi}`, color: K.dim }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    🔒 في انتظار المُيسّر يختار القادة
                  </motion.div>
                ) : isMyTeam ? (
                  <GlassButton variant="neutral" size="sm" onClick={() => emit('trap_leave_team', {})} className="w-full">
                    اخرج من الفريق
                  </GlassButton>
                ) : (
                  <button
                    onClick={() => emit('trap_join_team', { team: teamKey })}
                    className="w-full px-4 py-2 text-sm font-bold rounded-lg"
                    style={{ background: theme.solid, color: K.bg }}
                  >
                    انضم لـ {t.name}
                  </button>
                )}
              </div>
            )}

            {iAmCaptain && (
              <p className="text-xs text-center mt-2 font-bold" style={{ color: theme.solid }}>
                ⭐ أنت قائد هذا الفريق
              </p>
            )}
          </GlassCard>
        </motion.div>
      );
    };

    const allPlayers = state.allPlayers || [];
    const onlinePlayers = allPlayers.filter((p) => p.isOnline);
    const unassignedOnline = onlinePlayers.filter((p) => !p.team);

    const ready =
      captainsSelected &&
      state.teams.A.players.length > 0 &&
      state.teams.B.players.length > 0 &&
      unassignedOnline.length === 0;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <GlassCard className="p-6 mb-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold mb-2">البس خصمك</h2>
          <p className="text-sm" style={{ color: K.dim }}>
            انضم لفريقك. الغرفة <span className="tr-num" style={{ color: K.mint }}>{roomCode}</span>
          </p>
        </GlassCard>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {renderTeam('A')}
          {renderTeam('B')}
        </div>

        <div className="text-center">
          {ready ? (
            <motion.p
              className="text-sm inline-flex items-center gap-2"
              style={{ color: K.mint }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="w-2 h-2" style={{ background: K.mint }} />
              في انتظار المُيسّر يبدأ المعركة...
            </motion.p>
          ) : !captainsSelected ? (
            <p className="text-sm" style={{ color: K.mute }}>في انتظار المُيسّر يختار القادة...</p>
          ) : unassignedOnline.length > 0 ? (
            <p className="text-sm" style={{ color: K.text }}>⏳ {unassignedOnline.length} لاعب لسه ما انضمش لفريق</p>
          ) : (
            <p className="text-sm" style={{ color: K.mute }}>في انتظار المُيسّر يبدأ المعركة...</p>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // DICE PHASE
  // ============================================================
  const renderDice = () => {
    const renderDie = (teamKey) => {
      const val = state.dice[teamKey];
      const isMyTeam = myTeam === teamKey;
      const amCaptain = me.isCaptain && isMyTeam;
      const canRoll = amCaptain && val === null;
      const theme = TEAM[teamKey];

      return (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: teamKey === 'A' ? 0.1 : 0.25 }}
          className="text-center"
        >
          <GlassCard className="p-6" accent={isMyTeam ? theme.solid : null}>
            <div className="flex items-center justify-center gap-2 mb-4">
              <TeamDot team={teamKey} size={10} />
              <h3 className="text-lg font-bold">{state.teams[teamKey].name}</h3>
            </div>

            <div className="flex justify-center mb-4">
              <Dice3D
                value={val}
                rolling={rollingTeam === teamKey}
                canRoll={canRoll}
                color={theme.solid}
                onRoll={() => emit('trap_roll_dice', {})}
              />
            </div>

            {canRoll && (
              <motion.p
                className="text-sm font-bold"
                style={{ color: theme.solid }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                👆 اضغط لرمي النرد
              </motion.p>
            )}
            {val !== null && !canRoll && <p className="text-xs" style={{ color: K.mute }}>تم الرمي</p>}
            {!amCaptain && val === null && <p className="text-xs" style={{ color: K.mute }}>في انتظار القائد...</p>}
          </GlassCard>
        </motion.div>
      );
    };

    const bothRolled = state.dice.A !== null && state.dice.B !== null;
    const revealed = state.diceResultRevealed === true;

    const tie = bothRolled && revealed && state.dice.A === state.dice.B;
    const winner =
      bothRolled && revealed && state.dice.A !== state.dice.B
        ? state.dice.A > state.dice.B
          ? 'A'
          : 'B'
        : null;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <motion.h2
          className="text-3xl sm:text-4xl font-bold text-center mb-8"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          🎲 من سيبدأ المعركة؟
        </motion.h2>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {renderDie('A')}
          {renderDie('B')}
        </div>

        <AnimatePresence mode="wait">
          {tie && (
            <motion.div
              key="tie"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <GlassCard className="p-4 inline-block" accent={K.text}>
                <p className="font-bold">🤝 تعادل! هترموا تاني...</p>
              </GlassCard>
            </motion.div>
          )}
          {winner && (
            <motion.div
              key="winner"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="text-center"
            >
              <GlassCard className="p-6 inline-block" accent={TEAM[winner].solid}>
                <p className="text-sm mb-1" style={{ color: K.dim }}>يبدأ المعركة</p>
                <p className="text-3xl font-bold" style={{ color: TEAM[winner].solid, textShadow: `0 0 20px ${TEAM[winner].solid}88` }}>
                  {state.teams[winner].name}
                </p>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // ============================================================
  // READY PHASE
  // ============================================================
  const renderReady = () => {
    const theme = TEAM[state.currentAnsweringTeam] || TEAM.A;
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <motion.div
            className="text-7xl mb-6 inline-block"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            ⚔️
          </motion.div>
          <p className="text-xs mb-4" style={{ color: K.mute }}>دور رقم {state.roundNumber}</p>
          <motion.h2
            className="text-5xl sm:text-6xl font-bold mb-6"
            style={{ color: theme.solid, textShadow: `0 0 36px ${theme.solid}88` }}
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {state.teams[state.currentAnsweringTeam]?.name}
          </motion.h2>
          <p className="text-xl font-bold" style={{ color: K.dim }}>استعدوا للمعركة...</p>
        </motion.div>
      </div>
    );
  };

  // ============================================================
  // PREVIEW
  // ============================================================
  const renderPreview = () => {
    const theme = TEAM[answeringTeam] || TEAM.A;
    const totalSeconds = Math.ceil((state.phaseDurations?.preview || 0) / 1000);

    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <motion.div className="text-center mb-6" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs mb-2" style={{ color: K.mute }}>دور فريق</p>
          <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: theme.solid, textShadow: `0 0 28px ${theme.solid}66` }}>
            {state.teams[answeringTeam]?.name}
          </h2>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}>
          <GlassCard className="p-8 sm:p-10 mb-8" accent={theme.solid}>
            <Eyebrow>السؤال</Eyebrow>
            <h3 className="text-2xl sm:text-3xl font-bold leading-relaxed">{state.currentQuestion?.question}</h3>
          </GlassCard>
        </motion.div>

        <div className="flex flex-col items-center gap-3">
          <CountdownRing value={previewLeft} total={totalSeconds} color={theme.solid} size={140} label="ثانية" />
          <motion.p
            className="text-sm"
            style={{ color: K.dim }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            استعدوا...
          </motion.p>
        </div>
      </div>
    );
  };

  // ============================================================
  // WRITING
  // ============================================================
  const renderWriting = () => {
    const totalSeconds = Math.ceil((state.phaseDurations?.writing || 0) / 1000);
    const answeringTheme = TEAM[answeringTeam] || TEAM.A;
    const writerTheme = TEAM[answeringTeam === 'A' ? 'B' : 'A'] || TEAM.B;

    if (amAnswering) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-6 relative">
          <motion.div
            className="fixed inset-0 pointer-events-none z-0"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ background: `radial-gradient(circle at center, rgba(255,76,43,0.14), transparent 60%)` }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="relative z-10"
          >
            <GlassCard className="p-8 sm:p-12 text-center" accent={K.warn}>
              <motion.div
                className="text-6xl mb-4"
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ⚠️
              </motion.div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-3" style={{ color: K.warn }}>
                الفريق التاني بيوقعك!
              </h2>
              <p className="mb-8 max-w-md mx-auto" style={{ color: K.dim }}>
                هيختاروا إجابات من عندهم عشان يلخبطوك. ركز وخلي بالك من كل كلمة...
              </p>

              <CountdownRing value={writingLeft} total={totalSeconds} color={K.text} size={160} label="ثانية" />
            </GlassCard>
          </motion.div>
        </div>
      );
    }

    if (amWriter) {
      const progress = state.submissionProgress || { submitted: 0, total: 0 };
      const pct = progress.total > 0 ? (progress.submitted / progress.total) * 100 : 0;

      return (
        <div className="max-w-2xl mx-auto px-4 py-6">
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard className="p-5 mb-4" accent={answeringTheme.solid}>
              <Eyebrow>السؤال المطروح على الخصم</Eyebrow>
              <p className="text-lg font-bold leading-relaxed">{state.currentQuestion?.question}</p>
            </GlassCard>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
            <GlassCard className="p-6 mb-4" accent={writerTheme.solid}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">✍️</span>
                <h3 className="text-lg font-bold" style={{ color: writerTheme.solid }}>اكتب إجابة مضللة</h3>
              </div>
              <p className="text-xs mb-4" style={{ color: K.dim }}>
                الفريق التاني مش هيشوف اسمك. خليه يختار إجابتك بدل الصح.
              </p>

              <AnimatePresence mode="wait">
                {!localSubmitted ? (
                  <motion.div
                    key="input"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-3"
                  >
                    <div className="relative">
                      <input
                        type="text"
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        maxLength={100}
                        placeholder="اكتب إجابتك..."
                        autoFocus
                        className="w-full rounded-lg p-4 text-lg outline-none transition"
                        style={{ background: K.panel2, border: `1.5px solid ${K.lineHi}`, color: K.text }}
                        onFocus={(e) => (e.target.style.borderColor = K.mint)}
                        onBlur={(e) => (e.target.style.borderColor = K.lineHi)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && answerText.trim()) {
                            emit('trap_submit_answer', { text: answerText.trim() });
                            setLocalSubmitted(true);
                          }
                        }}
                      />
                      <span className="tr-num absolute bottom-2 left-3 text-[10px]" style={{ color: K.mute }}>
                        {answerText.length}/100
                      </span>
                    </div>
                    <GlassButton
                      variant="primary"
                      size="md"
                      disabled={!answerText.trim()}
                      onClick={() => {
                        emit('trap_submit_answer', { text: answerText.trim() });
                        setLocalSubmitted(true);
                      }}
                      className="w-full"
                    >
                      إرسال الإجابة
                    </GlassButton>
                  </motion.div>
                ) : (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                    <motion.div
                      className="text-6xl mb-3"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    >
                      ✅
                    </motion.div>
                    <p className="font-bold" style={{ color: K.mint }}>تم إرسال إجابتك</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          </motion.div>

          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs" style={{ color: K.dim }}>
                <span className="tr-num font-bold text-base" style={{ color: K.mint }}>{progress.submitted}</span>
                <span className="tr-num" style={{ color: K.mute }}> / {progress.total}</span> إجابات
              </p>
              <CountdownRing value={writingLeft} total={totalSeconds} color={K.text} size={70} />
            </div>
            <div className="h-1.5 overflow-hidden" style={{ background: K.line }}>
              <motion.div
                className="h-full"
                style={{ background: K.mint, boxShadow: `0 0 10px ${K.mint}` }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </GlassCard>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 text-center">
        <GlassCard className="p-8" accent={answeringTheme.solid}>
          <motion.div className="text-5xl mb-4" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            👀
          </motion.div>
          <p className="mb-6" style={{ color: K.dim }}>
            الفريق{' '}
            <span style={{ color: answeringTheme.solid }} className="font-bold">
              {state.teams[answeringTeam]?.name}
            </span>{' '}
            بيستنى الفريق التاني يكتب...
          </p>
          <CountdownRing value={writingLeft} total={totalSeconds} color={K.text} size={120} />
        </GlassCard>
      </div>
    );
  };

  // ============================================================
  // CHOOSING
  // ============================================================
  const renderChoosing = () => {
    const answers = state.currentAnswers || [];
    const teamPlayers = state.teams[answeringTeam]?.players || [];
    const teamObj = state.teams[answeringTeam];
    const captainOnline = teamObj?.captainOnline;

    const isFallback = !captainOnline && teamPlayers[0]?.id === me.id;
    const isOnlyOne = teamPlayers.length === 1;
    const canChoose = amAnswering && (me.isCaptain || isFallback || isOnlyOne);

    const theme = TEAM[answeringTeam] || TEAM.A;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-5 mb-6" accent={theme.solid}>
            <Eyebrow>السؤال</Eyebrow>
            <h3 className="text-lg font-bold leading-relaxed">{state.currentQuestion?.question}</h3>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-lg font-bold">
                {amAnswering ? '🎯 اختر الإجابة الصحيحة' : '👀 في انتظار اختيار الفريق'}
              </h3>
              {amAnswering && !canChoose && !isFallback && (
                <motion.p className="text-xs" style={{ color: K.text }} animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.5, repeat: Infinity }}>
                  ⚠️ القائد فقط يختار
                </motion.p>
              )}
              {amAnswering && isFallback && (
                <motion.p className="text-xs" style={{ color: K.mint }} animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.5, repeat: Infinity }}>
                  ⭐ أنت البديل — القائد غير متصل
                </motion.p>
              )}
            </div>

            <div className="grid gap-3">
              {answers.map((a, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  whileHover={canChoose ? { x: 4 } : {}}
                  whileTap={canChoose ? { scale: 0.98 } : {}}
                  disabled={!canChoose}
                  onClick={() => canChoose && emit('trap_choose_answer', { answerIndex: i })}
                  className={`relative text-right rounded-lg p-4 text-lg font-semibold transition ${
                    canChoose ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  style={{
                    background: K.panel2,
                    border: `1.5px solid ${canChoose ? theme.solid : K.line}`,
                    opacity: canChoose ? 1 : 0.75,
                  }}
                >
                  <span className="inline-flex items-center gap-3">
                    <span
                      className="w-8 h-8 rounded flex items-center justify-center text-sm font-bold"
                      style={{ background: `rgba(${theme.glowRgb},0.16)`, border: `1px solid ${theme.solid}`, color: theme.solid }}
                    >
                      {['أ', 'ب', 'ج', 'د', 'هـ', 'و'][i] || i + 1}
                    </span>
                    <span>{a.text}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    );
  };

  // ============================================================
  // REVEAL
  // ============================================================
  const renderReveal = () => {
    const answers = state.currentAnswers || [];
    const correctIdx = state.correctIndex;
    const chosenIdx = state.chosenAnswerIndex;
    const won = state.roundWinnerTeam === answeringTeam;
    const theme = TEAM[answeringTeam] || TEAM.A;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <motion.div
            className="text-6xl mb-3 inline-block"
            animate={won ? { scale: [1, 1.2, 1] } : { x: [0, -10, 10, -5, 5, 0] }}
            transition={{ duration: won ? 1 : 0.5 }}
          >
            {won ? '🎉' : '😬'}
          </motion.div>
          <h2
            className="text-3xl sm:text-4xl font-bold mb-2"
            style={{ color: won ? K.mint : K.warn, textShadow: `0 0 28px ${won ? 'rgba(61,245,166,0.6)' : 'rgba(255,76,43,0.6)'}` }}
          >
            {won ? '✅ إجابة صحيحة!' : '❌ إجابة غلط'}
          </h2>
          <p className="text-sm" style={{ color: K.dim }}>
            {state.teams[answeringTeam]?.name} {won ? 'كسب نقطة!' : 'مضافش نقطة'}
          </p>
        </motion.div>

        <div className="grid gap-3 mb-6">
          {answers.map((a, i) => {
            const isCorrect = i === correctIdx;
            const wasChosen = i === chosenIdx && !isCorrect;
            const col = isCorrect ? K.mint : wasChosen ? K.warn : K.line;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}>
                <div
                  className="relative rounded-lg p-4 overflow-hidden"
                  style={{
                    border: `2px solid ${col}`,
                    background: isCorrect ? 'rgba(61,245,166,0.10)' : wasChosen ? 'rgba(255,76,43,0.10)' : K.panel,
                    boxShadow: isCorrect ? '0 0 36px -12px rgba(61,245,166,0.8)' : wasChosen ? '0 0 36px -12px rgba(255,76,43,0.8)' : 'none',
                  }}
                >
                  <div className="relative flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold">{a.text}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      {isCorrect && (
                        <motion.span
                          className="text-3xl"
                          style={{ color: K.mint }}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 400, delay: i * 0.12 + 0.2 }}
                        >
                          ✓
                        </motion.span>
                      )}
                      {wasChosen && (
                        <motion.span
                          className="text-3xl"
                          style={{ color: K.warn }}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 400, delay: i * 0.12 + 0.2 }}
                        >
                          ✗
                        </motion.span>
                      )}
                    </div>
                  </div>
                  {a.authorName && (
                    <p className="text-xs mt-1.5" style={{ color: K.dim }}>
                      {a.authorName === 'النظام' ? '⚙️ النظام' : `✍️ ${a.authorName}`}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <CountdownRing
            value={revealLeft}
            total={Math.ceil((state.phaseDurations?.reveal || 0) / 1000)}
            color={theme.solid}
            size={100}
            label="للدور التالي"
          />
        </div>
      </div>
    );
  };

  // ============================================================
  // GAME OVER
  // ============================================================
  const renderGameOver = () => {
    const winner = state.winnerTeam;
    const theme = TEAM[winner] || TEAM.A;

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 relative">
        <Confetti />

        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="relative z-30 text-center"
        >
          <motion.div
            className="text-8xl mb-4"
            animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🏆
          </motion.div>
          <p className="text-xs mb-3" style={{ color: K.mute }}>الفائز</p>
          <motion.h2
            className="text-5xl sm:text-6xl font-bold mb-4"
            style={{ color: theme.solid, textShadow: `0 0 40px ${theme.solid}99` }}
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {state.teams[winner]?.name}
          </motion.h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4 my-8 relative z-30"
        >
          {['A', 'B'].map((teamKey) => {
            const t = state.teams[teamKey];
            const th = TEAM[teamKey];
            const isWinner = teamKey === winner;
            return (
              <GlassCard key={teamKey} className={`p-5 text-center ${isWinner ? '' : 'opacity-60'}`} accent={isWinner ? th.solid : null}>
                <p className="text-xs mb-2 flex items-center gap-1.5 justify-center" style={{ color: K.dim }}>
                  <TeamDot team={teamKey} size={7} />
                  {t.name}
                </p>
                <motion.p
                  className="tr-num text-5xl font-bold"
                  style={{ color: isWinner ? th.solid : K.text }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
                >
                  {t.score}
                </motion.p>
              </GlassCard>
            );
          })}
        </motion.div>

        {me.isAdmin && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="relative z-30">
            <GlassButton variant="success" size="lg" onClick={() => emit('trap_reset_game', {})} className="w-full">
              🔄 العب تاني
            </GlassButton>
          </motion.div>
        )}
      </div>
    );
  };

  // ============================================================
  // MAIN RENDER
  // ============================================================
  return (
    <div dir="rtl" className="tr-root relative min-h-screen overflow-hidden" style={{ color: K.text }}>
      <FontStyle />
      <BackgroundFX answeringTeam={answeringTeam} />

      {renderHUD()}

      <div className="relative z-10 pt-6 pb-12">
        <AnimatePresence mode="wait">
          {phase === 'lobby' && (
            <PhaseWrapper phaseKey="lobby">{me.isAdmin ? renderAdminLobby() : renderPlayerLobby()}</PhaseWrapper>
          )}
          {phase === 'dice' && <PhaseWrapper phaseKey="dice">{renderDice()}</PhaseWrapper>}
          {phase === 'ready' && <PhaseWrapper phaseKey="ready">{renderReady()}</PhaseWrapper>}
          {phase === 'preview' && <PhaseWrapper phaseKey="preview">{renderPreview()}</PhaseWrapper>}
          {phase === 'writing' && <PhaseWrapper phaseKey="writing">{renderWriting()}</PhaseWrapper>}
          {phase === 'choosing' && <PhaseWrapper phaseKey="choosing">{renderChoosing()}</PhaseWrapper>}
          {phase === 'reveal' && <PhaseWrapper phaseKey="reveal">{renderReveal()}</PhaseWrapper>}
          {phase === 'gameover' && <PhaseWrapper phaseKey="gameover">{renderGameOver()}</PhaseWrapper>}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
          >
            <div
              className="rounded-lg px-6 py-3 font-bold"
              style={{ background: K.warn, color: K.bg, boxShadow: `0 0 30px -6px ${K.warn}` }}
            >
              ⚠️ {error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}