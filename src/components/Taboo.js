import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// =====================================================
// 🎨 Design tokens — "شريط تحذير" : أسود صناعي + برتقالي/فيروزي + أصفر ممنوع
// Palettes: #0B0B0F #14B8A6 #F5B942  +  #5A606B #1C1D20 #FF5F00
// =====================================================
const C = {
  bg: '#121316',
  card: '#1C1D20',
  card2: '#25272C',
  steel: '#5A606B',
  steelLight: '#8E94A0',
  line: 'rgba(255,255,255,0.08)',
  text: '#F5F1EA',
  textDim: '#BDBFC6',
  orange: '#FF5F00',
  orangeDeep: '#B84400',
  teal: '#14B8A6',
  tealDeep: '#0B7C70',
  amber: '#F5B942',
  amberDeep: '#B07F14',
  // aliases used by game logic
  red: '#FF5F00',
  blue: '#14B8A6',
  green: '#14B8A6',
};

// الفريقين: "red" و "blue" هما المفاتيح اللي السيرفر بيبعتها — بس الشكل برتقالي/فيروزي
const TEAM_LABEL = { red: 'الفريق البرتقالي', blue: 'الفريق الفيروزي' };
const TEAM_COLOR = { red: C.orange, blue: C.teal };
const TEAM_DEEP = { red: C.orangeDeep, blue: C.tealDeep };
const TEAM_DOT = { red: '🟠', blue: '🟢' };
const HAZARD = `linear-gradient(90deg, ${C.amber}, ${C.orange})`;

const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap');
    .tb-root { font-family: 'Cairo', system-ui, sans-serif; }
    .tb-display { font-family: 'Baloo Bhaijaan 2', 'Cairo', sans-serif; font-weight: 800; letter-spacing: 0; }
    .taboo-scroll::-webkit-scrollbar { width: 6px; }
    .taboo-scroll::-webkit-scrollbar-thumb { background: ${C.steel}; border-radius: 8px; }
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
      // ready: '/sounds/ready.mp3',
      win: '/sounds/win.mp3',
      // tick: '/sounds/tick.mp3',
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
// 🌌 Background — أسود مسطح + شريط تحذير فوق
// =====================================================
const BackgroundFX = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    <div className="absolute inset-0" style={{ background: C.bg }} />
    <motion.div
      className="absolute -top-1/4 -right-1/4 w-[65vw] h-[65vw] rounded-full blur-3xl"
      style={{ background: `radial-gradient(circle, ${C.orange}30 0%, transparent 65%)` }}
      animate={{ x: [0, -60, 0], y: [0, 50, 0] }}
      transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute -bottom-1/4 -left-1/4 w-[65vw] h-[65vw] rounded-full blur-3xl"
      style={{ background: `radial-gradient(circle, ${C.teal}2B 0%, transparent 65%)` }}
      animate={{ x: [0, 60, 0], y: [0, -50, 0] }}
      transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
    />
    <div className="absolute top-0 inset-x-0 h-1" style={{ background: HAZARD }} />
  </div>
);

// =====================================================
// 🔘 Button — مسطح بحد سميك وضل صلب
// =====================================================
const BTN = {
  primary: { from: '#FFCB66', to: '#F5A93A', fg: C.bg, glow: C.amber },
  amber: { from: '#FFCB66', to: '#F5A93A', fg: C.bg, glow: C.amber },
  red: { from: '#FF8A4A', to: '#FF5F00', fg: C.bg, glow: C.orange },
  blue: { from: '#3DD9C6', to: '#14B8A6', fg: C.bg, glow: C.teal },
  success: { from: '#3DD9C6', to: '#14B8A6', fg: C.bg, glow: C.teal },
  neutral: { from: 'rgba(255,255,255,0.12)', to: 'rgba(255,255,255,0.07)', fg: C.text, glow: null },
};
const SIZES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-8 py-3.5 text-base',
  xl: 'px-10 py-5 text-xl',
};

