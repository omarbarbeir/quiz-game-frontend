// components/WhoamiRound.jsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaSignOutAlt, FaCrown, FaPlus, FaMinus,
  FaRandom, FaRedo, FaUsers, FaImage
} from 'react-icons/fa';

/* ─────────────────────────────────────────────
   🎨 Tokens — "ملف تحريات": زيتوني غامق + رملي + أصفر
   Palettes: #D8C3A0 #5B5E3C #FFD21F  (+ #E4002B للأحمر)
───────────────────────────────────────────── */
const O = {
  bg0: '#14150C',
  bg1: '#1E2014',
  bg2: '#2A2C1B',
  olive: '#5B5E3C',
  sand: '#D8C3A0',
  sandRgb: '216,195,160',
  yellow: '#FFD21F',
  yellowRgb: '255,210,31',
  red: '#E4002B',
  redRgb: '228,0,43',
};

const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
    .wh-root { font-family: 'Cairo', system-ui, sans-serif; }
    .wh-mono { font-family: 'IBM Plex Mono', 'Courier New', monospace; }
  `}</style>
);

/* ─────────────────────────────────────────────
   Glass primitives
───────────────────────────────────────────── */
function GlassCard({ children, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{
        background: `rgba(${O.sandRgb},0.06)`,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: `1px solid rgba(${O.sandRgb},0.18)`,
        boxShadow: `inset 0 1px 0 rgba(${O.sandRgb},0.10), 0 8px 32px rgba(0,0,0,0.5)`,
      }}
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-1/2 -left-1/2 w-full h-full rotate-[25deg] blur-sm"
          style={{ background: `linear-gradient(135deg, rgba(${O.sandRgb},0.08), transparent)` }}
        />
      </div>
      {children}
    </div>
  );
}

const BTN = {
  default: {
    border: `1px solid rgba(${O.sandRgb},0.35)`,
    color: O.sand,
    background: `rgba(${O.sandRgb},0.06)`,
  },
  distribute: {
    border: `1px solid ${O.yellow}`,
    color: O.bg0,
    background: `linear-gradient(180deg, #FFE066, ${O.yellow})`,
    boxShadow: `0 10px 26px -10px rgba(${O.yellowRgb},0.7)`,
  },
  reset: {
    border: `1px solid rgba(${O.redRgb},0.7)`,
    color: '#FF8A9C',
    background: `rgba(${O.redRgb},0.12)`,
  },
  next: {
    border: `1px solid rgba(${O.sandRgb},0.5)`,
    color: O.sand,
    background: 'rgba(91,94,60,0.35)',
  },
};

function NeonButton({ children, onClick, disabled, variant = 'default', className = '' }) {
  const v = BTN[variant] || BTN.default;
  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      whileHover={disabled ? {} : { scale: 1.04, y: -1 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className={`relative overflow-hidden px-4 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-colors duration-200 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      style={{
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 4px 16px rgba(0,0,0,0.4)`,
        ...v,
      }}
    >
      <span className="relative z-10 flex items-center justify-center gap-1.5">{children}</span>
    </motion.button>
  );
}

/* ─────────────────────────────────────────────
   Particles — لون ثابت لكل نقطة (من غير وميض)
───────────────────────────────────────────── */
function ParticleField() {
  const canvasRef = React.useRef(null);
  React.useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const dots = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.3 + 0.3,
      dx: (Math.random() - 0.5) * 0.26, dy: (Math.random() - 0.5) * 0.26,
      alpha: Math.random() * 0.5 + 0.15,
      rgb: Math.random() > 0.7 ? O.yellowRgb : O.sandRgb,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach((d) => {
        d.x += d.dx; d.y += d.dy;
        if (d.x < 0) d.x = canvas.width;
        if (d.x > canvas.width) d.x = 0;
        if (d.y < 0) d.y = canvas.height;
        if (d.y > canvas.height) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${d.rgb},${d.alpha})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" style={{ opacity: 0.5 }} />;
}

function NoirOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 25%, rgba(10,11,5,0.82) 100%)' }} />
      <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,#000 2px,#000 4px)' }} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   ScoreStrip
