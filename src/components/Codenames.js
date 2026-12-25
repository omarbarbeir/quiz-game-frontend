import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// =====================================================
// 🎨 Design tokens — "ملف سري" : ورق فاتح + أحمر/أزرق صريحين
// Palette: #F8FAFC  #2C99D5  #EB2F33  (+ #080F1B حبر, #D8C3A0 رملي, #FFD21F هايلايتر)
// =====================================================
const C = {
  paper: '#1F2A44',      // خلفية كحلي دافي
  paper2: '#E9DFC6',     // درجة أغمق من الكريمي جوه الكروت
  card: '#F3EAD7',       // كريمي
  tile: '#FBF6EA',       // بطاقة الكلمة قبل ما تتكشف
  line: '#D9CDB2',
  lineDeep: '#BFB08F',
  ink: '#1F2A44',
  inkDim: '#4B5675',
  inkMute: '#6A7290',
  onBg: '#F3EAD7',       // نص مباشرة على الخلفية
  onBgDim: '#AEB6CC',
  red: '#FF3B3B',
  redDeep: '#B81F1F',
  redTint: '#F6D5C8',
  blue: '#2C99D5',
  blueDeep: '#1A6E9C',
  blueTint: '#CFE2E3',
  sand: '#CDB88F',
  sandDeep: '#9C8760',
  sandTint: '#E9DFC6',
  gold: '#FFD21F',
  goldDeep: '#C9A100',
};

const TEAM_LABEL = { red: 'الفريق الأحمر', blue: 'الفريق الأزرق' };
const TEAM_COLOR = { red: C.red, blue: C.blue };

// =====================================================
// 🔤 Font
// =====================================================
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;800;900&display=swap');
    .cn-root { font-family: 'Noto Kufi Arabic', 'Cairo', system-ui, sans-serif; }
    .cn-scroll::-webkit-scrollbar { width: 6px; }
    .cn-scroll::-webkit-scrollbar-thumb { background: ${C.lineDeep}; border-radius: 6px; }
  `}</style>
);

// =====================================================
// 🔊 Sounds
// =====================================================
function useSoundEffects() {
  const ref = useRef({});
  useEffect(() => {
    const files = {
      correct: '/sounds/correct.mp3',
      wrong: '/sounds/wrong.mp3',
      ready: '/sounds/ready.mp3',
      win: '/sounds/win.mp3',
      tick: '/sounds/tick.mp3',
    };
    Object.entries(files).forEach(([k, p]) => {
      try {
        const a = new Audio(p);
        a.preload = 'auto';
        a.volume = 0.5;
        ref.current[k] = a;
      } catch {}
    });
  }, []);
  const play = useCallback((k) => {
    try {
      const a = ref.current[k];
      if (!a) return;
      a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }, []);
  const stopAll = useCallback(() => {
    try {
      Object.values(ref.current).forEach((a) => {
        if (!a) return;
        a.pause();
        a.currentTime = 0;
      });
    } catch {}
  }, []);
  return { play, stopAll };
}

// =====================================================
// 🗂️ Background — ورق مرقّط + شريط أحمر/أزرق فوق
// =====================================================
const BackgroundFX = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    <div
      className="absolute inset-0"
      style={{
        background: C.paper,
        backgroundImage: `radial-gradient(#2E3B5F 1.2px, transparent 1.2px)`,
        backgroundSize: '22px 22px',
      }}
    />
    <div
      className="absolute inset-0"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(243,234,215,0.10), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.35), transparent 60%)' }}
    />
    <div className="absolute top-0 inset-x-0 h-1.5 flex">
      <div className="flex-1" style={{ background: C.red }} />
      <div className="flex-1" style={{ background: C.blue }} />
    </div>
  </div>
);

// =====================================================
// 🔘 Button — زرار ملموس بضلّ سفلي صلب
// =====================================================
const BTN = {
  ink:   { bg: C.ink,  fg: '#fff',  bd: C.ink,      sh: '#000' },
  red:   { bg: C.red,  fg: '#fff',  bd: C.red,      sh: C.redDeep },
  blue:  { bg: C.blue, fg: '#fff',  bd: C.blue,     sh: C.blueDeep },
  gold:  { bg: C.gold, fg: C.ink,   bd: C.gold,     sh: C.goldDeep },
  ghost: { bg: C.tile, fg: C.ink,   bd: C.lineDeep, sh: '#A89B7C' },
};
const VARIANT_MAP = { primary: 'gold', success: 'gold', amber: 'gold', neutral: 'ghost' };
const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

// الزرار المقفول: عنصر عادي (مش <button disabled>) عشان مفيش CSS عام يخفيه،
// وبلون صلب واضح دايمًا — باين من غير ما حد يقف عليه.
const LockedButton = ({ children, size = 'md', className = '' }) => (
  <div
    role="button"
    aria-disabled="true"
    tabIndex={-1}
    className={`relative rounded-xl font-extrabold select-none cursor-not-allowed ${SIZES[size]} ${className}`}
    style={{
      display: 'block',
      opacity: 1,
      visibility: 'visible',
      background: '#3A4768',
      color: '#E3E7F2',
      border: '2px dashed #8C98BA',
      boxShadow: '0 0 0 1px rgba(0,0,0,0.25)',
      textAlign: 'center',
    }}
  >
    <span className="flex items-center justify-center gap-2">
      <span aria-hidden>🔒</span>
      {children}
    </span>
  </div>
);