// الزرار المقفول: عنصر عادي (مش <button disabled>) عشان مفيش CSS عام يخفيه،
// وبلون صلب واضح دايمًا — باين من غير ما حد يقف عليه.
const LockedButton = ({ children, size = 'md', className = '' }) => (
  <div
    role="button"
    aria-disabled="true"
    tabIndex={-1}
    className={`relative font-extrabold rounded-full select-none cursor-not-allowed ${SIZES[size]} ${className}`}
    style={{
      display: 'block',
      opacity: 1,
      visibility: 'visible',
      background: '#33353B',
      color: '#D5D7DD',
      border: '1.5px dashed #7A808C',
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
  const v = BTN[variant] || BTN.primary;
  if (disabled) return <LockedButton size={size} className={className}>{children}</LockedButton>;
  // الزرار المقفول لسه باين وواضح — بس مش بيتضغط
  const style = disabled
    ? {
        background: 'rgba(255,255,255,0.06)',
        color: C.steelLight,
        border: '1.5px dashed rgba(255,255,255,0.25)',
      }
    : {
        background: `linear-gradient(180deg, ${v.from}, ${v.to})`,
        color: v.fg,
        border: v.glow ? 'none' : `1px solid ${C.line}`,
        boxShadow: v.glow
          ? `0 10px 24px -10px ${v.glow}, inset 0 1px 0 rgba(255,255,255,0.35)`
          : 'inset 0 1px 0 rgba(255,255,255,0.08)',
      };
  return (
    <motion.button
      whileHover={!disabled ? { y: -2, scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.96 } : {}}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`relative font-extrabold rounded-full ${SIZES[size]} ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={style}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
};

// =====================================================
// 🪧 Card — لوحة معدنية: حد + ضل صلب بلون التركيز
// =====================================================
const GlassCard = ({ children, className = '', accent = null }) => (
  <div
    className={`relative rounded-3xl ${className}`}
    style={{
      background: `linear-gradient(180deg, ${C.card2}CC, ${C.card} 45%)`,
      border: `1px solid ${accent ? accent + '55' : C.line}`,
      boxShadow: accent
        ? `0 18px 40px -24px ${accent}, inset 0 1px 0 rgba(255,255,255,0.05)`
        : '0 18px 40px -26px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)',
    }}
  >
    {children}
  </div>
);

// =====================================================
// 🎊 Confetti
// =====================================================
const Confetti = () => {
  const colors = [C.orange, C.teal, C.amber, C.text, C.steel];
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
// ⏱️ Countdown Ring — حلقة مسطحة بدون توهج
// =====================================================
const CountdownRing = ({ value, total, size = 140, color = C.amber, label }) => {
  const radius = (size - 14) / 2;
  const circ = 2 * Math.PI * radius;
  const p = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={C.card2} strokeWidth="8" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - p)}
          strokeLinecap="butt"
          style={{ transition: 'stroke-dashoffset 0.15s linear' }}
        />
      </svg>
      <div className="relative text-center">
        <div className="tb-display font-black tabular-nums" style={{ color, fontSize: size * 0.34, lineHeight: 1 }}>
          {Math.ceil(value)}
        </div>
        {label && <div className="text-[10px] mt-0.5" style={{ color: C.steelLight }}>{label}</div>}
      </div>
    </div>
  );
};

// =====================================================
// 📖 Rules Modal
// =====================================================
const Block = ({ title, color = C.amber, children }) => (
  <div>
    <h3 className="tb-display text-xl mb-2" style={{ color }}>{title}</h3>
    {children}
  </div>
);

const Box = ({ color = C.steel, children }) => (
  <div className="p-3 rounded-2xl" style={{ background: C.card2, borderRight: `5px solid ${color}` }}>
    {children}
  </div>
);

const RulesModal = ({ open, onClose }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] bg-black/85 flex items-start justify-center p-4 overflow-y-auto taboo-scroll"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="my-8 w-full max-w-2xl"
        >
          <GlassCard accent={C.amber} className="overflow-hidden">
            <div className="h-2.5" style={{ background: HAZARD }} />
            <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${C.line}` }}>
              <div>
                <p className="text-[10px]" style={{ color: C.amber }}>HOW TO PLAY</p>
                <h2 className="tb-display text-3xl">قواعد الكلمات الممنوعة</h2>
              </div>
              <button onClick={onClose} className="text-3xl leading-none" style={{ color: C.textDim }}>×</button>
            </div>

            <div className="taboo-scroll p-5 max-h-[70vh] overflow-y-auto space-y-5 text-sm leading-relaxed">
              <Block title="🎯 الفكرة">
                <p style={{ color: C.textDim }}>
                  لعبة فريقين. كل دور، <strong style={{ color: C.text }}>راوي</strong> من فريق يشوف كلمة + 5 كلمات{' '}
                  <strong style={{ color: C.amber }}>ممنوعة</strong>،
                  ومحتاج يوصّف الكلمة لفريقه بدون ما يستخدم أي كلمة من الممنوعات.
                  فريقه لازم يخمن الكلمة الصح.
                </p>
              </Block>

              <Block title="🎲 الجولات والبطاقات">
                <p className="mb-3" style={{ color: C.textDim }}>
                  اللعبة عبارة عن <strong style={{ color: C.text }}>6 أدوار</strong> — كل مستوى عنده عدد بطاقات مختلف:
                </p>
                <div className="space-y-2">
                  {[
                    { label: 'الدور 1', team: 'red', diff: 'سهل', bars: 1, cards: 6 },
                    { label: 'الدور 2', team: 'blue', diff: 'سهل', bars: 1, cards: 6 },
                    { label: 'الدور 3', team: 'red', diff: 'متوسط', bars: 2, cards: 4 },
                    { label: 'الدور 4', team: 'blue', diff: 'متوسط', bars: 2, cards: 4 },
                    { label: 'الدور 5', team: 'red', diff: 'صعب', bars: 3, cards: 3 },
                    { label: 'الدور 6', team: 'blue', diff: 'صعب', bars: 3, cards: 3 },
                  ].map((t, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2 rounded-2xl"
                      style={{ background: C.card2, borderRight: `5px solid ${TEAM_COLOR[t.team]}` }}
                    >
                      <span className="text-xs font-black" style={{ color: TEAM_COLOR[t.team] }}>{t.label}</span>
                      <span className="text-xs" style={{ color: C.textDim }}>{TEAM_DOT[t.team]} {TEAM_LABEL[t.team].replace('الفريق ', '')}</span>
                      <DiffBars level={t.bars} />
                      <span className="text-xs">{t.diff}</span>
                      <span className="text-xs mr-auto font-black">{t.cards} بطاقات</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3">
                  <Box color={C.amber}>
                    <p className="text-xs" style={{ color: C.textDim }}>
                      <strong style={{ color: C.amber }}>💡 المجموع:</strong> 13 بطاقة لكل فريق = <strong style={{ color: C.text }}>26 نقطة max</strong> في اللعبة كلها
                    </p>
                  </Box>
                </div>
                <p className="text-xs mt-2" style={{ color: C.steelLight }}>
                  كل دور = <strong style={{ color: C.text }}>60 ثانية</strong> أو لحد ما البطاقات تخلص.
                  الراوي بيتغير عشوائي كل دور.
                </p>
              </Block>

              <Block title="👤 الأدوار">
                <div className="space-y-2">
                  <Box color={C.amber}>
                    <p className="font-black mb-1" style={{ color: C.amber }}>🎙️ الراوي</p>
                    <p className="text-xs" style={{ color: C.textDim }}>
                      يشوف البطاقة (الكلمة + الممنوعات). بيكتب تلميحات في شات فريقه. مش بيقول الكلمة نفسها.
                      بيدوس "✅ صح" لما فريقه يخمن صح.
                    </p>
                  </Box>
                  <Box>
                    <p className="font-black mb-1">🕵️ الفريق</p>
                    <p className="text-xs" style={{ color: C.textDim }}>
                      بيشوف تلميحات الراوي في شات الفريق، ويحاول يخمن الكلمة.
                    </p>
                  </Box>
                  <Box color={C.orange}>
                    <p className="font-black mb-1" style={{ color: C.orange }}>🚨 الفريق الخصم</p>
                    <p className="text-xs" style={{ color: C.textDim }}>
                      بيراقب. لو الراوي قال كلمة من الممنوعات، يدوس زرار "🚨 غشاش"
                      → الفريق الراوي يخسر نقطة، والدور يروح للخصم فورًا.
                    </p>
                  </Box>
                </div>
              </Block>

              <Block title="🎮 طريقة اللعب">
                <ol className="space-y-2 list-decimal list-inside" style={{ color: C.textDim }}>
                  <li>الراوي يقرأ الكلمة والممنوعات <strong style={{ color: C.text }}>على شاشته فقط</strong></li>
                  <li>يكتب تلميح في <strong style={{ color: C.text }}>شات فريقه</strong> (قناة الفريق)</li>
                  <li>الفريق يقرأ ويخمن في نفس الشات</li>
                  <li>لما حد يقول الكلمة الصح → الراوي يدوس <strong style={{ color: C.teal }}>✅ صح</strong> → نقطة للفريق + بطاقة جديدة</li>
                  <li>لو البطاقة صعبة → الراوي يدوس <strong style={{ color: C.amber }}>⏭️ Pass</strong> (2 بس في الدور) → بطاقة جديدة</li>
                  <li>لو قال كلمة ممنوعة → أي حد من الخصم يدوس <strong style={{ color: C.orange }}>🚨 غشاش</strong></li>
                </ol>
              </Block>

              <Block title="⚠️ ممنوع في التلميح" color={C.orange}>
                <ul className="space-y-1" style={{ color: C.textDim }}>
                  <li>❌ إنك تستخدم أي كلمة من قائمة الممنوعات الخمسة</li>
                  <li>❌ إنك تقول الكلمة نفسها</li>
                  <li>❌ إنك تستخدم جزء من الكلمة</li>
                  <li>❌ إنك تستخدم لغة تانية (إنجليزي)</li>
                  <li>❌ إنك تكتب حروف أو أرقام تشير للكلمة</li>
                </ul>
              </Block>

              <Block title="💡 مثال">
                <div className="p-4 rounded-2xl" style={{ background: C.card2 }}>
                  <div className="text-center mb-3">
                    <p className="text-xs mb-1" style={{ color: C.steelLight }}>البطاقة</p>
                    <p className="tb-display text-4xl mb-2">🚗 عربية</p>
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {['عجلة', 'طريق', 'سواقة', 'بنزين', 'مواصلات'].map((f, i) => (
                        <span key={i} className="text-[11px] font-black px-2 py-0.5 rounded-full" style={{ background: C.amber, color: C.bg }}>
                          ✗ {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <p style={{ color: C.orange }}>❌ "حاجة بتمشي على 4 عجلات على الطريق" (استخدم "عجلة" و"طريق")</p>
                    <p style={{ color: C.teal }}>✅ "حاجة بتنقل الناس من مكان لمكان، وفي منها أنواع كتير، وفي منها تكسي وأتوبيس"</p>
                  </div>
                </div>
              </Block>

              <Block title="🏆 الفوز" color={C.teal}>
                <p style={{ color: C.textDim }}>
                  بعد الـ 6 أدوار، <strong style={{ color: C.text }}>الفريق اللي عنده أعلى مجموع نقاط</strong> يكسب.
                  لو الفريقين تعادلوا → تعادل.
                </p>
              </Block>
            </div>

            <div className="px-6 py-4 flex justify-center" style={{ borderTop: `1px solid ${C.line}`, background: C.bg }}>
              <GlassButton variant="amber" onClick={onClose}>✅ فهمت، يلا نبدأ</GlassButton>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// مؤشر الصعوبة: 1-3 شرايح
const DiffBars = ({ level, color = C.amber }) => (
  <span className="inline-flex items-end gap-0.5" aria-hidden>
    {[1, 2, 3].map((n) => (
      <span key={n} style={{ width: 5, height: 5 + n * 4, borderRadius: 3, background: n <= level ? color : C.steel }} />
    ))}
  </span>
);

// =====================================================
// 💬 Chat Panel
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
    { id: 'general', label: '📢 عام', color: C.amber },
    ...(myTeam === 'red' || isAdmin ? [{ id: 'red', label: '🟠 برتقالي', color: C.orange }] : []),
    ...(myTeam === 'blue' || isAdmin ? [{ id: 'blue', label: '🟢 فيروزي', color: C.teal }] : []),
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
      {isMobileOpen && <div className="fixed inset-0 bg-black/70 z-40 lg:hidden" onClick={onClose} />}

      <div
        className={`
          fixed lg:relative inset-y-0 left-0 w-80 max-w-[85vw] lg:w-80 lg:max-w-none
          z-50 lg:z-auto transition-transform duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          h-full flex flex-col
        `}
      >
        <GlassCard className="h-full flex flex-col rounded-none lg:rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-3" style={{ background: C.amber, color: C.bg }}>
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <span className="tb-display text-xl">الشات</span>
            </div>
            <button onClick={onClose} className="lg:hidden text-2xl leading-none">×</button>
          </div>

          <div className="flex gap-1 p-2" style={{ borderBottom: `1px solid ${C.line}` }}>
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setChannel(ch.id)}
                className="flex-1 px-2 py-1.5 text-xs font-black transition rounded-full"
                style={{
                  background: channel === ch.id ? ch.color : 'transparent',
                  color: channel === ch.id ? C.bg : C.textDim,
                  border: `2px solid ${channel === ch.id ? ch.color : C.line}`,
                }}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div ref={scrollRef} className="taboo-scroll flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
            {filteredChat.length === 0 && (
              <p className="text-center text-xs italic py-6" style={{ color: C.steel }}>مفيش رسايل لسه</p>
            )}
            {filteredChat.map((m) => {
              const isMe = m.playerId === me?.id || (m.isAdmin && isAdmin);
              const teamColor = m.team === 'red' ? C.orange : m.team === 'blue' ? C.teal : C.amber;

              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-[10px] font-black" style={{ color: m.isAdmin ? C.amber : teamColor }}>
                      {m.playerName}
                    </span>
                    {m.isDescriber && <span className="text-[10px]" title="الراوي">🎙️</span>}
                    {m.isAdmin && <span className="text-[10px]" title="أدمن">🎩</span>}
                  </div>
                  <div
                    className="px-3 py-1.5 max-w-full text-sm break-words rounded-2xl"
                    style={{
                      background: isMe ? teamColor : C.card2,
                      color: isMe ? C.bg : C.text,
                      fontWeight: isMe ? 700 : 400,
                      border: `2px solid ${isMe ? teamColor : C.line}`,
                    }}
                  >
                    {m.text}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="p-2" style={{ borderTop: `1px solid ${C.line}` }}>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKey}
                placeholder="اكتب رسالة..."
                maxLength={200}
                className="flex-1 px-3 py-2 text-sm outline-none rounded-2xl"
                style={{ background: C.bg, border: `1.5px solid ${C.line}`, color: C.text }}
                onFocus={(e) => (e.target.style.borderColor = C.amber)}
                onBlur={(e) => (e.target.style.borderColor = C.line)}
              />
              <motion.button
                onClick={handleSend}
                disabled={!text.trim()}
                whileTap={{ scale: 0.94 }}
                className="px-4 font-black rounded-2xl disabled:opacity-40"
                style={{ background: C.amber, color: C.bg }}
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
// 🎴 Card Display — بطاقة الممنوعات
// =====================================================
const CardDisplay = ({ card, difficulty, timeLeft, passesLeft, cardsRemaining, cardsTotal, onCorrect, onPass, isDescriber }) => {
  const diffLabel = { easy: 'سهل', medium: 'متوسط', hard: 'صعب' }[difficulty];
  const level = { easy: 1, medium: 2, hard: 3 }[difficulty] || 1;
  const pct = cardsTotal > 0 ? ((cardsTotal - cardsRemaining) / cardsTotal) * 100 : 0;
  const danger = timeLeft <= 10;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0, rotate: -1 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 220 }}
      className="w-full"
    >
      <GlassCard accent={C.amber} className="overflow-hidden">
        {/* شريط المعلومات */}
        <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3" style={{ borderBottom: `1px solid ${C.line}` }}>
          <div className="flex items-center gap-2 px-3 py-1" style={{ background: C.card2, border: `1.5px solid ${C.line}` }}>
            <DiffBars level={level} />
            <span className="text-xs font-black">{diffLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px]" style={{ color: C.steelLight }}>البطاقات</span>
            <span className="tb-display text-2xl tabular-nums" style={{ color: C.amber }}>{cardsRemaining}</span>
            <span className="text-xs" style={{ color: C.steelLight }}>/ {cardsTotal}</span>
          </div>

          <CountdownRing value={timeLeft} total={60} size={70} color={danger ? C.orange : C.amber} />

          <div className="text-center">
            <p className="text-[10px]" style={{ color: C.steelLight }}>Pass</p>
            <p className="tb-display text-2xl tabular-nums" style={{ color: C.amber }}>{passesLeft}</p>
          </div>
        </div>

        {/* تقدم البطاقات */}
        <div className="h-2" style={{ background: C.bg }}>
          <motion.div className="h-full" style={{ background: C.teal }} animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
        </div>

        {/* الكلمة المطلوبة */}
        <div
          className="text-center py-7 px-4 mx-4 mt-4 rounded-3xl"
          style={{ background: `linear-gradient(160deg, #FFD27A, ${C.amber} 55%, #F7A44A)`, color: C.bg, boxShadow: `0 14px 30px -14px ${C.amber}` }}
        >
          <p className="text-[11px] font-black mb-1 opacity-70">الكلمة المطلوبة</p>
          <motion.h1
            key={card.word}
            className="tb-display text-6xl sm:text-7xl leading-tight"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220 }}
          >
            {card.word}
          </motion.h1>
        </div>

        {/* الممنوعات */}
        <div className="p-4">
          <p className="text-xs font-black mb-3 text-center" style={{ color: C.orange }}>⛔ ممنوع تستخدم</p>
          <div className="space-y-2">
            {card.forbidden.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center rounded-full"
                style={{ background: 'rgba(245,185,66,0.10)', border: '1px solid rgba(245,185,66,0.35)' }}
              >
                <span
                  className="flex-1 px-4 py-2 text-lg font-black text-center rounded-full"
                  style={{ color: C.text, textDecoration: 'line-through', textDecorationColor: C.orange, textDecorationThickness: 2 }}
                >
                  {f}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {isDescriber && (
          <div className="flex gap-3 p-4" style={{ borderTop: `1px solid ${C.line}` }}>
            <GlassButton variant="success" size="lg" onClick={onCorrect} className="flex-1">
              ✅ صح ({cardsRemaining - 1} متبقي)
            </GlassButton>
            <GlassButton variant="amber" size="lg" onClick={onPass} disabled={passesLeft <= 0} className="flex-1">
              ⏭️ Pass ({passesLeft})
            </GlassButton>
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
};

// =====================================================
// 🎮 MAIN
// =====================================================
export default function Taboo({
  socket, roomCode, playerId, playerName, isAdmin = false, players = [], onExit,
}) {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [rulesOpen, setRulesOpen] = useState(false);
  const [chatOpenMobile, setChatOpenMobile] = useState(false);
  const [showConfirmCheat, setShowConfirmCheat] = useState(false);

  const { play: playSound, stopAll: stopAllSounds } = useSoundEffects();
  const prevPhaseRef = useRef(null);
  const tickRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    const onState = (s) => setState(s);
    const onError = ({ message }) => {
      setError(message);
      setTimeout(() => setError(null), 3500);
    };

    socket.on('tb_state', onState);
    socket.on('tb_error', onError);

    // ✅ الأدمن واللاعبين بيدخلوا من نفس الـ join event
    socket.emit('tb_join', { roomCode, playerId, playerName, isAdmin });

    return () => {
      socket.off('tb_state', onState);
      socket.off('tb_error', onError);
      socket.emit('tb_leave', { roomCode });
    };
  }, [socket, roomCode, playerId, playerName, isAdmin]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!state) return;
    const prev = prevPhaseRef.current;
    const cur = state.phase;
    if (prev === cur) return;
    stopAllSounds();
    if (cur === 'playing') playSound('ready');
    else if (cur === 'gameEnd') playSound('win');
    prevPhaseRef.current = cur;
  }, [state?.phase, playSound, stopAllSounds, state]);

  const timeLeft = state?.phase === 'playing'
    ? Math.max(0, Math.ceil((state.phaseStartedAt + 60000 - now) / 1000))
    : 0;

  useEffect(() => {
    if (state?.phase !== 'playing') return;
    if (timeLeft <= 5 && timeLeft > 0 && tickRef.current !== timeLeft) {
      tickRef.current = timeLeft;
      playSound('tick');
    }
    if (timeLeft > 5) tickRef.current = null;
  }, [state?.phase, timeLeft, playSound]);

  const emit = useCallback((ev, payload) => {
    socket?.emit(ev, { roomCode, ...payload });
  }, [socket, roomCode]);

  if (!state) {
    return (
      <div dir="rtl" className="tb-root relative min-h-screen flex items-center justify-center" style={{ color: C.text }}>
        <FontStyle />
        <BackgroundFX />
        <div className="relative text-center">
          <motion.div
            className="w-14 h-14 mx-auto mb-4 rounded-full"
            style={{ border: `6px solid ${C.card2}`, borderTopColor: C.amber }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="font-bold" style={{ color: C.textDim }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const { phase, me } = state;
  const isPlaying = phase === 'playing';
  const isReviewing = phase === 'reviewing';
  const isGameEnd = phase === 'gameEnd';
  const myTeam = me?.team;
  const isDescriber = me?.isDescriber;
  const canSeeCard = isDescriber;
  const amOnCurrentTeam = myTeam === state.currentTeam;
  const amOpposingTeam = myTeam && myTeam !== state.currentTeam;

  // ============================================================
  // HUD
  // ============================================================
  const renderHUD = () => (
    <div className="relative z-30 max-w-7xl mx-auto px-3 sm:px-4 pt-5">
      <GlassCard className="px-3 sm:px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button onClick={onExit} className="text-xs font-bold flex items-center gap-1" style={{ color: C.textDim }}>
              <span>←</span><span>خروج</span>
            </button>
            {me.isAdmin && (
              <motion.button
                onClick={() => { if (window.confirm('ترجع للشاشة الرئيسية؟')) onExit(); }}
                whileTap={{ scale: 0.95 }}
                className="px-2.5 py-1 text-[11px] font-black flex items-center gap-1 rounded-xl"
                style={{ background: C.amber, color: C.bg }}
              >
                <span>🏠</span><span className="hidden sm:inline">الرئيسية</span>
              </motion.button>
            )}
          </div>

          {(isPlaying || isReviewing || isGameEnd) && (
            <div className="flex items-center gap-2 sm:gap-4">
              <ScoreTile team="red" value={state.scores.red} active={state.currentTeam === 'red'} />
              <div className="text-center">
                <p className="text-[9px]" style={{ color: C.steelLight }}>الدور</p>
                <p className="tb-display text-xl">{state.turnIndex + 1}/{state.totalTurns}</p>
              </div>
              <ScoreTile team="blue" value={state.scores.blue} active={state.currentTeam === 'blue'} />
            </div>
          )}

          <div className="flex items-center gap-2">
            {myTeam && (
              <div
                className="text-[10px] font-black px-2 py-1 rounded-full"
                style={{ background: TEAM_COLOR[myTeam], color: C.bg }}
              >
                {TEAM_LABEL[myTeam]}
                {isDescriber && ' 🎙️'}
              </div>
            )}
            <motion.button
              onClick={() => setRulesOpen(true)}
              whileTap={{ scale: 0.92 }}
              className="px-2.5 py-1 text-[11px] font-black flex items-center gap-1 rounded-xl"
              style={{ background: 'transparent', border: `2px solid ${C.amber}`, color: C.amber }}
              title="قواعد اللعب"
            >
              <span>📖</span>
              <span className="hidden sm:inline">القواعد</span>
            </motion.button>
            <button onClick={() => setChatOpenMobile(true)} className="lg:hidden p-1.5 rounded-xl" style={{ background: C.card2 }}>
              💬
            </button>
            <div className="text-xs font-mono hidden sm:block" style={{ color: C.steelLight }}>{roomCode}</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  function ScoreTile({ team, value, active }) {
    return (
      <div
        className="text-center px-4 py-1 transition rounded-2xl"
        style={{
          background: active ? TEAM_COLOR[team] : 'rgba(255,255,255,0.05)',
          color: active ? C.bg : TEAM_COLOR[team],
          boxShadow: active ? `0 10px 22px -10px ${TEAM_COLOR[team]}` : 'none',
        }}
      >
        <p className="text-[9px] font-black">{team === 'red' ? 'برتقالي' : 'فيروزي'}</p>
        <p className="tb-display text-2xl tabular-nums leading-none">{value}</p>
      </div>
    );
  }

  // ============================================================
  // LOBBY
  // ============================================================
  const renderLobby = () => {
    const redTeam = state.players.filter((p) => p.team === 'red');
    const blueTeam = state.players.filter((p) => p.team === 'blue');
    const unassigned = state.players.filter((p) => !p.team);

    const canStart = redTeam.length >= 2 && blueTeam.length >= 2;

    const renderTeamCard = (teamKey) => {
      const team = teamKey === 'red' ? redTeam : blueTeam;
      const color = TEAM_COLOR[teamKey];
      const isMyTeam = myTeam === teamKey;

      return (
        <GlassCard accent={color} className="overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5" style={{ background: color, color: C.bg }}>
            <h3 className="tb-display text-2xl">{TEAM_LABEL[teamKey]}</h3>
            <span className="tb-display text-xl">{team.length}</span>
          </div>

          <div className="p-4">
            <div className="space-y-1.5 mb-3 min-h-[60px]">
              {team.length === 0 && <p className="text-xs italic" style={{ color: C.steel }}>فاضي — انضم!</p>}
              {team.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl"
                  style={{ background: C.card2, borderRight: `4px solid ${color}` }}
                >
                  <span className="text-sm font-bold truncate">{p.name}</span>
                  {p.id === me.id && (
                    <span className="text-[10px] font-black px-1 rounded-full" style={{ background: C.amber, color: C.bg }}>أنت</span>
                  )}
                </div>
              ))}
            </div>

            {isMyTeam && (
              <GlassButton variant="neutral" size="sm" onClick={() => emit('tb_leave_team')} className="w-full">
                اخرج
              </GlassButton>
            )}
            {!isMyTeam && !myTeam && (
              <GlassButton
                variant={teamKey === 'red' ? 'red' : 'blue'}
                size="sm"
                onClick={() => emit('tb_select_team', { team: teamKey })}
                className="w-full"
              >
                انضم
              </GlassButton>
            )}
            {!isMyTeam && myTeam && (
              <p className="text-center text-[10px] italic" style={{ color: C.steelLight }}>
                اخرج من فريقك الأول لو عايز تنضم هنا
              </p>
            )}
          </div>
        </GlassCard>
      );
    };

    return (
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <GlassCard className="overflow-hidden text-center">
          <div className="h-2.5" style={{ background: HAZARD }} />
          <div className="p-6">
            <div className="text-5xl mb-2">🚫</div>
            <h2 className="tb-display text-5xl sm:text-6xl mb-2" style={{ color: C.amber }}>الكلمات الممنوعة</h2>
            <p className="text-sm" style={{ color: C.textDim }}>6 أدوار · 3 مستويات · 60 ثانية لكل دور</p>
            <button
              onClick={() => setRulesOpen(true)}
              className="mt-3 text-xs px-4 py-2 font-black rounded-xl"
              style={{ border: `2px solid ${C.amber}`, color: C.amber }}
            >
              📖 اقرأ القواعد أول
            </button>
          </div>
        </GlassCard>

        {unassigned.length > 0 && (
          <GlassCard className="p-3">
            <p className="text-xs mb-2 font-bold" style={{ color: C.textDim }}>في انتظار الانضمام ({unassigned.length}):</p>
            <div className="flex flex-wrap gap-2">
              {unassigned.map((p) => (
                <span key={p.id} className="text-xs font-bold px-2 py-1 rounded-xl" style={{ background: C.card2, border: `1.5px solid ${C.line}` }}>
                  {p.name} {p.id === me.id && '(أنت)'}
                </span>
              ))}
            </div>
          </GlassCard>
        )}

        <div className="grid md:grid-cols-2 gap-5">
          {renderTeamCard('red')}
          {renderTeamCard('blue')}
        </div>

        {isAdmin && (
          <GlassButton
            variant={canStart ? 'success' : 'neutral'}
            size="lg"
            disabled={!canStart}
            onClick={() => emit('tb_start')}
            className="w-full"
          >
            {canStart ? '🎬 ابدأ اللعبة' : 'محتاج لاعبين على الأقل في كل فريق'}
          </GlassButton>
        )}
        {!isAdmin && (
          <p className="text-center text-sm italic" style={{ color: C.steel }}>
            في انتظار المُيسّر يبدأ اللعبة...
          </p>
        )}
      </div>
    );
  };

  // ============================================================
  // PLAYING / REVIEWING
  // ============================================================
  const renderPlayingOrReviewing = () => {
    const currentTeamColor = TEAM_COLOR[state.currentTeam];
    const diffLevel = { easy: 1, medium: 2, hard: 3 }[state.currentDifficulty] || 1;

    return (
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-4">
        <div className="flex gap-4">
          <div className="flex-1 min-w-0">
            <GlassCard accent={currentTeamColor} className="p-3 mb-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ background: currentTeamColor }}
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                  <div>
                    <p className="text-[10px]" style={{ color: C.steelLight }}>الدور الحالي</p>
                    <p className="tb-display text-xl" style={{ color: currentTeamColor }}>
                      {TEAM_LABEL[state.currentTeam]}
                      {amOnCurrentTeam && (
                        <span className="text-[11px] mr-2 px-1.5 py-0.5 font-black rounded-full" style={{ background: C.amber, color: C.bg, fontFamily: 'Cairo' }}>
                          دورك!
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {state.currentDifficultyLabel && (
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: C.steelLight }}>الصعوبة</p>
                    <p className="text-sm font-black flex items-center gap-1.5 justify-center">
                      <DiffBars level={diffLevel} /> {state.currentDifficultyLabel}
                    </p>
                  </div>
                )}

                {state.currentDescriberName && (
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: C.steelLight }}>الراوي</p>
                    <p className="text-sm font-black" style={{ color: C.amber }}>🎙️ {state.currentDescriberName}</p>
                  </div>
                )}

                {isPlaying && amOpposingTeam && (
                  <motion.button
                    onClick={() => setShowConfirmCheat(true)}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 font-black text-sm flex items-center gap-2 rounded-full"
                    style={{ background: C.orange, color: C.bg, boxShadow: `0 10px 24px -10px ${C.orange}` }}
                    animate={{ rotate: [0, -1.5, 1.5, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  >
                    🚨 غشاش!
                  </motion.button>
                )}

                {isPlaying && isAdmin && !amOpposingTeam && !amOnCurrentTeam && (
                  <motion.button
                    onClick={() => setShowConfirmCheat(true)}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 font-black text-sm flex items-center gap-2 rounded-full"
                    style={{ background: C.orange, color: C.bg, boxShadow: `0 10px 24px -10px ${C.orange}` }}
                  >
                    🚨 غشاش!
                  </motion.button>
                )}

                {isAdmin && isPlaying && (
                  <GlassButton variant="neutral" size="sm" onClick={() => emit('tb_force_end_turn')}>
                    ⏹️ إنهاء
                  </GlassButton>
                )}
              </div>
            </GlassCard>

            {isReviewing && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
                <GlassCard accent={C.teal} className="p-4 text-center">
                  <motion.p
                    className="text-sm font-black"
                    style={{ color: C.teal }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {getReviewMessage()}
                  </motion.p>
                </GlassCard>
              </motion.div>
            )}

            {isPlaying && canSeeCard && state.currentCard && (
              <div className="mb-4">
                <CardDisplay
                  card={state.currentCard}
                  difficulty={state.currentDifficulty}
                  timeLeft={timeLeft}
                  passesLeft={state.passesLeft}
                  cardsRemaining={state.cardsRemainingInTurn}
                  cardsTotal={state.cardsTotalInTurn}
                  isDescriber={isDescriber}
                  onCorrect={() => emit('tb_correct')}
                  onPass={() => emit('tb_pass')}
                />
              </div>
            )}

            {isPlaying && !canSeeCard && (
              <>
                <div className="mb-4">
                  <GlassCard accent={currentTeamColor} className="p-4">
                    <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs" style={{ color: C.steelLight }}>البطاقات</span>
                        <span className="tb-display text-3xl tabular-nums" style={{ color: currentTeamColor }}>
                          {state.cardsRemainingInTurn}
                        </span>
                        <span className="text-sm" style={{ color: C.steelLight }}>/ {state.cardsTotalInTurn}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-xs px-2 py-1 font-black rounded-full" style={{ background: C.teal, color: C.bg }}>
                          ✅ {state.turnCards.filter((t) => t.result === 'correct').length} صح
                        </span>
                        <span className="text-xs px-2 py-1 font-black rounded-full" style={{ background: C.amber, color: C.bg }}>
                          ⏭️ {state.turnCards.filter((t) => t.result === 'passed').length} Pass
                        </span>
                      </div>
                    </div>
                    <div className="h-2" style={{ background: C.bg }}>
                      <motion.div
                        className="h-full"
                        style={{ background: currentTeamColor }}
                        animate={{ width: `${state.cardsTotalInTurn > 0 ? ((state.cardsTotalInTurn - state.cardsRemainingInTurn) / state.cardsTotalInTurn) * 100 : 0}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </GlassCard>
                </div>

                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-4">
                  <GlassCard accent={currentTeamColor} className="p-6 text-center">
                    <motion.div
                      className="text-6xl mb-3 inline-block"
                      animate={{ rotate: [0, 8, -8, 0] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                    >
                      💬
                    </motion.div>
                    <h3 className="tb-display text-3xl mb-2">
                      {amOnCurrentTeam ? 'في انتظار تلميحات الراوي...' : 'الفريق التاني بيلعب دلوقتي'}
                    </h3>
                    <p className="text-sm" style={{ color: C.textDim }}>
                      {amOnCurrentTeam
                        ? `اتفقوا مع فريقك في شات ${TEAM_LABEL[myTeam]} (تحت)`
                        : 'ركز — لو الراوي قال كلمة ممنوعة، دوس 🚨 غشاش'}
                    </p>
                    <div className="flex justify-center mt-5">
                      <CountdownRing
                        value={timeLeft}
                        total={60}
                        size={110}
                        color={timeLeft <= 10 ? C.orange : currentTeamColor}
                        label="ثانية"
                      />
                    </div>
                  </GlassCard>
                </motion.div>
              </>
            )}

            {state.turnCards && state.turnCards.length > 0 && (
              <GlassCard className="p-4">
                <p className="text-xs font-black mb-2" style={{ color: C.steelLight }}>
                  كلمات الدور ده ({state.turnCards.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {state.turnCards.map((t, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="text-xs px-3 py-1 font-black flex items-center gap-1.5 rounded-full"
                      style={{
                        background: t.result === 'correct' ? C.teal : 'transparent',
                        color: t.result === 'correct' ? C.bg : C.amber,
                        border: `2px solid ${t.result === 'correct' ? C.teal : C.amber}`,
                      }}
                    >
                      {t.result === 'correct' ? '✅' : '⏭️'} {t.word}
                    </motion.span>
                  ))}
                </div>
              </GlassCard>
            )}

            {state.cheatEvents && state.cheatEvents.length > 0 && (
              <GlassCard className="p-3 mt-4" accent={C.orange}>
                <p className="text-[11px] font-black mb-2" style={{ color: C.orange }}>🚨 آخر اتهامات الغش</p>
                <div className="taboo-scroll space-y-1 max-h-32 overflow-y-auto">
                  {state.cheatEvents.slice(-3).reverse().map((e, i) => (
                    <p key={i} className="text-xs" style={{ color: C.textDim }}>
                      <span style={{ color: C.amber }}>{e.accuserName}</span> اتهم{' '}
                      <span style={{ color: C.orange }}>{e.describerName}</span> بالغش —{' '}
                      <span style={{ color: C.orange }}>-1</span> لـ {TEAM_LABEL[e.team]}
                    </p>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>

          <div className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-4 h-[calc(100vh-100px)]">
              <ChatPanel
                chat={state.chat}
                onSend={(text, channel) => emit('tb_chat_send', { text, channel })}
                me={me}
                players={state.players}
                isMobileOpen={true}
                onClose={() => {}}
              />
            </div>
          </div>
        </div>

        <div className="lg:hidden">
          <ChatPanel
            chat={state.chat}
            onSend={(text, channel) => emit('tb_chat_send', { text, channel })}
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
  // GAME END
  // ============================================================
  const renderGameEnd = () => {
    const redScore = state.scores.red;
    const blueScore = state.scores.blue;
    let winner = null;
    if (redScore > blueScore) winner = 'red';
    else if (blueScore > redScore) winner = 'blue';

    const isWinner = myTeam === winner;
    const wColor = winner ? TEAM_COLOR[winner] : C.amber;
    const wDeep = winner ? TEAM_DEEP[winner] : C.amberDeep;

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 relative">
        {winner && <Confetti />}

        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220 }}
          className="relative z-30 text-center"
        >
          <div
            className="px-6 py-10 rounded-2xl"
            style={{ background: wColor, color: C.bg, boxShadow: `0 24px 50px -22px ${wColor}` }}
          >
            <div className="text-7xl mb-3">{winner ? (isWinner ? '🏆' : '😔') : '🤝'}</div>
            <p className="text-xs font-black mb-2 opacity-70">{winner ? 'الفائز' : 'تعادل'}</p>
            <h2 className="tb-display text-5xl sm:text-6xl">{winner ? TEAM_LABEL[winner] : 'الاتنين كسبوا!'}</h2>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8">
            {['red', 'blue'].map((k) => (
              <GlassCard key={k} accent={TEAM_COLOR[k]} className="px-8 py-5">
                <p className="text-xs font-black mb-1" style={{ color: TEAM_COLOR[k] }}>{TEAM_DOT[k]} {k === 'red' ? 'برتقالي' : 'فيروزي'}</p>
                <p className="tb-display text-6xl tabular-nums" style={{ color: TEAM_COLOR[k] }}>
                  {k === 'red' ? redScore : blueScore}
                </p>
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
            <GlassButton variant="success" size="lg" onClick={() => emit('tb_reset')} className="w-full">
              🔄 العب تاني
            </GlassButton>
          </motion.div>
        )}
      </div>
    );
  };

  const getReviewMessage = () => {
    if (!state) return '';
    const justPlayedTeam = TEAM_LABEL[state.currentTeam];
    const isRoundComplete = state.turnIndex % 2 === 1; // 1، 3، 5 = الفريق التاني خلص
    if (isRoundComplete) {
      return `✅ خلصت اللفة — استعدوا للفة اللي بعدها!`;
    } else {
      const nextTeam = state.currentTeam === 'red' ? 'blue' : 'red';
      return `✅ خلص دور ${justPlayedTeam} — الدور على ${TEAM_LABEL[nextTeam]}!`;
    }
  };

  // ============================================================
  // MAIN
  // ============================================================
  return (
    <div dir="rtl" className="tb-root relative min-h-screen overflow-hidden" style={{ color: C.text }}>
      <FontStyle />
      <BackgroundFX />
      {renderHUD()}

      <AnimatePresence mode="wait">
        {phase === 'lobby' && (
          <motion.div key="lobby" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderLobby()}
          </motion.div>
        )}
        {(phase === 'playing' || phase === 'reviewing') && (
          <motion.div key="playing" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderPlayingOrReviewing()}
          </motion.div>
        )}
        {phase === 'gameEnd' && (
          <motion.div key="gameEnd" className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderGameEnd()}
          </motion.div>
        )}
      </AnimatePresence>

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <AnimatePresence>
        {showConfirmCheat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowConfirmCheat(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <GlassCard accent={C.orange} className="overflow-hidden text-center">
                <div className="h-2.5" style={{ background: HAZARD }} />
                <div className="p-6">
                  <div className="text-6xl mb-3">🚨</div>
                  <h3 className="tb-display text-3xl mb-3">اتهام بالغش</h3>
                  <p className="text-sm mb-1" style={{ color: C.textDim }}>
                    الراوي <span className="font-black" style={{ color: C.amber }}>{state.currentDescriberName}</span>
                  </p>
                  <p className="text-sm mb-5" style={{ color: C.textDim }}>استخدم كلمة من الممنوعات؟</p>

                  <div className="p-3 mb-4 rounded-xl" style={{ background: C.card2, borderRight: `5px solid ${C.orange}` }}>
                    <p className="text-xs" style={{ color: C.text }}>
                      النتيجة: <strong style={{ color: C.orange }}>-1 نقطة</strong> لـ {TEAM_LABEL[state.currentTeam]}،
                      والدور يروح للفريق التاني فورًا.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <GlassButton variant="neutral" size="md" onClick={() => setShowConfirmCheat(false)} className="flex-1">
                      ✖ إلغاء
                    </GlassButton>
                    <GlassButton variant="red" size="md" onClick={() => { emit('tb_cheat'); setShowConfirmCheat(false); }} className="flex-1">
                      🚨 ثبّت الاتهام
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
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
              className="px-6 py-3 font-black rounded-full"
              style={{ background: C.orange, color: C.bg, boxShadow: `0 10px 24px -10px ${C.orange}` }}
            >
              ⚠️ {error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}