───────────────────────────────────────────── */
function ScoreStrip({ players, isAdmin, onScoreChange }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return (
    <GlassCard className="px-5 py-3 max-w-md w-full">
      <p className="text-[10px] tracking-[0.3em] uppercase mb-3" style={{ color: `rgba(${O.sandRgb},0.55)` }}>الترتيب</p>
      <div className="space-y-2">
        {sorted.map((p, i) => (
          <div key={p.id} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="wh-mono text-xs w-4 shrink-0" style={{ color: `rgba(${O.sandRgb},0.4)` }}>{i + 1}</span>
              <span className="text-sm flex items-center gap-1 truncate" style={{ color: O.sand }}>
                {p.isAdmin && <FaCrown className="text-[10px] shrink-0" style={{ color: O.yellow }} />}
                <span className="truncate">{p.name}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isAdmin && onScoreChange && (
                <button
                  onClick={() => onScoreChange(p.id, -1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
                  style={{ background: `rgba(${O.redRgb},0.18)`, border: `1px solid rgba(${O.redRgb},0.6)`, color: '#FF8A9C' }}
                >
                  <FaMinus className="text-[10px]" />
                </button>
              )}
              <span
                className="wh-mono text-xs font-bold px-2.5 py-0.5 rounded-full min-w-[36px] text-center"
                style={
                  i === 0
                    ? { border: `1px solid ${O.yellow}`, color: O.yellow, background: `rgba(${O.yellowRgb},0.12)` }
                    : { border: `1px solid rgba(${O.sandRgb},0.2)`, color: `rgba(${O.sandRgb},0.6)` }
                }
              >
                {p.score}
              </span>
              {isAdmin && onScoreChange && (
                <button
                  onClick={() => onScoreChange(p.id, 1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
                  style={{ background: `rgba(${O.yellowRgb},0.15)`, border: `1px solid rgba(${O.yellowRgb},0.6)`, color: O.yellow }}
                >
                  <FaPlus className="text-[10px]" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

/* ─────────────────────────────────────────────
   Intro overlay
───────────────────────────────────────────── */
function IntroStep({ n, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="font-bold text-xl" style={{ color: O.yellow }}>{n}</span>
      <p className="leading-relaxed" style={{ color: O.sand }}>{children}</p>
    </div>
  );
}

const Em = ({ children }) => <span className="font-bold" style={{ color: O.yellow }}>{children}</span>;

function IntroOverlay({ onDismiss, isAdmin }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 cursor-pointer"
      style={{ background: 'rgba(14,15,8,0.94)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      onClick={onDismiss}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="max-w-lg text-center px-6"
      >
        <div className="text-7xl mb-6">🖼️</div>
        <h2 className="text-3xl font-bold mb-6" style={{ color: O.sand }}>أنا مين؟</h2>

        <div
          className="space-y-4 text-right rounded-2xl p-6 mb-6"
          style={{ background: `rgba(${O.sandRgb},0.06)`, border: `1px solid rgba(${O.sandRgb},0.22)` }}
        >
          {isAdmin ? (
            <>
              <IntroStep n="١">اختر الفئة (أكل / ممثلين / كورة) واضغط <Em>توزيع</Em></IntroStep>
              <IntroStep n="٢">كل لاعب هيستلم صورة <Em>سرية</Em></IntroStep>
              <IntroStep n="٣">وزّع نقاط بـ <Em>+ / -</Em> حسب الإجابات</IntroStep>
            </>
          ) : (
            <>
              <IntroStep n="١">هتستلم صورة <Em>سرية</Em> على موبايلك</IntroStep>
              <IntroStep n="٢">لفّ موبايلك عشان محدش يشوف، واسأل صحابك</IntroStep>
              <IntroStep n="٣">خمّن أنت مين / إيه اللي في الصورة</IntroStep>
            </>
          )}
        </div>

        <motion.p
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-sm"
          style={{ color: `rgba(${O.sandRgb},0.7)` }}
        >
          اضغط في أي مكان للمتابعة
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   MAIN
───────────────────────────────────────────── */
export default function WhoamiRound({
  currentQuestion,
  players,
  playerId,
  isAdmin,
  socket,
  roomCode,
  onLeaveRoom,
  onScoreChange,
}) {
  const [showIntro, setShowIntro] = useState(true);
  const [selectedSub, setSelectedSub] = useState('food');
  const [myImage, setMyImage] = useState(null);
  const [distributed, setDistributed] = useState(false);

  const publicUrl = process.env.PUBLIC_URL || '';

  // استقبال صورة اللاعب من السيرفر
  useEffect(() => {
    if (!socket) return;

    const onYourImage = (data) => {
      if (data.playerId === playerId) {
        setMyImage(data.question);
        setDistributed(true);
      }
    };

    const onDistributed = () => {
      setDistributed(true);
    };

    const onResetDone = () => {
      setMyImage(null);
      setDistributed(false);
    };

    socket.on('whoami_your_image', onYourImage);
    socket.on('whoami_distributed', onDistributed);
    socket.on('whoami_reset_done', onResetDone);

    return () => {
      socket.off('whoami_your_image', onYourImage);
      socket.off('whoami_distributed', onDistributed);
      socket.off('whoami_reset_done', onResetDone);
    };
  }, [socket, playerId]);

  const handleDistribute = () => {
    socket.emit('whoami_distribute', { roomCode, subcategory: selectedSub });
  };

  const handleReset = () => {
    socket.emit('whoami_reset', { roomCode });
  };

  const subcategories = [
    { id: 'food',     name: 'أكل',    icon: '🍽️' },
    { id: 'actors',   name: 'ممثلين', icon: '🎬' },
    { id: 'football', name: 'كورة',   icon: '⚽' },
  ];

  return (
    <div
      dir="rtl"
      className="wh-root fixed inset-0 z-40 flex flex-col overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${O.bg0} 0%, ${O.bg1} 45%, ${O.bg2} 75%, ${O.bg0} 100%)`,
        color: O.sand,
      }}
    >
      <FontStyle />
      <ParticleField />
      <NoirOverlay />

      <AnimatePresence>
        {showIntro && (
          <IntroOverlay isAdmin={isAdmin} onDismiss={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      <div
        className="pointer-events-none fixed"
        style={{
          width: 650, height: 650, borderRadius: '50%',
          background: `radial-gradient(circle, rgba(${O.yellowRgb},0.10) 0%, transparent 70%)`,
          top: '50%', left: '50%',
          transform: 'translate(-50%, -60%)',
          filter: 'blur(50px)',
        }}
      />

      {/* top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <FaImage className="text-sm" style={{ color: O.yellow }} />
          <span className="text-[10px] tracking-[0.3em] uppercase" style={{ color: `rgba(${O.sandRgb},0.55)` }}>أنا مين</span>
          <span className="w-px h-4" style={{ background: `rgba(${O.sandRgb},0.25)` }} />
          <span className="text-xs" style={{ color: `rgba(${O.sandRgb},0.55)` }}>{players.length} لاعبين</span>
        </div>
        <div
          className="wh-mono flex items-center gap-2 px-4 py-1.5 rounded-full text-xs tracking-widest"
          style={{
            border: `1px solid rgba(${O.sandRgb},0.3)`,
            background: `rgba(${O.sandRgb},0.08)`,
            color: O.sand,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: O.yellow }} />
          {roomCode}
        </div>
        <button
          onClick={onLeaveRoom}
          className="transition-opacity text-xs tracking-wide flex items-center gap-1 opacity-50 hover:opacity-100"
          style={{ color: O.sand }}
        >
          <FaSignOutAlt className="text-[10px]" /> خروج
        </button>
      </div>

      {/* headline */}
      <div className="relative z-10 text-center pt-3 pb-4 px-6">
        <motion.h1
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-extrabold tracking-tight mb-1"
          style={{ color: O.sand, textShadow: `0 0 22px rgba(${O.yellowRgb},0.30)` }}
        >
          أنا مين؟
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-[10px] tracking-[0.35em] uppercase"
          style={{ color: `rgba(${O.sandRgb},0.45)` }}
        >
          {isAdmin ? 'لوحة التحكم' : 'شاشة اللاعب'}
        </motion.p>
      </div>

      {/* main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 gap-4 overflow-y-auto pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="w-full flex flex-col items-center gap-4 max-w-2xl"
        >

          {/* ═══════ ADMIN: distribute controls (قبل التوزيع) ═══════ */}
          {isAdmin && !distributed && (
            <GlassCard className="p-6 w-full max-w-md">
              <p className="text-[10px] tracking-[0.3em] uppercase text-center mb-4" style={{ color: `rgba(${O.sandRgb},0.6)` }}>
                اختر الفئة ووزّع الصور
              </p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {subcategories.map((sub) => {
                  const active = selectedSub === sub.id;
                  return (
                    <motion.button
                      key={sub.id}
                      onClick={() => setSelectedSub(sub.id)}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="relative py-3 rounded-xl font-bold text-sm transition-all"
                      style={
                        active
                          ? {
                              border: `1.5px solid ${O.yellow}`,
                              background: `rgba(${O.yellowRgb},0.14)`,
                              color: O.yellow,
                              boxShadow: `0 0 20px rgba(${O.yellowRgb},0.25)`,
                            }
                          : {
                              border: `1px solid rgba(${O.sandRgb},0.25)`,
                              background: `rgba(${O.sandRgb},0.05)`,
                              color: `rgba(${O.sandRgb},0.75)`,
                            }
                      }
                    >
                      <div className="text-2xl mb-1">{sub.icon}</div>
                      {sub.name}
                    </motion.button>
                  );
                })}
              </div>

              <NeonButton
                variant="distribute"
                onClick={handleDistribute}
                className="w-full !py-3.5 !text-sm"
              >
                <FaRandom /> وزّع الصور على اللاعبين
              </NeonButton>
            </GlassCard>
          )}

          {/* ═══════ After distribute: admin reset + info ═══════ */}
          {isAdmin && distributed && (
            <GlassCard className="p-4 w-full max-w-md flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaUsers style={{ color: O.yellow }} />
                <span className="text-sm" style={{ color: O.sand }}>
                  تم توزيع الصور على <span className="font-bold" style={{ color: O.yellow }}>{players.length}</span> لاعبين
                </span>
              </div>
              <NeonButton variant="reset" onClick={handleReset} className="!py-2 !px-3">
                <FaRedo /> جولة جديدة
              </NeonButton>
            </GlassCard>
          )}

          {/* ═══════ Player / Admin own image ═══════ */}
          {distributed && myImage && (
            <GlassCard className="p-6 w-full max-w-md text-center">
              <p className="text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: `rgba(${O.sandRgb},0.55)` }}>
                صورتك السرية 🤫
              </p>

              <div className="mb-4">
                <img
                  src={`${publicUrl}${myImage.image}`}
                  alt="Your secret"
                  className="w-full max-h-[40vh] object-contain rounded-xl shadow-lg"
                  style={{ background: 'rgba(0,0,0,0.3)' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>

              {/* ✅ الإجابة دائمًا ظاهرة */}
              <div className="pt-3" style={{ borderTop: `1px solid rgba(${O.sandRgb},0.25)` }}>
                <p className="text-[10px] tracking-widest uppercase mb-2" style={{ color: `rgba(${O.sandRgb},0.55)` }}>
                  الإجابة
                </p>
                <p
                  className="text-4xl font-extrabold"
                  style={{ color: O.yellow, textShadow: `0 0 22px rgba(${O.yellowRgb},0.45)` }}
                >
                  {myImage.answer}
                </p>
              </div>
            </GlassCard>
          )}

          {/* ═══════ Player waiting state (not distributed yet) ═══════ */}
          {!isAdmin && !distributed && (
            <GlassCard className="p-10 w-full max-w-md text-center">
              <div className="flex justify-center mb-5">
                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                  style={{
                    background: `radial-gradient(circle, rgba(${O.yellowRgb},0.22), rgba(91,94,60,0.2))`,
                    border: `2px solid rgba(${O.yellowRgb},0.4)`,
                    boxShadow: `0 0 60px rgba(${O.yellowRgb},0.22)`,
                  }}
                >
                  <FaImage className="text-3xl" style={{ color: O.yellow }} />
                </motion.div>
              </div>
              <p className="text-lg font-bold mb-1" style={{ color: O.sand }}>⏳ في انتظار التوزيع</p>
              <p className="text-xs tracking-widest" style={{ color: `rgba(${O.sandRgb},0.5)` }}>
                الأدمن هيوزّع الصور قريب...
              </p>
            </GlassCard>
          )}

          {/* Score strip */}
          <div className="flex justify-center w-full">
            <ScoreStrip
              players={players}
              isAdmin={isAdmin}
              onScoreChange={onScoreChange}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}