const GlassButton = ({ children, onClick, disabled, variant = 'primary', size = 'md', className = '' }) => {
  const v = BTN[VARIANT_MAP[variant] || variant] || BTN.ink;
  if (disabled) return <LockedButton size={size} className={className}>{children}</LockedButton>;
  // الزرار المقفول لسه باين وواضح (مش بيختفي) — بس مش بيتضغط
  const style = disabled
    ? {
        background: '#3A4768',
        color: '#C9CEDD',
        border: '2px dashed #6C7898',
        boxShadow: 'none',
      }
    : {
        background: v.bg,
        color: v.fg,
        border: `2px solid ${v.bd}`,
        boxShadow: `0 4px 0 ${v.sh}`,
      };
  return (
    <motion.button
      whileHover={!disabled ? { y: -1 } : {}}
      whileTap={!disabled ? { y: 3, boxShadow: `0 1px 0 ${v.sh}` } : {}}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`relative rounded-xl font-extrabold ${SIZES[size]} ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      style={style}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
};

// =====================================================
// 🪪 Panel — كارت أبيض بحد وضلّ صلب
// =====================================================
const GlassCard = ({ children, className = '', accent = null }) => (
  <div
    className={`relative rounded-2xl ${className}`}
    style={{
      background: C.card,
      color: C.ink,
      border: `2px solid ${accent || C.line}`,
      boxShadow: `0 4px 0 ${accent ? accent + '88' : '#121A30'}`,
    }}
  >
    {children}
  </div>
);

// =====================================================
// 🎊 Confetti
// =====================================================
const Confetti = () => {
  const colors = [C.red, C.blue, C.gold, C.ink, C.sand];
  const pieces = Array.from({ length: 70 });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-20">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 1.5;
        const dur = 3 + Math.random() * 2;
        const c = colors[Math.floor(Math.random() * colors.length)];
        const s = 6 + Math.random() * 8;
        return (
          <motion.div
            key={i}
            className="absolute rounded-sm"
            style={{ left: `${left}%`, top: '-5%', width: s, height: s * 1.8, background: c }}
            initial={{ y: 0, rotate: 0, opacity: 1 }}
            animate={{ y: '110vh', rotate: 900 + Math.random() * 720, opacity: [1, 1, 1, 0] }}
            transition={{ duration: dur, delay, ease: 'easeIn', repeat: Infinity, repeatDelay: Math.random() * 2 }}
          />
        );
      })}
    </div>
  );
};

// =====================================================
// 📇 Word Cell — بطاقة كلمة (حبر على ورق، تتقلب لون صلب)
// =====================================================
const CELL = {
  red:      { bg: C.red,  fg: '#fff', tint: C.redTint,  edge: C.red,      sh: C.redDeep },
  blue:     { bg: C.blue, fg: '#fff', tint: C.blueTint, edge: C.blue,     sh: C.blueDeep },
  neutral:  { bg: C.sand, fg: C.ink,  tint: C.sandTint, edge: C.sand,     sh: C.sandDeep },
  assassin: { bg: '#0B0B0F', fg: '#fff', tint: '#0B0B0F', edge: '#0B0B0F', sh: '#000' },
};

const WordCell = ({ cell, canSeeColors, canGuess, onGuess }) => {
  const revealed = cell.revealed;
  const S = CELL[cell.color];

  let bg = C.tile, fg = C.ink, bd = C.line, sh = C.lineDeep;
  if (revealed && S) {
    bg = S.bg; fg = S.fg; bd = S.bg; sh = S.sh;
  } else if (canSeeColors && S) {
    if (cell.color === 'assassin') {
      bg = S.bg; fg = S.fg; bd = S.bg; sh = '#000';
    } else {
      bg = S.tint; bd = S.edge; sh = S.edge + 'AA';
    }
  }

  const isClickable = canGuess && !revealed;

  return (
    <motion.button
      onClick={() => isClickable && onGuess(cell.index)}
      disabled={!isClickable}
      whileHover={isClickable ? { y: -3 } : {}}
      whileTap={isClickable ? { y: 2 } : {}}
      animate={revealed ? { y: 4, scale: [1, 1.05, 1] } : { y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative rounded-xl font-extrabold text-sm sm:text-lg px-1.5 aspect-[5/3] flex items-center justify-center text-center ${
        isClickable ? 'cursor-pointer' : 'cursor-default'
      }`}
      style={{
        background: bg,
        color: fg,
        border: `2px solid ${bd}`,
        boxShadow: revealed ? 'none' : `0 4px 0 ${sh}`,
      }}
    >
      <span className="leading-tight">{cell.word}</span>

      {/* علامة اللون للكابتن (مش بس اللون — شكل كمان) */}
      {canSeeColors && !revealed && cell.color !== 'assassin' && (
        <span
          className="absolute top-1.5 left-1.5 w-2 h-2"
          style={{
            background: S?.edge,
            borderRadius: cell.color === 'neutral' ? 2 : cell.color === 'red' ? 999 : 0,
            transform: cell.color === 'blue' ? 'rotate(45deg)' : 'none',
          }}
        />
      )}

      {cell.color === 'assassin' && (revealed || canSeeColors) && (
        <motion.span
          className="absolute top-1 right-1 text-sm sm:text-base"
          initial={revealed ? { scale: 0, rotate: -180 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
        >
          💀
        </motion.span>
      )}
    </motion.button>
  );
};

// =====================================================
// 💬 Chat Component
// =====================================================
const ChatPanel = ({ chat, onSend, me, players, isMobileOpen, onClose }) => {
  const [channel, setChannel] = useState('general');
  const [text, setText] = useState('');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const myTeam = me?.team;
  const isAdmin = me?.isAdmin;

  useEffect(() => {
    if (myTeam && !isAdmin) setChannel(myTeam);
  }, [myTeam, isAdmin]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat?.length, channel]);

  const filteredChat = useMemo(() => (chat || []).filter((m) => m.channel === channel), [chat, channel]);

  const channels = [
    { id: 'general', label: '📢 عام', color: C.ink },
    ...(myTeam === 'red' || isAdmin ? [{ id: 'red', label: '🔴 فريق أحمر', color: C.red }] : []),
    ...(myTeam === 'blue' || isAdmin ? [{ id: 'blue', label: '🔵 فريق أزرق', color: C.blue }] : []),
  ];

  const handleSend = () => {
    const clean = text.trim();
    if (!clean) return;
    onSend(clean, channel);
    setText('');
    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {isMobileOpen && <div className="fixed inset-0 bg-[#080F1B]/50 z-40 lg:hidden" onClick={onClose} />}

      <div
        className={`
          fixed lg:relative inset-y-0 left-0 w-80 max-w-[85vw] lg:w-80 lg:max-w-none
          z-50 lg:z-auto transition-transform duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          h-full flex flex-col
        `}
      >
        <GlassCard className="h-full flex flex-col rounded-none lg:rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-3" style={{ background: C.ink, color: '#fff' }}>
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <span className="font-extrabold">الشات</span>
            </div>
            <button onClick={onClose} className="lg:hidden text-2xl leading-none opacity-80 hover:opacity-100">
              ×
            </button>
          </div>

          <div className="flex gap-1 p-2" style={{ borderBottom: `2px solid ${C.line}`, background: C.paper2 }}>
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setChannel(ch.id)}
                className="flex-1 px-2 py-1.5 rounded-lg text-xs font-extrabold transition"
                style={{
                  background: channel === ch.id ? ch.color : 'transparent',
                  color: channel === ch.id ? '#fff' : C.inkDim,
                }}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div ref={scrollRef} className="cn-scroll flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
            {filteredChat.length === 0 && (
              <p className="text-center text-xs italic py-6" style={{ color: C.inkMute }}>
                مفيش رسايل لسه
              </p>
            )}
            {filteredChat.map((m) => {
              const isMe = m.playerId === me?.id || (m.isAdmin && isAdmin);
              const teamColor = m.team === 'red' ? C.red : m.team === 'blue' ? C.blue : C.ink;

              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-[10px] font-extrabold" style={{ color: m.isAdmin ? C.goldDeep : teamColor }}>
                      {m.playerName}
                    </span>
                    {m.isCaptain && <span className="text-[10px]">👑</span>}
                    {m.isAdmin && <span className="text-[10px]">🎩</span>}
                  </div>
                  <div
                    className="rounded-2xl px-3 py-1.5 max-w-full text-sm break-words"
                    style={{
                      background: isMe ? teamColor : C.paper2,
                      color: isMe ? '#fff' : C.ink,
                      border: `1.5px solid ${isMe ? teamColor : C.line}`,
                    }}
                  >
                    {m.text}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="p-2" style={{ borderTop: `2px solid ${C.line}` }}>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKey}
                placeholder="اكتب رسالة..."
                maxLength={200}
                className="flex-1 rounded-xl px-3 py-2 text-sm outline-none transition"
                style={{ background: C.tile, border: `2px solid ${C.line}`, color: C.ink }}
                onFocus={(e) => (e.target.style.borderColor = C.ink)}
                onBlur={(e) => (e.target.style.borderColor = C.line)}
              />
              <motion.button
                onClick={handleSend}
                disabled={!text.trim()}
                whileTap={{ scale: 0.94 }}
                className="px-4 rounded-xl font-extrabold transition disabled:opacity-40"
                style={{ background: C.ink, color: '#fff' }}
              >
                ↑
              </motion.button>
            </div>
          </div>
        </GlassCard>
      </div>
    </>
  );
};

// =====================================================
// 📖 Rules Modal
// =====================================================
const RuleSection = ({ title, color = C.ink, children }) => (
  <div>
    <h3 className="font-black text-lg mb-2" style={{ color }}>
      {title}
    </h3>
    {children}
  </div>
);

const Note = ({ children, tone = 'gold' }) => {
  const t = {
    gold: { bg: '#FFF7CC', bd: C.gold },
    red: { bg: C.redTint, bd: C.red },
    green: { bg: '#E2F6EC', bd: '#1E9E6A' },
    plain: { bg: C.paper2, bd: C.line },
  }[tone];
  return (
    <div className="p-3 rounded-lg" style={{ background: t.bg, border: `1.5px solid ${t.bd}` }}>
      {children}
    </div>
  );
};

const HintExample = ({ icon, word, wrong, right }) => (
  <div className="mb-3 p-4 rounded-xl" style={{ background: C.paper2, border: `1.5px solid ${C.line}` }}>
    <div className="flex items-center gap-2 mb-3">
      <span className="text-xl">{icon}</span>
      <p className="font-black">
        مثال: الكلمة السرية هي "<span className="px-1 rounded" style={{ background: C.gold }}>{word}</span>"
      </p>
    </div>
    <div className="space-y-2 pr-2">
      <p className="text-[11px] font-extrabold mb-1" style={{ color: C.redDeep }}>❌ تلميحات غلط:</p>
      <div className="space-y-1.5">
        {wrong.map((t, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            <span className="shrink-0" style={{ color: C.red }}>✗</span>
            <span style={{ color: C.inkDim }}>{t}</span>
          </div>
        ))}
      </div>
      <p className="text-[11px] font-extrabold mb-1 mt-3" style={{ color: '#12805A' }}>✅ تلميحات صح:</p>
      <div className="space-y-1.5">
        {right.map((t, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            <span className="shrink-0" style={{ color: '#12805A' }}>✓</span>
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const RulesModal = ({ open, onClose }) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-[#080F1B]/70 flex items-start justify-center p-4 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="my-8 w-full max-w-2xl"
          >
            <GlassCard className="overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between" style={{ background: C.ink, color: '#fff' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: C.gold }}>
                    <span className="text-xl">📖</span>
                  </div>
                  <div>
                    <p className="text-[10px] opacity-70">HOW TO PLAY</p>
                    <h2 className="text-xl font-black">قواعد كلمة السر</h2>
                  </div>
                </div>
                <button onClick={onClose} className="text-2xl leading-none opacity-80 hover:opacity-100">×</button>
              </div>

              <div className="cn-scroll p-5 max-h-[75vh] overflow-y-auto space-y-5 text-sm leading-relaxed">
                <RuleSection title="🎯 الفكرة">
                  <p style={{ color: C.inkDim }}>
                    فيه لوحة فيها <strong style={{ color: C.ink }}>25 كلمة</strong>.
                    كل كلمة ليها لون سري (أحمر، أزرق، محايد، أو أسود) — بس الكابتن بس اللي شايف الألوان.
                    الكابتن بيدي تلميح، وفريقه لازم يخمن الكلمات بلونهم.
                  </p>
                </RuleSection>

                <RuleSection title="🎨 ألوان اللوحة">
                  <div className="space-y-2">
                    {[
                      { color: C.red, icon: '🔴', label: 'أحمر (9 كلمات)', desc: 'فريق أحمر — لو فريقك الأحمر خدهم كلهم، يكسب.' },
                      { color: C.blue, icon: '🔵', label: 'أزرق (8 كلمات)', desc: 'فريق أزرق — لو فريقك الأزرق خدهم كلهم، يكسب.' },
                      { color: C.sandDeep, icon: '⚪', label: 'محايد (7 كلمات)', desc: 'مش بتاع حد — لو خمنته، دورك يروح للفريق التاني.' },
                      { color: C.ink, icon: '💀', label: 'أسود (1 كلمة)', desc: 'القاتل! لو أي فريق خمنه، الفريق التاني يكسب فورًا.' },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-lg"
                        style={{ background: C.paper2, borderRight: `5px solid ${item.color}` }}
                      >
                        <span className="text-lg shrink-0">{item.icon}</span>
                        <div>
                          <p className="font-extrabold">{item.label}</p>
                          <p className="text-xs mt-0.5" style={{ color: C.inkDim }}>{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </RuleSection>

                <RuleSection title="👥 الأدوار">
                  <div className="space-y-2">
                    <Note>
                      <p className="font-extrabold mb-1">👑 الكابتن</p>
                      <p className="text-xs" style={{ color: C.inkDim }}>
                        بيشوف ألوان الكلمات. بيدي تلميح بكلمة واحدة + رقم. مش بيخمن بنفسه.
                      </p>
                    </Note>
                    <Note tone="plain">
                      <p className="font-extrabold mb-1">🕵️ أفراد الفريق</p>
                      <p className="text-xs" style={{ color: C.inkDim }}>
                        مبيشوفوش ألوان. بيخمنوا الكلمات بناءً على تلميح الكابتن. وبعد ما يخلصوا، بيدوسوا "إنهاء الدور".
                      </p>
                    </Note>
                  </div>
                </RuleSection>

                <RuleSection title="🎮 طريقة اللعب">
                  <ol className="space-y-2 list-decimal list-inside" style={{ color: C.inkDim }}>
                    <li>الكابتن بيكتب <strong style={{ color: C.ink }}>كلمة واحدة</strong> + <strong style={{ color: C.ink }}>رقم</strong> (عدد الكلمات اللي بتوصفهم)</li>
                    <li><strong style={{ color: C.goldDeep }}>مثال:</strong> الكابتن عنده "شمس، نور، قمر" — يقول "<strong style={{ color: C.ink }}>إضاءة — 3</strong>"</li>
                    <li>فريقه يتناقشوا <strong style={{ color: C.ink }}>في الشات</strong> وبعدين يضغطوا على الكلمة اللي عايزين يخمنوها</li>
                    <li>لو صح ✅ → الفريق يكمل</li>
                    <li>لو غلط ❌ (محايد أو لون الخصم) → الدور يروح للفريق التاني</li>
                    <li>لما يخلصوا تخميناتهم، <strong style={{ color: C.ink }}>أي لاعب في الفريق</strong> يدوس "إنهاء الدور"</li>
                  </ol>
                </RuleSection>

                <RuleSection title="⚠️ ممنوع في التلميح" color={C.redDeep}>
                  <ul className="space-y-1" style={{ color: C.inkDim }}>
                    <li>❌ إنك تستخدم كلمة موجودة على اللوحة</li>
                    <li>❌ إنك تقول رقم مكان الكلمة</li>
                    <li>❌ إنك تشاور أو تستخدم إشارات</li>
                    <li>❌ إنك تقول الكلمة بالإنجليزي أو لغة تانية</li>
                    <li>❌ إنك تستخدم جزء من الكلمة نفسها</li>
                    <li>❌ إنك تقول "زي" أو "يشبه" الكلمة</li>
                  </ul>
                </RuleSection>

                <RuleSection title="💡 إزاي تعطي تلميح صح — أمثلة">
                  <div className="mb-3">
                    <Note>
                      <p className="text-xs leading-relaxed">
                        <strong>القاعدة الذهبية:</strong> التلميح لازم يكون <strong>كلمة واحدة</strong> + <strong>رقم</strong>.
                        الكلمة تشير <strong>للمعنى العام</strong>، مش للكلمة نفسها.
                      </p>
                    </Note>
                  </div>

                  <HintExample
                    icon="🎯"
                    word="ميدان"
                    wrong={[
                      '"شارع" — مرادف قريب جدًا (بيخليها سهلة)',
                      '"تقاطع طرق" — جملة مش كلمة',
                      '"التحرير" — اسم ميدان (يعتبر كشف)',
                      '"مكان واقفين فيه" — وصف مباشر',
                      '"ميد" — جزء من الكلمة',
                    ]}
                    right={[
                      '"وسع — 2" — يشير لمعنى الاتساع (ومعاه كلمة تانية على اللوحة)',
                      '"تجمعات — 3" — يشير لأن الناس بتتجمع فيه',
                      '"وسط البلد — 2" — يشير للموقع النسبي',
                      '"دائري — 2" — يشير للشكل',
                    ]}
                  />
                  <HintExample
                    icon="🏨"
                    word="فندق"
                    wrong={[
                      '"بيت ضيافة" — مرادف مباشر',
                      '"مكان ننام فيه" — وصف مباشر (جملة)',
                      '"نوم" — كلمة قريبة جدًا للمعنى',
                      '"سرير" — وصف مباشر',
                      '"5 نجوم" — جملة مش كلمة',
                    ]}
                    right={[
                      '"مسافرين — 2" — يشير للمعنى العام (مع كلمة تانية)',
                      '"إقامة — 1" — مصطلح قريب بس مش مرادف',
                      '"خدمة — 2" — يشير للخدمة في المكان',
                      '"طوابق — 1" — يشير لمبنى كبير',
                    ]}
                  />
                  <HintExample
                    icon="🌙"
                    word="قمر"
                    wrong={[
                      '"بينور في السما" — جملة كاملة',
                      '"ليلي" — وصف مباشر',
                      '"أبيض" — وصف مباشر',
                      '"شمس" — موجودة على اللوحة',
                      '"قمرة" — جزء من الكلمة',
                    ]}
                    right={[
                      '"إضاءة — 3" — يشير للإضاءة (مع شمس ونور)',
                      '"أجرام — 1" — مصطلح فلكي يشير للكواكب',
                      '"شِعري — 2" — يشير للكلمة في الأشعار والأغاني',
                      '"دائري — 2" — يشير للشكل',
                    ]}
                  />

                  <Note>
                    <p className="text-xs leading-relaxed mb-2">
                      <strong>💡 خلاصة:</strong> التلميح الحلو بيعتمد على:
                    </p>
                    <ul className="space-y-1 text-xs pr-3">
                      <li>1️⃣ <strong>المعنى العام</strong> (مش المعنى المباشر)</li>
                      <li>2️⃣ <strong>كلمات مرتبطة</strong> موجودة على اللوحة كمان</li>
                      <li>3️⃣ <strong>مصطلحات</strong> أو <strong>صفات عامة</strong> (لون، شكل، حجم)</li>
                      <li>4️⃣ <strong>كلمات من مجالات بعيدة</strong> (شِعر، تاريخ، رياضة)</li>
                    </ul>
                  </Note>
                </RuleSection>

                <RuleSection title="🏆 الفوز" color="#12805A">
                  <div className="space-y-2">
                    <Note tone="green">
                      <p className="font-extrabold mb-1">✅ فوز عادي</p>
                      <p className="text-xs" style={{ color: C.inkDim }}>
                        أول فريق يخلص كل كلماته (9 حمر أو 8 زرق) يكسب.
                      </p>
                    </Note>
                    <Note tone="red">
                      <p className="font-extrabold mb-1">💀 فوز بالقاتل</p>
                      <p className="text-xs" style={{ color: C.inkDim }}>
                        لو فريق خمن الكلمة السودا، الفريق التاني يكسب فورًا.
                      </p>
                    </Note>
                  </div>
                </RuleSection>

                <RuleSection title="💬 الشات">
                  <div className="space-y-2 text-xs" style={{ color: C.inkDim }}>
                    <div className="flex items-center gap-2"><span>📢</span><span><strong style={{ color: C.ink }}>عام</strong> — الكل يشوفه</span></div>
                    <div className="flex items-center gap-2"><span>🔴</span><span><strong style={{ color: C.ink }}>فريق أحمر</strong> — الأحمر بس (الفريق التاني مش بيشوف)</span></div>
                    <div className="flex items-center gap-2"><span>🔵</span><span><strong style={{ color: C.ink }}>فريق أزرق</strong> — الأزرق بس (الفريق التاني مش بيشوف)</span></div>
                  </div>
                </RuleSection>
              </div>

              <div className="px-6 py-4 flex justify-center" style={{ borderTop: `2px solid ${C.line}`, background: C.paper2 }}>
                <GlassButton variant="amber" onClick={onClose}>✅ فهمت، يلا نبدأ</GlassButton>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// =====================================================
// 🎮 MAIN
// =====================================================
export default function Codenames({
  socket, roomCode, playerId, playerName, isAdmin = false, players = [], onExit,
}) {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [hintWord, setHintWord] = useState('');
  const [hintNumber, setHintNumber] = useState(2);
  const [chatOpenMobile, setChatOpenMobile] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const { play: playSound, stopAll: stopAllSounds } = useSoundEffects();
  const prevPhaseRef = useRef(null);
  const prevBoardRef = useRef(null);

  // Socket
  useEffect(() => {
    if (!socket) return;
    const onState = (s) => setState(s);
    const onError = ({ message }) => {
      setError(message);
      setTimeout(() => setError(null), 3500);
    };

    socket.on('cn_state', onState);
    socket.on('cn_error', onError);

    // ✅ الأدمن واللاعبين الاتنين بيدخلوا من هنا
    socket.emit('cn_join', { roomCode, playerId, playerName, isAdmin });

    return () => {
      socket.off('cn_state', onState);
      socket.off('cn_error', onError);
      socket.emit('cn_leave', { roomCode });
    };
  }, [socket, roomCode, playerId, playerName, isAdmin]);

  // Phase sounds
  useEffect(() => {
    if (!state) return;
    const prev = prevPhaseRef.current;
    const cur = state.phase;
    if (prev === cur) return;
    stopAllSounds();
    if (cur === 'playing') playSound('ready');
    else if (cur === 'ended') playSound('win');
    prevPhaseRef.current = cur;
  }, [state?.phase, playSound, stopAllSounds, state]);

  // Detect reveals for sounds
  useEffect(() => {
    if (!state?.board || state.phase !== 'playing') return;
    const prevBoard = prevBoardRef.current;
    if (prevBoard) {
      const curRevealed = state.board.filter((c) => c.revealed).length;
      const prevRevealed = prevBoard.filter((c) => c.revealed).length;
      if (curRevealed > prevRevealed) {
        const newIdx = state.board.findIndex((c, i) => c.revealed && !prevBoard[i]?.revealed);
        if (newIdx !== -1) {
          const cell = state.board[newIdx];
          if (cell.color === 'assassin') playSound('wrong');
          else playSound('correct');
        }
      }
    }
    prevBoardRef.current = state.board;
  }, [state?.board, state?.phase, playSound]);

  const emit = useCallback((ev, payload) => {
    socket?.emit(ev, { roomCode, ...payload });
  }, [socket, roomCode]);

  const handleHintSubmit = () => {
    if (!hintWord.trim()) return;
    emit('cn_submit_hint', { word: hintWord.trim(), number: hintNumber });
    setHintWord('');
  };

  const handleChatSend = (text, channel) => {
    emit('cn_chat_send', { text, channel });
  };

  if (!state) {
    return (
      <div dir="rtl" className="cn-root relative min-h-screen flex items-center justify-center" style={{ color: C.onBg }}>
        <FontStyle />
        <BackgroundFX />
        <div className="relative text-center">
          <motion.div
            className="w-14 h-14 rounded-full mx-auto mb-4"
            style={{ border: '5px solid transparent', borderTopColor: C.red, borderRightColor: C.blue }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="font-bold" style={{ color: C.onBgDim }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const { phase, me } = state;
  const canSeeColors = me?.canSeeColors;
  const myTeam = me?.team;

  // ============================================================
  // HUD
  // ============================================================
  const renderHUD = () => (
    <div className="relative z-30 max-w-7xl mx-auto px-3 sm:px-4 pt-4">
      <GlassCard className="px-3 sm:px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button onClick={onExit} className="text-xs font-bold flex items-center gap-1" style={{ color: C.inkDim }}>
              <span>←</span><span>خروج</span>
            </button>
            {isAdmin && (
              <motion.button
                onClick={() => { if (window.confirm('ترجع للشاشة الرئيسية؟')) onExit(); }}
                whileTap={{ scale: 0.95 }}
                className="rounded-lg px-2.5 py-1 text-[11px] font-extrabold flex items-center gap-1"
                style={{ background: C.gold, color: C.ink }}
              >
                <span>🏠</span><span className="hidden sm:inline">الرئيسية</span>
              </motion.button>
            )}
          </div>

          {/* Score */}
          {phase === 'playing' && (
            <div className="flex items-center gap-2 sm:gap-3">
              {['red', 'blue'].map((k, i) => (
                <React.Fragment key={k}>
                  {i === 1 && <span style={{ color: C.lineDeep }}>—</span>}
                  <div
                    className="text-center px-4 py-1 rounded-lg transition"
                    style={{
                      background: TEAM_COLOR[k],
                      color: '#fff',
                      boxShadow: state.currentTeam === k ? `0 0 0 3px ${C.paper}, 0 0 0 5px ${TEAM_COLOR[k]}` : 'none',
                      opacity: state.currentTeam === k ? 1 : 0.55,
                    }}
                  >
                    <p className="text-[9px] font-bold">{k === 'red' ? 'أحمر' : 'أزرق'}</p>
                    <p className="text-xl font-black tabular-nums leading-none">{state.teams[k].wordsLeft}</p>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            {me.team && (
              <div
                className="text-[10px] font-extrabold px-2 py-1 rounded-lg"
                style={{ background: TEAM_COLOR[me.team] + '1F', color: TEAM_COLOR[me.team], border: `1.5px solid ${TEAM_COLOR[me.team]}` }}
              >
                {me.team === 'red' ? '🔴' : '🔵'} {TEAM_LABEL[me.team]}
                {me.isCaptain && ' 👑'}
              </div>
            )}
            <motion.button
              onClick={() => setRulesOpen(true)}
              whileTap={{ scale: 0.92 }}
              className="rounded-lg px-2.5 py-1 text-[11px] font-extrabold flex items-center gap-1"
              style={{ background: C.tile, border: `2px solid ${C.ink}`, color: C.ink }}
              title="قواعد اللعب"
            >
              <span>📖</span>
              <span className="hidden sm:inline">القواعد</span>
            </motion.button>
            <button
              onClick={() => setChatOpenMobile(true)}
              className="lg:hidden p-1.5 rounded-lg"
              style={{ background: C.paper2 }}
            >
              💬
            </button>
            <div className="text-xs font-mono hidden sm:block" style={{ color: C.inkMute }}>{roomCode}</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  // ============================================================
  // LOBBY
  // ============================================================
  const renderLobby = () => {
    const redTeam = state.players.filter((p) => p.team === 'red');
    const blueTeam = state.players.filter((p) => p.team === 'blue');
    const unassigned = state.players.filter((p) => !p.team);

    const canStart =
      redTeam.length >= 2 &&
      blueTeam.length >= 2 &&
      state.teams.red.captainId &&
      state.teams.blue.captainId;

    const renderTeamCard = (teamKey) => {
      const team = teamKey === 'red' ? redTeam : blueTeam;
      const color = TEAM_COLOR[teamKey];
      const tint = teamKey === 'red' ? C.redTint : C.blueTint;
      const captainId = state.teams[teamKey].captainId;
      const isMyTeam = myTeam === teamKey;

      return (
        <GlassCard accent={color} className="overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3" style={{ background: color, color: '#fff' }}>
            <h3 className="text-lg font-black">{TEAM_LABEL[teamKey]}</h3>
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/25">{team.length} / 9</span>
          </div>

          <div className="p-4">
            <div className="space-y-1.5 mb-3 min-h-[60px]">
              {team.length === 0 && (
                <p className="text-xs italic" style={{ color: C.inkMute }}>فاضي — انضم!</p>
              )}
              {team.map((p) => {
                const isCaptain = p.id === captainId;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg"
                    style={{ background: tint, border: `1.5px solid ${isCaptain ? color : 'transparent'}` }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-bold truncate">{p.name}</span>
                      {isCaptain && <span className="text-sm">👑</span>}
                      {p.id === me.id && (
                        <span className="text-[10px] font-extrabold px-1 rounded" style={{ background: C.gold }}>أنت</span>
                      )}
                    </div>
                    {isAdmin && !isCaptain && (
                      <button
                        onClick={() => emit('cn_set_captain', { playerId: p.id, team: teamKey })}
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded"
                        style={{ background: C.gold, color: C.ink }}
                      >
                        عيّن كابتن
                      </button>
                    )}
                    {isAdmin && isCaptain && (
                      <button
                        onClick={() => emit('cn_remove_captain', { team: teamKey })}
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded"
                        style={{ background: C.tile, color: C.redDeep, border: `1.5px solid ${C.red}` }}
                      >
                        إزالة
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {isMyTeam && (
              <GlassButton variant="neutral" size="sm" onClick={() => emit('cn_leave_team')} className="w-full">
                اخرج
              </GlassButton>
            )}

            {!isMyTeam && !myTeam && (
              <GlassButton
                variant={teamKey === 'red' ? 'red' : 'blue'}
                size="sm"
                onClick={() => emit('cn_select_team', { team: teamKey })}
                className="w-full"
              >
                انضم
              </GlassButton>
            )}

            {!isMyTeam && myTeam && (
              <p className="text-center text-[10px] italic" style={{ color: C.inkMute }}>
                اخرج من فريقك الأول لو عايز تنضم هنا
              </p>
            )}
            {!isAdmin && isMyTeam && (
              <div className="mt-2">
                <GlassButton variant="neutral" size="sm" onClick={() => emit('cn_leave_team')} className="w-full">
                  اخرج
                </GlassButton>
              </div>
            )}
          </div>
        </GlassCard>
      );
    };

    return (
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <GlassCard className="p-6 text-center overflow-hidden">
          <motion.div
            initial={{ rotate: -14, scale: 1.5, opacity: 0 }}
            animate={{ rotate: -7, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.2 }}
            className="absolute top-4 left-4 text-xs font-black px-3 py-1 rounded"
            style={{ border: `3px solid ${C.red}`, color: C.red }}
          >
            سرّي للغاية
          </motion.div>
          <h2 className="text-4xl sm:text-5xl font-black mb-2">كلمة السر</h2>
          <p className="text-sm" style={{ color: C.inkDim }}>
            كل فريق لازم يكون فيه <span className="font-extrabold px-1 rounded" style={{ background: C.gold, color: C.ink }}>كابتن 👑</span> + لاعب على الأقل
          </p>
        </GlassCard>

        {unassigned.length > 0 && (
          <GlassCard className="p-3">
            <p className="text-xs mb-2 font-bold" style={{ color: C.inkDim }}>في انتظار الانضمام ({unassigned.length}):</p>
            <div className="flex flex-wrap gap-2">
              {unassigned.map((p) => (
                <span key={p.id} className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: C.paper2, border: `1.5px solid ${C.line}` }}>
                  {p.name} {p.id === me.id && '(أنت)'}
                </span>
              ))}
            </div>
          </GlassCard>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {renderTeamCard('red')}
          {renderTeamCard('blue')}
        </div>

        {isAdmin && (
          <GlassButton
            variant={canStart ? 'success' : 'neutral'}
            size="lg"
            disabled={!canStart}
            onClick={() => emit('cn_start')}
            className="w-full"
          >
            {canStart ? '🎬 ابدأ اللعبة' : 'محتاج كابتنين + لاعب في كل فريق'}
          </GlassButton>
        )}
        {!isAdmin && (
          <p className="text-center text-sm italic" style={{ color: C.onBgDim }}>
            في انتظار المُيسّر يبدأ اللعبة...
          </p>
        )}
      </div>
    );
  };

  // ============================================================
  // GAME BOARD
  // ============================================================
  const renderBoard = () => {
    const isMyTurn = myTeam === state.currentTeam;
    const isMyCaptain = me.isCaptain && isMyTurn;
    const canGuess = isMyTurn && !me.isCaptain && me.team;
    const awaitingHint = isMyTurn && !state.hint;
    const turnColor = TEAM_COLOR[state.currentTeam];

    return (
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-3">
        <div className="flex gap-4">
          <div className="flex-1 min-w-0">
            {/* Status bar */}
            <GlassCard accent={turnColor} className="p-3 mb-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ background: turnColor }}
                    animate={{ scale: [1, 1.35, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: C.inkMute }}>الدور</p>
                    <p className="text-base font-black" style={{ color: turnColor }}>
                      {TEAM_LABEL[state.currentTeam]}
                      {isMyTurn && (
                        <span className="text-[11px] mr-2 px-1.5 py-0.5 rounded" style={{ background: C.gold, color: C.ink }}>
                          دورك!
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {state.hint && (
                  <div className="text-center">
                    <p className="text-[10px] font-bold" style={{ color: C.inkMute }}>تخمينات</p>
                    <p className="text-lg font-black tabular-nums">
                      {state.guessesLeft} / {state.hint.number + 1}
                    </p>
                  </div>
                )}
                {canGuess && state.hint && (
                  <GlassButton variant="neutral" size="sm" onClick={() => emit('cn_end_turn')}>
                    ✋ خلصنا — إنهاء الدور
                  </GlassButton>
                )}
              </div>
            </GlassCard>

            {/* Captain's hint form */}
            <AnimatePresence>
              {isMyCaptain && awaitingHint && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4"
                >
                  <GlassCard accent={C.ink} className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">👑</span>
                      <div>
                        <p className="text-sm font-black">دور الكابتن — أعطي تلميح</p>
                        <p className="text-[10px]" style={{ color: C.inkMute }}>
                          كلمة واحدة + رقم (عدد الكلمات اللي بتوصفهم)
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-col sm:flex-row">
                      <input
                        type="text"
                        value={hintWord}
                        onChange={(e) => setHintWord(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleHintSubmit(); }}
                        placeholder="مثال: إضاءة"
                        maxLength={30}
                        className="flex-1 rounded-xl px-4 py-3 text-lg font-extrabold outline-none transition"
                        style={{ background: '#FFF7CC', border: `2px solid ${C.ink}`, color: C.ink }}
                      />
                      <div
                        className="flex items-center gap-2 rounded-xl px-3"
                        style={{ background: C.tile, border: `2px solid ${C.ink}` }}
                      >
                        <span className="text-xs font-bold" style={{ color: C.inkDim }}>الرقم:</span>
                        <select
                          value={hintNumber}
                          onChange={(e) => setHintNumber(parseInt(e.target.value))}
                          className="bg-transparent text-lg font-extrabold outline-none cursor-pointer py-3"
                          style={{ color: C.ink }}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                      <GlassButton variant="amber" size="lg" disabled={!hintWord.trim()} onClick={handleHintSubmit}>
                        📢 أرسل التلميح
                      </GlassButton>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Captain after hint */}
            {isMyCaptain && !awaitingHint && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
                <GlassCard className="p-3 text-center">
                  <p className="text-xs" style={{ color: C.inkDim }}>
                    ✅ التلميح اتسجل: <span className="font-black" style={{ color: C.ink }}>"{state.hint.word}" — {state.hint.number}</span>
                    <br />
                    <span className="text-[10px]" style={{ color: C.inkMute }}>فريقتك بتخمن دلوقتي...</span>
                  </p>
                </GlassCard>
              </motion.div>
            )}

            {/* Guesser waiting */}
            {canGuess && awaitingHint && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
                <GlassCard className="p-3 text-center">
                  <motion.p
                    className="text-sm font-bold"
                    style={{ color: C.inkDim }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    ⏳ في انتظار تلميح الكابتن...
                  </motion.p>
                </GlassCard>
              </motion.div>
            )}

            {/* Hint shown to guessers — ورقة لاصقة */}
            {canGuess && state.hint && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: -0.6 }}
                className="mb-4"
              >
                <div
                  className="rounded-md p-4 text-center"
                  style={{ background: C.gold, color: C.ink, boxShadow: `0 5px 0 ${C.goldDeep}` }}
                >
                  <p className="text-[10px] font-extrabold mb-1 opacity-70">تلميح الكابتن</p>
                  <p className="text-3xl font-black mb-2">
                    "{state.hint.word}" — {state.hint.number}
                  </p>
                  <p className="text-xs font-bold">🎯 عندك {state.guessesLeft} تخمين — اضغط على أي كلمة</p>
                  <p className="text-[10px] mt-2 opacity-75">
                    💬 اتفقوا مع فريقك في الشات، ولما تخلصوا دوس "إنهاء الدور"
                  </p>
                </div>
              </motion.div>
            )}

            {/* Board */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
              {state.board.map((cell) => (
                <WordCell
                  key={cell.index}
                  cell={cell}
                  canSeeColors={canSeeColors}
                  canGuess={canGuess}
                  onGuess={(i) => emit('cn_guess', { index: i })}
                />
              ))}
            </div>

            {canSeeColors && (
              <div className="mt-4 text-center">
                <p className="text-xs font-bold" style={{ color: C.onBgDim }}>👑 أنت الكابتن — بتشوف الألوان</p>
              </div>
            )}
            {canGuess && (
              <div className="mt-4 text-center">
                <p className="text-xs font-bold" style={{ color: C.onBgDim }}>👀 مفيش ألوان — لازم تخمن من التلميح</p>
              </div>
            )}
          </div>

          {/* Chat Sidebar (desktop) */}
          <div className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-4 h-[calc(100vh-100px)]">
              <ChatPanel
                chat={state.chat}
                onSend={handleChatSend}
                me={me}
                players={state.players}
                isMobileOpen={true}
                onClose={() => {}}
              />
            </div>
          </div>
        </div>

        {/* Chat (mobile) */}
        <div className="lg:hidden">
          <ChatPanel
            chat={state.chat}
            onSend={handleChatSend}
            me={me}
            players={state.players}
            isMobileOpen={chatOpenMobile}
            onClose={() => setChatOpenMobile(false)}
          />
        </div>
      </div>
    );
  };

  // ============================================================
  // ENDED
  // ============================================================
  const renderEnded = () => {
    const winnerColor = TEAM_COLOR[state.winner];
    const isWinner = myTeam === state.winner;
    const winnerLabel = TEAM_LABEL[state.winner];

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 relative">
        <Confetti />

        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220 }}
          className="relative z-30 text-center"
        >
          <div
            className="rounded-3xl px-6 py-10"
            style={{ background: winnerColor, color: '#fff', boxShadow: `0 8px 0 ${state.winner === 'red' ? C.redDeep : C.blueDeep}` }}
          >
            <div className="text-7xl mb-3">{isWinner ? '🏆' : myTeam ? '😔' : '🏆'}</div>
            <p className="text-xs font-bold opacity-80 mb-2">الفائز</p>
            <h2 className="text-4xl sm:text-5xl font-black">{winnerLabel}</h2>
            {isWinner && myTeam && <p className="mt-3 text-lg font-extrabold">🎉 فريقك فاز!</p>}
          </div>

          <div className="flex items-center justify-center gap-4 mt-6">
            {['red', 'blue'].map((k) => (
              <GlassCard key={k} accent={TEAM_COLOR[k]} className="px-6 py-4">
                <p className="text-xs font-bold" style={{ color: C.inkDim }}>{k === 'red' ? '🔴 أحمر' : '🔵 أزرق'}</p>
                <p className="text-4xl font-black tabular-nums" style={{ color: TEAM_COLOR[k] }}>
                  {state.teams[k].wordsLeft}
                </p>
                <p className="text-[10px]" style={{ color: C.inkMute }}>متبقي</p>
              </GlassCard>
            ))}
          </div>
        </motion.div>

        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-8 relative z-30"
          >
            <GlassButton variant="success" size="lg" onClick={() => emit('cn_reset')} className="w-full">
              🔄 العب تاني
            </GlassButton>
          </motion.div>
        )}
      </div>
    );
  };

  // ============================================================
  // MAIN
  // ============================================================
  return (
    <div dir="rtl" className="cn-root relative min-h-screen overflow-hidden" style={{ color: C.onBg }}>
      <FontStyle />
      <BackgroundFX />
      {renderHUD()}

      <AnimatePresence mode="wait">
        {phase === 'lobby' && (
          <motion.div key="lobby" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderLobby()}
          </motion.div>
        )}
        {phase === 'playing' && (
          <motion.div key="playing" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderBoard()}
          </motion.div>
        )}
        {phase === 'ended' && (
          <motion.div key="ended" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderEnded()}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[60]"
          >
            <div
              className="rounded-xl px-6 py-3 font-extrabold"
              style={{ background: C.red, color: '#fff', boxShadow: `0 4px 0 ${C.redDeep}` }}
            >
              ⚠️ {error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
}