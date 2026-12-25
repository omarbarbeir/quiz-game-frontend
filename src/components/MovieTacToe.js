// components/MovieTacToeRound.jsx
// 🎬 XO السينمائية / كورة — TTT + Connect4 · فردي + جماعي
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaHome, FaSignOutAlt, FaRedo, FaCommentDots,
} from 'react-icons/fa';

/* ==================== Theme ==================== */
const C = {
  bg0: '#0B1426',
  bg1: '#101C33',
  surface: '#15233E',
  surface2: '#1C2E4F',
  text: '#EEF2F6',
  muted: '#9CC6E0',
  dim: '#5E7898',
  cinema:   { primary: '#FF5A1F', light: '#FF8A5C', rgb: '255,90,31' },
  football: { primary: '#329DD2', light: '#6CBDE6', rgb: '50,157,210' },
  success:  { primary: '#3DF5A6', rgb: '61,245,166' },
  neutral:  { rgb: '156,198,224' },
  danger:   { rgb: '255,59,59' },
};

const PALETTE = [
  { name: 'أخضر نعناعي', hex: '#3DF5A6' },
  { name: 'أزرق', hex: '#329DD2' },
  { name: 'برتقالي', hex: '#FF5A1F' },
  { name: 'أحمر', hex: '#FF3B3B' },
  { name: 'ذهبي', hex: '#FFD21F' },
  { name: 'فيروزي', hex: '#14B8A6' },
  { name: 'سماوي', hex: '#9CC6E0' },
  { name: 'قرمزي', hex: '#E4002B' },
];

const CATEGORY_INFO = {
  cinema:   { emoji: '🎬', title: 'سينما', desc: 'ممثلين وأفلام مصرية وعربية', theme: C.cinema },
  football: { emoji: '⚽', title: 'كورة', desc: 'لاعبين وأندية عالمية', theme: C.football },
};

const C4_ROWS = 6;
const C4_COLS = 7;

function initials(label = '') {
  return label.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('');
}
function otherTeam(t) { return t === 1 ? 2 : 1; }
function hexToRgb(hex) {
  if (!hex) return '156,198,224';
  const m = hex.replace('#', '').match(/.{2}/g);
  if (!m) return '156,198,224';
  return m.map(x => parseInt(x, 16)).join(',');
}

/* ==================== Sound ==================== */
const SOUND_PATHS = {
  click:   '/sounds/click.mp3',
  correct: '/sounds/correct.mp3',
  wrong:   '/sounds/wrong.mp3',
  win:     '/sounds/win.mp3',
  place:   '/sounds/place.mp3',
};

class SoundEngine {
  constructor(paths = {}) { this.paths = paths; this.enabled = true; this.cache = {}; }
  setEnabled(v) { this.enabled = !!v; }
  play(name) {
    if (!this.enabled) return;
    const url = this.paths[name];
    if (!url) return;
    try { const a = new Audio(url); a.volume = 0.7; a.play().catch(() => {}); } catch {}
  }
}

/* ==================== Glass components ==================== */
function GlassBtn({ children, onClick, disabled, accent, variant = 'default', style = {}, className = '', title }) {
  const accentRGB = accent?.rgb || (variant === 'danger' ? C.danger.rgb : C.neutral.rgb);
  const isPrimary = variant === 'primary' && accent;
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';

  let bg, border, color, shadow;
  if (disabled) {
    bg = 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(0,0,0,0.2))';
    border = '1px solid rgba(255,255,255,0.05)';
    color = C.dim; shadow = 'none';
  } else if (isDanger) {
    bg = `linear-gradient(135deg, rgba(${C.danger.rgb},0.42), rgba(${C.danger.rgb},0.1))`;
    border = `1px solid rgba(${C.danger.rgb},0.6)`;
    color = '#fecaca';
    shadow = `0 8px 20px rgba(${C.danger.rgb},0.3), inset 0 1px 1px rgba(255,255,255,0.18)`;
  } else if (isPrimary) {
    bg = `linear-gradient(135deg, rgba(${accentRGB},0.55), rgba(${accentRGB},0.12))`;
    border = `1px solid rgba(${accentRGB},0.7)`;
    color = '#fff';
    shadow = `0 10px 24px rgba(${accentRGB},0.4), inset 0 1px 1px rgba(255,255,255,0.28), inset 0 0 20px rgba(${accentRGB},0.15)`;
  } else if (isGhost) {
    bg = 'rgba(255,255,255,0.02)';
    border = '1px solid rgba(255,255,255,0.1)';
    color = C.muted; shadow = 'none';
  } else {
    bg = 'linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02))';
    border = '1px solid rgba(255,255,255,0.14)';
    color = C.text;
    shadow = '0 6px 18px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.18)';
  }

  return (
    <motion.button
      onClick={onClick} disabled={disabled} title={title}
      whileHover={!disabled ? { y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.96 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`relative rounded-xl font-black overflow-hidden ${className}`}
      style={{
        background: bg,
        backdropFilter: 'blur(20px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
        border, color, boxShadow: shadow,
        cursor: disabled ? 'not-allowed' : 'pointer',
        padding: '10px 18px', ...style,
      }}>
      {!disabled && (
        <span className="absolute top-0 left-0 right-0 pointer-events-none"
          style={{ height: '50%', background: 'linear-gradient(180deg, rgba(255,255,255,0.16), transparent)', borderRadius: 'inherit' }} />
      )}
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
}

function GlassPanel({ children, accent, className = '', style = {} }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <div className={`relative rounded-2xl ${className}`}
      style={{
        background: `linear-gradient(145deg, rgba(${accentRGB},0.08), rgba(21,35,62,0.7))`,
        backdropFilter: 'blur(20px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
        border: `1px solid rgba(${accentRGB},0.2)`,
        boxShadow: `0 12px 40px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.08)`,
        ...style,
      }}>
      <span className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)' }} />
      {children}
    </div>
  );
}

/* ==================== Header ==================== */
function Header({ title, onExit, accent, extra, phaseLabel }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <header className="relative z-20 flex items-center justify-between px-3 sm:px-5 py-2.5 gap-3"
      style={{
        background: `linear-gradient(90deg, ${C.bg1}ee, ${C.bg0}cc, ${C.bg1}ee)`,
        backdropFilter: 'blur(20px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
        borderBottom: `1px solid rgba(${accentRGB},0.2)`,
        boxShadow: `0 4px 24px rgba(0,0,0,0.5), inset 0 -1px 0 rgba(${accentRGB},0.08)`,
      }}>
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-xl sm:text-2xl" style={{ filter: `drop-shadow(0 0 10px rgba(${accentRGB},0.7))` }}>🎮</span>
        <h1 className="font-black text-sm sm:text-base whitespace-nowrap"
          style={{
            background: `linear-gradient(135deg, #fff, rgba(${accentRGB},1))`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
          {title}
        </h1>
        {phaseLabel && (
          <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full font-black"
            style={{ background: `rgba(${accentRGB},0.15)`, color: `rgb(${accentRGB})`, border: `1px solid rgba(${accentRGB},0.4)` }}>
            {phaseLabel}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {extra}
        {onExit && (
          <GlassBtn onClick={onExit} variant="danger" style={{ padding: '8px 12px' }}>
            <FaSignOutAlt size={12} />
            <span className="hidden sm:inline text-xs">خروج</span>
          </GlassBtn>
        )}
      </div>
    </header>
  );
}

/* ==================== ChatToggleButton ==================== */
function ChatToggleButton({ onClick, unread, teamColor }) {
  const teamRGB = hexToRgb(teamColor);
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
      title="افتح شات الفريق"
      className="relative rounded-xl font-black flex items-center justify-center gap-1.5"
      style={{
        background: `linear-gradient(135deg, rgba(${teamRGB},0.28), rgba(${teamRGB},0.06))`,
        border: `1px solid rgba(${teamRGB},0.5)`,
        color: C.text,
        padding: '8px 12px',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        cursor: 'pointer',
      }}>
      <FaCommentDots size={13} style={{ color: teamColor }} />
      <span className="hidden sm:inline text-xs">الشات</span>
      {unread > 0 && (
        <motion.span
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-black px-1"
          style={{
            background: '#FF3B3B',
            color: '#fff',
            boxShadow: '0 2px 8px rgba(255,59,59,0.6)',
          }}>
          {unread > 99 ? '99+' : unread}
        </motion.span>
      )}
    </motion.button>
  );
}

/* ==================== ChatDrawer (NEW — overlay) ==================== */
function ChatDrawer({ team, messages, input, setInput, onSend, onClose }) {
  const boxRef = useRef(null);
  const teamColor = team?.color || '#9CC6E0';
  const teamRGB = hexToRgb(teamColor);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="chat-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-[113]"
        style={{
          background: 'rgba(0,0,0,0.45)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }} />

      {/* Drawer */}
      <motion.aside
        key="chat-drawer"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="fixed top-0 right-0 bottom-0 z-[114] flex flex-col"
        style={{
          width: 'min(92vw, 400px)',
          background: `linear-gradient(145deg, rgba(${teamRGB},0.16), rgba(11,20,38,0.96))`,
          backdropFilter: 'blur(28px) saturate(1.7)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.7)',
          borderLeft: `1px solid rgba(${teamRGB},0.45)`,
          boxShadow: `-20px 0 60px rgba(0,0,0,0.6), inset 1px 0 0 rgba(255,255,255,0.08)`,
        }}>

        {/* Header */}
        <div className="flex items-center justify-between p-4 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                background: `rgba(${teamRGB},0.2)`,
                border: `1px solid ${teamColor}`,
              }}>
              <FaCommentDots size={14} style={{ color: teamColor }} />
            </span>
            <div className="min-w-0">
              <div className="font-black text-sm truncate" style={{ color: teamColor }}>
                شات {team?.name || 'فريق'}
              </div>
              <div className="text-[10px]" style={{ color: C.muted }}>رسائل خاصة بفريقك</div>
            </div>
          </div>
          <button onClick={onClose} aria-label="إغلاق" title="إغلاق (Esc)"
            className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
              color: C.muted,
              cursor: 'pointer',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,59,59,0.35)';
              e.currentTarget.style.color = '#fecaca';
              e.currentTarget.style.borderColor = 'rgba(255,59,59,0.6)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.color = C.muted;
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
            }}>
            ✕
          </button>
        </div>

        {/* Messages */}
        <div ref={boxRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-2"
          style={{ overscrollBehavior: 'contain' }}>
          {messages.length === 0 && (
            <div className="text-center py-10">
              <div className="text-4xl mb-2 opacity-40">💬</div>
              <div className="text-xs" style={{ color: C.dim }}>محدش كتب حاجة لسه — ابدأ الكلام!</div>
            </div>
          )}
          {messages.map((m, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
              className="text-sm px-3 py-2 rounded-xl"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
              <span className="font-black" style={{ color: teamColor }}>{m.who}:</span>{' '}
              <span style={{ color: C.text }}>{m.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex gap-2">
            <input value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && onSend()}
              placeholder="اكتب رسالة..."
              className="flex-1 px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{
                background: 'rgba(0,0,0,0.4)',
                border: `1px solid rgba(${teamRGB},0.4)`,
                color: C.text,
              }} />
            <GlassBtn onClick={onSend} accent={{ rgb: teamRGB }}
              style={{ padding: '8px 14px', fontSize: 12 }}>
              إرسال
            </GlassBtn>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

/* ==================== ModeCard ==================== */
function ModeCard({ emoji, title, tagline, subtitle, features, onClick, accent, disabled }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <motion.button onClick={onClick} disabled={disabled}
      whileHover={!disabled ? { y: -8, scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className="relative rounded-3xl p-7 sm:p-8 text-center overflow-hidden flex-1 min-w-[240px]"
      style={{
        background: `linear-gradient(145deg, rgba(${accentRGB},0.24), rgba(${accentRGB},0.03))`,
        backdropFilter: 'blur(22px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(22px) saturate(1.6)',
        border: `2px solid rgba(${accentRGB},0.5)`,
        boxShadow: `0 22px 60px rgba(0,0,0,0.45), 0 0 50px rgba(${accentRGB},0.18), inset 0 1px 1px rgba(255,255,255,0.22)`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}>
      <motion.span animate={{ opacity: [0.25, 0.55, 0.25] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 0%, rgba(${accentRGB},0.4), transparent 70%)` }} />
      <span className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)' }} />

      <div className="relative z-10">
        <motion.div animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-7xl mb-4"
          style={{ filter: `drop-shadow(0 8px 22px rgba(${accentRGB},0.6))` }}>
          {emoji}
        </motion.div>
        <div className="text-[10px] font-black uppercase tracking-widest mb-1.5"
          style={{ color: `rgb(${accentRGB})` }}>{tagline}</div>
        <div className="text-2xl sm:text-3xl font-black text-white mb-2">{title}</div>
        <div className="text-sm mb-4" style={{ color: C.muted }}>{subtitle}</div>
        {features && (
          <div className="text-xs space-y-1.5 mb-5" style={{ color: C.muted }}>
            {features.map((f, i) => (
              <div key={i} className="flex items-center justify-center gap-2">
                <span style={{ color: `rgb(${accentRGB})` }}>✓</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        )}
        <div className="inline-block px-7 py-3 rounded-xl font-black text-sm"
          style={{
            background: `linear-gradient(135deg, rgba(${accentRGB},0.95), rgba(${accentRGB},0.55))`,
            color: '#fff',
            boxShadow: `0 12px 30px rgba(${accentRGB},0.45), inset 0 1px 1px rgba(255,255,255,0.3)`,
          }}>
          ابدأ الآن ←
        </div>
      </div>
    </motion.button>
  );
}

/* ==================== ChoiceCard ==================== */
function ChoiceCard({ emoji, title, desc, onClick, accent, disabled = false }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <motion.button onClick={onClick} disabled={disabled}
      whileHover={!disabled ? { y: -5, scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="relative rounded-2xl p-6 text-center overflow-hidden flex-1 min-w-[200px]"
      style={{
        background: `linear-gradient(145deg, rgba(${accentRGB},0.18), rgba(${accentRGB},0.03))`,
        backdropFilter: 'blur(20px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
        border: `1.5px solid rgba(${accentRGB},0.5)`,
        boxShadow: `0 14px 36px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.18), 0 0 24px rgba(${accentRGB},0.15)`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}>
      <span className="absolute top-0 left-0 right-0 pointer-events-none"
        style={{ height: '40%', background: 'linear-gradient(180deg, rgba(255,255,255,0.14), transparent)' }} />
      <div className="relative z-10">
        <div className="text-5xl mb-3" style={{ filter: `drop-shadow(0 6px 14px rgba(${accentRGB},0.5))` }}>{emoji}</div>
        <div className="text-xl font-black text-white mb-1">{title}</div>
        <div className="text-xs" style={{ color: C.muted }}>{desc}</div>
      </div>
    </motion.button>
  );
}

function Waiting({ text, accent }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <div className="text-center py-8">
      <motion.div animate={{ opacity: [0.4, 1, 0.4], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="text-4xl mb-3"
        style={{ filter: `drop-shadow(0 0 12px rgba(${accentRGB},0.5))` }}>
        ⏳
      </motion.div>
      <p className="text-sm font-bold" style={{ color: C.muted }}>{text}</p>
    </div>
  );
}

/* ==================== SetupShell ==================== */
function SetupShell({ children, accent, title, subtitle, emoji }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <motion.div initial={{ scale: 0.92, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="w-full max-w-4xl my-auto">
        <GlassPanel accent={accent} className="p-6 sm:p-8">
          <div className="text-center mb-6">
            {emoji && (
              <div className="text-5xl mb-2" style={{ filter: `drop-shadow(0 0 16px rgba(${accentRGB},0.7))` }}>{emoji}</div>
            )}
            <h2 className="text-2xl sm:text-3xl font-black mb-1"
              style={{
                background: `linear-gradient(135deg, #fff, rgba(${accentRGB},1))`,
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
              {title}
            </h2>
            {subtitle && <p className="text-xs sm:text-sm" style={{ color: C.muted }}>{subtitle}</p>}
          </div>
          {children}
        </GlassPanel>
      </motion.div>
    </div>
  );
}

/* ==================== Board Clue ==================== */
function ClueHeader({ item, small, accent }) {
  const [imgFailed, setImgFailed] = useState(false);
  const accentRGB = accent?.rgb || C.neutral.rgb;
  const label = item?.label || '';
  const image = item?.image;
  const sz = small ? 42 : 52;
  return (
    <div className="flex flex-col items-center justify-center gap-1 p-1 select-none">
      {image && !imgFailed ? (
        <img src={image} alt={label} onError={() => setImgFailed(true)} className="rounded-full object-cover"
          style={{ width: sz, height: sz, border: `2px solid rgba(${accentRGB},0.6)`, boxShadow: `0 0 12px rgba(${accentRGB},0.3), inset 0 1px 1px rgba(255,255,255,0.2)` }} />
      ) : (
        <div className="rounded-full flex items-center justify-center font-black"
          style={{
            width: sz, height: sz, fontSize: sz * 0.38,
            background: `linear-gradient(145deg, rgba(${accentRGB},0.28), rgba(${accentRGB},0.06))`,
            border: `2px solid rgba(${accentRGB},0.55)`, color: C.text, textShadow: '0 1px 3px rgba(0,0,0,0.6)',
          }}>
          {initials(label)}
        </div>
      )}
      <div className={`text-center font-bold leading-tight ${small ? 'text-[9px]' : 'text-[10px]'}`}
        style={{ color: C.text, maxWidth: small ? 60 : 80, textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
        {label}
      </div>
    </div>
  );
}

/* ==================== TTT Cell ==================== */
function TttCell({ cell, cellTeam, isSelected, isPending, pendingColor, onClick, clickable, accent }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  const common = {
    background: cell && cellTeam ? `linear-gradient(145deg, ${cellTeam.color}30, ${cellTeam.color}08)` : 'linear-gradient(145deg, rgba(255,255,255,0.03), rgba(0,0,0,0.22))',
    backdropFilter: 'blur(14px) saturate(1.4)',
    WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
    border: `2.5px solid ${cell && cellTeam ? cellTeam.color : isSelected ? `rgb(${accentRGB})` : isPending ? pendingColor : 'rgba(255,255,255,0.08)'}`,
    boxShadow: cell && cellTeam ? `0 0 24px ${cellTeam.color}66, inset 0 1px 1px rgba(255,255,255,0.12)`
      : isPending ? `0 0 20px ${pendingColor}66, inset 0 1px 1px rgba(255,255,255,0.12)`
      : isSelected ? `0 0 20px rgba(${accentRGB},0.4), inset 0 1px 1px rgba(255,255,255,0.12)`
      : 'inset 0 1px 1px rgba(255,255,255,0.06)',
    cursor: clickable ? 'pointer' : 'default',
    transition: 'all 0.25s',
  };
  if (cell && cellTeam) return (
    <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="aspect-square rounded-2xl flex flex-col items-center justify-center p-2 text-center overflow-hidden" style={common}>
      <div className="text-[13px] font-black mb-1 leading-tight truncate w-full" style={{ color: cellTeam.color }}>{cellTeam.name}</div>
      <div className="text-xs font-bold leading-tight break-words text-center" style={{ color: C.text }}>{cell.text}</div>
    </motion.div>
  );
  if (isPending) return (
    <div className="aspect-square rounded-2xl flex items-center justify-center overflow-hidden" style={common}>
      <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.4, repeat: Infinity }}
        className="text-[10px] font-black" style={{ color: pendingColor }}>قيد التصويت...</motion.span>
    </div>
  );
  return (
    <button onClick={onClick} disabled={!clickable} className="aspect-square rounded-2xl flex items-center justify-center overflow-hidden" style={common}>
      <span className="text-2xl opacity-40" style={{ color: C.dim }}>?</span>
    </button>
  );
}

/* ==================== C4 Cell ==================== */
function C4Cell({ cell, cellTeam, isPending, pendingColor, isHighlighted, activeColor }) {
  const fill = cell && cellTeam ? `radial-gradient(circle at 30% 25%, ${cellTeam.color}ff, ${cellTeam.color}90)`
    : isPending ? `radial-gradient(circle at 30% 25%, ${pendingColor}dd, ${pendingColor}80)`
    : isHighlighted ? 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.1), rgba(255,255,255,0.02))'
    : 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.06), rgba(0,0,0,0.35))';
  const border = cell && cellTeam ? `3px solid ${cellTeam.color}` : isHighlighted ? `3px solid ${activeColor}` : isPending ? `3px solid ${pendingColor}` : '3px solid rgba(255,255,255,0.1)';
  return (
    <div className="w-full h-full flex items-center justify-center p-1">
      <motion.div initial={cell ? { scale: 0.3, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: '100%', aspectRatio: '1', maxWidth: 88, background: fill, border,
          boxShadow: cell ? `0 0 22px ${cellTeam.color}80, inset 0 3px 4px rgba(255,255,255,0.35), inset 0 -3px 5px rgba(0,0,0,0.3)`
            : isPending ? `0 0 22px ${pendingColor}80, inset 0 3px 4px rgba(255,255,255,0.3)`
            : isHighlighted ? `0 0 18px ${activeColor}66`
            : 'inset 0 3px 5px rgba(0,0,0,0.5)',
        }}>
        {cell && (<span className="text-[11px] font-black text-white text-center px-1 leading-tight break-words" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.7)' }}>{cell.text}</span>)}
        {isPending && (<motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-[10px] font-bold text-white">...</motion.span>)}
      </motion.div>
    </div>
  );
}

/* ==================== Winner Screen ==================== */
function WinnerModal({ winner, game, teamOf, isAdmin, onNewRound, onReset, onExit }) {
  const confetti = useMemo(() => Array.from({ length: 30 }).map((_, i) => ({
    id: i, left: Math.random() * 100, delay: Math.random() * 2, duration: 3 + Math.random() * 2,
    color: ['#FF5A1F', '#329DD2', '#3DF5A6', '#FFD21F', '#FF3B3B'][i % 5],
    size: 6 + Math.random() * 8, rotate: Math.random() * 360,
  })), []);
  const winningTeam = !winner.draw && winner.team ? teamOf(winner.team) : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.85), rgba(0,0,0,0.95))' }}>
      {!winner.draw && confetti.map(c => (
        <div key={c.id} style={{
          position: 'absolute', top: -20, left: `${c.left}%`, width: c.size, height: c.size * 1.6,
          background: c.color, borderRadius: 2,
          animation: `mtttFall ${c.duration}s linear ${c.delay}s infinite`,
          transform: `rotate(${c.rotate}deg)`, pointerEvents: 'none', boxShadow: `0 0 8px ${c.color}80`,
        }} />
      ))}
      <style>{`@keyframes mtttFall { 0% { transform: translateY(-20px) rotate(0deg); opacity: 1; } 100% { transform: translateY(105vh) rotate(720deg); opacity: 0; } }`}</style>
      <motion.div initial={{ scale: 0.75, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 22 }} className="relative max-w-md w-full text-center" style={{ zIndex: 10 }}>
        <GlassPanel accent={winningTeam ? { rgb: hexToRgb(winningTeam.color) } : undefined} className="p-8">
          {winner.draw ? (
            <>
              <div className="text-7xl mb-3">🤝</div>
              <h2 className="text-3xl font-black mb-2" style={{ color: C.text }}>تعادل!</h2>
              <p className="text-sm" style={{ color: C.muted }}>الأرض امتلت والنتيجة متساوية</p>
            </>
          ) : (
            <>
              <motion.div initial={{ scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }} className="text-8xl mb-3"
                style={{ filter: `drop-shadow(0 0 24px ${winningTeam?.color || '#fff'})` }}>🏆</motion.div>
              <h2 className="text-4xl font-black mb-2"
                style={{
                  background: `linear-gradient(135deg, #fff, ${winningTeam?.color || '#fff'})`,
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>
                {winningTeam?.name || 'الفريق'} فاز!
              </h2>
              {winner.byMajority && !winner.byDisconnect && (<p className="text-sm mb-4" style={{ color: C.muted }}>بالأغلبية (أكتر مربعات)</p>)}
              {winner.byDisconnect && (<p className="text-sm mb-4" style={{ color: C.muted }}>الفريق التاني انسحب</p>)}
            </>
          )}
          <div className="flex justify-center gap-3 mt-6 flex-wrap">
            {isAdmin && (
              <>
                <GlassBtn onClick={onNewRound} accent={{ rgb: winningTeam ? hexToRgb(winningTeam.color) : C.neutral.rgb }} variant="primary">
                  <FaRedo size={12} /> مجموعة جديدة
                </GlassBtn>
                <GlassBtn onClick={onReset} variant="ghost">↩️ من الأول</GlassBtn>
              </>
            )}
            <GlassBtn onClick={onExit} variant="danger"><FaHome size={12} /> خروج</GlassBtn>
          </div>
          {!isAdmin && (<p className="text-xs mt-4" style={{ color: C.dim }}>بانتظار المُيسّر للبدء من جديد...</p>)}
        </GlassPanel>
      </motion.div>
    </motion.div>
  );
}

/* ==================== CaptainPicker ==================== */
function CaptainPicker({ title, emoji, selectedId, otherSelectedId, players, onSelect, accent, disabled }) {
  const accentRGB = accent?.rgb || C.neutral.rgb;
  return (
    <GlassPanel accent={accent} className="p-4">
      <div className="text-center mb-3">
        <div className="text-3xl mb-1" style={{ filter: `drop-shadow(0 0 14px rgba(${accentRGB},0.6))` }}>{emoji}</div>
        <div className="font-black text-sm" style={{ color: C.text }}>{title}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {players.map(p => {
          const isSelected = selectedId === p.id;
          const isOther = otherSelectedId === p.id;
          return (
            <motion.button key={p.id}
              onClick={() => !isOther && !disabled && onSelect(p.id)}
              disabled={isOther || disabled}
              whileHover={!isOther && !disabled ? { y: -2, scale: 1.03 } : {}}
              whileTap={!isOther && !disabled ? { scale: 0.97 } : {}}
              className="p-3 rounded-xl text-center relative overflow-hidden"
              style={{
                background: isSelected ? `linear-gradient(145deg, rgba(${accentRGB},0.45), rgba(${accentRGB},0.18))` : 'rgba(255,255,255,0.04)',
                border: isSelected ? `2px solid rgb(${accentRGB})` : '1px solid rgba(255,255,255,0.1)',
                boxShadow: isSelected ? `0 8px 22px rgba(${accentRGB},0.35), inset 0 1px 1px rgba(255,255,255,0.18)` : 'none',
                opacity: isOther ? 0.35 : 1,
                cursor: isOther || disabled ? 'not-allowed' : 'pointer',
              }}>
              <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-1.5 font-black text-sm"
                style={{
                  background: isSelected ? `rgb(${accentRGB})` : 'rgba(255,255,255,0.12)',
                  color: isSelected ? '#0a0b10' : C.text,
                }}>
                {initials(p.name)}
              </div>
              <div className="text-xs font-bold truncate" style={{ color: C.text }}>{p.name}</div>
              {isSelected && (<div className="text-[9px] mt-1 font-black" style={{ color: `rgb(${accentRGB})` }}>👑 مختار</div>)}
              {isOther && (<div className="text-[9px] mt-1" style={{ color: C.dim }}>للفريق التاني</div>)}
            </motion.button>
          );
        })}
      </div>
    </GlassPanel>
  );
}

/* ==================== ColorSwatchPicker ==================== */
function ColorSwatchPicker({ value, onChange, disabledHex, disabled }) {
  return (
    <div className="flex flex-wrap gap-2">
      {PALETTE.map(c => {
        const isDisabled = disabledHex === c.hex;
        const isSelected = value === c.hex;
        return (
          <motion.button key={c.hex} type="button"
            disabled={disabled || isDisabled}
            onClick={() => onChange(c.hex)}
            title={c.name}
            whileHover={!disabled && !isDisabled ? { scale: 1.12, y: -2 } : {}}
            whileTap={!disabled && !isDisabled ? { scale: 0.9 } : {}}
            className="rounded-full flex items-center justify-center font-black text-xs"
            style={{
              width: 34, height: 34,
              background: `radial-gradient(circle at 30% 25%, ${c.hex}, ${c.hex}cc)`,
              boxShadow: isSelected
                ? `0 0 0 3px ${C.bg0}, 0 0 0 5px ${c.hex}, 0 0 22px ${c.hex}99`
                : `0 4px 12px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.3)`,
              opacity: disabled || isDisabled ? 0.25 : 1,
              cursor: disabled || isDisabled ? 'not-allowed' : 'pointer',
              border: '1px solid rgba(255,255,255,0.2)',
              color: isSelected ? '#fff' : 'transparent',
            }}>
            {isSelected ? '✓' : ''}
          </motion.button>
        );
      })}
    </div>
  );
}

/* ==================== TeamSetupPanel ==================== */
function TeamSetupPanel({
  teamNum, team, myId, players, playerName,
  canEditInfo, onEditInfo, canJoin, onJoin,
  isMe, otherColor, accent, isCaptain, draft, setDraft,
}) {
  const teamColor = team.color || '#666';
  const teamRGB = hexToRgb(teamColor);
  const captainName = team.captainId ? playerName(team.captainId) : null;

  useEffect(() => { setDraft({ name: team.name || '', color: team.color || '' }); }, [team.name, team.color]);

  const ready = draft.name?.trim() && draft.color && draft.color !== otherColor;

  return (
    <GlassPanel accent={{ rgb: teamRGB }} className="p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-2xl shrink-0">{teamNum === 1 ? '🔴' : '🔵'}</span>
          <div className="min-w-0">
            <div className="font-black text-base truncate" style={{ color: teamColor }}>
              {team.name || `الفريق ${teamNum}`}
            </div>
            <div className="text-[10px] font-bold truncate" style={{ color: C.muted }}>
              {captainName ? `👑 ${captainName}` : 'بدون قائد'}
            </div>
          </div>
        </div>
        {isMe && (
          <span className="text-[10px] font-black px-2 py-1 rounded-full shrink-0"
            style={{ background: `${teamColor}33`, color: teamColor, border: `1px solid ${teamColor}88` }}>
            أنت هنا ✓
          </span>
        )}
      </div>

      {canEditInfo && (
        <div className="mb-3 pb-3 border-b border-white/10">
          <div className="text-[10px] font-black mb-2" style={{ color: C.muted }}>
            {isCaptain ? '✏️ عدّل معلومات فريقك' : '🔧 تعديل (كأدمن)'}
          </div>
          <input value={draft.name}
            onChange={e => setDraft({ ...draft, name: e.target.value.slice(0, 30) })}
            placeholder="اسم الفريق" maxLength={30}
            className="w-full mb-2 px-3 py-2 rounded-lg text-sm font-bold outline-none"
            style={{ background: 'rgba(0,0,0,0.32)', border: `1px solid rgba(${teamRGB},0.4)`, color: C.text }} />
          <ColorSwatchPicker value={draft.color}
            onChange={hex => setDraft({ ...draft, color: hex })}
            disabledHex={otherColor} />
          <GlassBtn onClick={() => onEditInfo(draft)} disabled={!ready}
            accent={{ rgb: teamRGB }} variant="primary"
            style={{ padding: '7px 18px', fontSize: 12, marginTop: 10, width: '100%' }}>
            💾 حفظ معلومات الفريق
          </GlassBtn>
        </div>
      )}

      <div className="flex-1">
        <div className="text-[10px] font-black mb-1.5" style={{ color: C.muted }}>
          الأعضاء ({team.memberIds.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {team.memberIds.length === 0 && (
            <div className="text-xs italic" style={{ color: C.dim }}>لسه مفيش أعضاء</div>
          )}
          {team.memberIds.map(id => (
            <span key={id}
              className="px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"
              style={{
                background: `${teamColor}22`,
                border: `1px solid ${teamColor}66`,
                color: C.text,
              }}>
              {id === team.captainId && '👑 '}
              {playerName(id)}
              {id === myId && <span style={{ color: teamColor }}>(أنت)</span>}
            </span>
          ))}
        </div>
      </div>

      {canJoin && (
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-3">
          <GlassBtn onClick={onJoin} accent={{ rgb: teamRGB }} variant="primary"
            style={{ width: '100%', padding: '10px 16px', fontSize: 13 }}>
            ⚔️ انضم للفريق ده
          </GlassBtn>
        </motion.div>
      )}
    </GlassPanel>
  );
}

/* ==================== SoloSlot ==================== */
function SoloSlot({ slot, team, otherColor, myId, mySlot, draft, setDraft, onClaim, accent }) {
  const claimed = !!team.captainId;
  const isMe = team.captainId === myId;
  const blocked = mySlot !== null && mySlot !== slot && !claimed;
  const ready = draft.name?.trim() && draft.color && draft.color !== otherColor;
  const previewRGB = draft.color ? hexToRgb(draft.color) : accent.rgb;

  if (claimed) {
    return (
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
        <GlassPanel accent={{ rgb: hexToRgb(team.color) }} className="p-5 overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(255,255,255,0.06)', color: C.muted, border: '1px solid rgba(255,255,255,0.1)' }}>
              اللاعب {slot}
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
              style={{ background: `${team.color}22`, color: team.color, border: `1px solid ${team.color}55` }}>
              ✓ جاهز
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full flex items-center justify-center font-black text-lg shrink-0"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${team.color}, ${team.color}88)`,
                border: `2px solid ${team.color}`, color: '#0a0b10',
                boxShadow: `0 0 24px ${team.color}66, inset 0 2px 3px rgba(255,255,255,0.35)`,
              }}>
              {initials(team.name) || '؟'}
            </div>
            <div className="min-w-0">
              <div className="text-lg font-black truncate" style={{ color: team.color }}>{team.name}</div>
              <div className="text-xs" style={{ color: C.muted }}>{isMe ? 'أنت — جاهز للبدء' : 'تم الانضمام'}</div>
            </div>
          </div>
        </GlassPanel>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
      <GlassPanel accent={{ rgb: previewRGB }} className="p-5 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-black px-2.5 py-1 rounded-full"
            style={{ background: `rgba(${previewRGB},0.16)`, color: `rgb(${previewRGB})`, border: `1px solid rgba(${previewRGB},0.4)` }}>
            ✍️ اللاعب {slot}
          </span>
          <span className="text-[10px] font-bold" style={{ color: C.dim }}>
            {blocked ? 'اخترت خانة تانية' : 'اكتب اسمك واختار لونك'}
          </span>
        </div>

        {blocked ? (
          <div className="rounded-xl p-4 text-center" style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="text-2xl mb-1">🙌</div>
            <p className="text-xs font-bold" style={{ color: C.muted }}>معاك خانة تانية بالفعل</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                animate={draft.name?.trim() ? { scale: 1 } : { scale: [1, 1.05, 1] }}
                transition={draft.name?.trim() ? {} : { duration: 1.8, repeat: Infinity }}
                className="w-16 h-16 rounded-full flex items-center justify-center font-black text-xl shrink-0"
                style={{
                  background: draft.color ? `radial-gradient(circle at 30% 25%, ${draft.color}, ${draft.color}88)` : `radial-gradient(circle at 30% 25%, rgba(${accent.rgb},0.55), rgba(${accent.rgb},0.15))`,
                  border: `2px solid ${draft.color || `rgba(${accent.rgb},0.6)`}`,
                  color: draft.color ? '#0a0b10' : C.text,
                  boxShadow: draft.color ? `0 0 28px ${draft.color}66, inset 0 2px 3px rgba(255,255,255,0.35)` : `0 0 20px rgba(${accent.rgb},0.25), inset 0 2px 3px rgba(255,255,255,0.15)`,
                }}>
                {initials(draft.name?.trim() || '') || '؟'}
              </motion.div>
              <div className="flex-1 min-w-0">
                <input value={draft.name}
                  onChange={e => setDraft({ ...draft, name: e.target.value.slice(0, 24) })}
                  placeholder={`اسم اللاعب ${slot}...`} maxLength={24}
                  className="w-full px-3.5 py-3 rounded-xl text-sm font-bold outline-none"
                  style={{
                    background: 'rgba(0,0,0,0.32)',
                    border: `1px solid rgba(${accent.rgb},0.35)`,
                    color: C.text, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.25)',
                  }} />
                <div className="text-[10px] mt-1.5 px-1" style={{ color: C.dim }}>هيظهر الاسم ده في اللوحة</div>
              </div>
            </div>

            <div className="mb-4">
              <div className="text-[10px] font-black mb-2" style={{ color: C.muted }}>اختار لونك</div>
              <ColorSwatchPicker value={draft.color}
                onChange={hex => setDraft({ ...draft, color: hex })}
                disabledHex={otherColor} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-[10px] font-bold" style={{ color: C.dim }}>
                {ready ? 'جاهز للانضمام ✓' : 'اكمل الاسم واللون'}
              </div>
              <GlassBtn onClick={onClaim} disabled={!ready} accent={{ rgb: previewRGB }} variant="primary"
                style={{ padding: '10px 22px', fontSize: 13 }}>
                ✓ تأكيد اللاعب
              </GlassBtn>
            </div>
          </>
        )}
      </GlassPanel>
    </motion.div>
  );
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */
export default function MovieTacToe({ socket, roomCode, players, currentPlayer, isAdmin, onExit }) {
  const [game, setGame] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerKind, setTimerKind] = useState('answer');
  const [myTeamChat, setMyTeamChat] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [hiddenModal, setHiddenModal] = useState(false);
  const [voteHidden, setVoteHidden] = useState(false);

  // ✅ Chat drawer state
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const chatOpenRef = useRef(false);

  const [captain1Id, setCaptain1Id] = useState('');
  const [captain2Id, setCaptain2Id] = useState('');
  const [team1Draft, setTeam1Draft] = useState({ name: '', color: '' });
  const [team2Draft, setTeam2Draft] = useState({ name: '', color: '' });
  const [soloDraft1, setSoloDraft1] = useState({ name: '', color: '' });
  const [soloDraft2, setSoloDraft2] = useState({ name: '', color: '' });

  const soundRef = useRef(null);
  const lastWinnerKey = useRef(null);
  const myId = currentPlayer?.id;

  useEffect(() => { soundRef.current = new SoundEngine(SOUND_PATHS); }, []);
  const playSound = (n) => soundRef.current?.play(n);

  // ✅ Sync chatOpen ref + reset unread when opening
  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) setUnreadCount(0);
  }, [chatOpen]);

  const playerName = useCallback(id => players.find(p => p.id === id)?.name || '???', [players]);

  const myTeam = useMemo(() => {
    if (!game) return null;
    if (game.team1?.memberIds?.includes(myId)) return 1;
    if (game.team2?.memberIds?.includes(myId)) return 2;
    return null;
  }, [game, myId]);

  const teamOf = useCallback(n => game ? (n === 1 ? game.team1 : game.team2) : null, [game]);

  const accent = useMemo(() => {
    if (!game?.category) return C.neutral;
    return CATEGORY_INFO[game.category]?.theme || C.neutral;
  }, [game?.category]);

  /* ---------- Socket ---------- */
  useEffect(() => {
    if (!socket || !roomCode) return;
    socket.emit('mttt_init', { roomCode, playerId: myId });

    const onState = s => {
      setGame(s);
      if (s.team1) setTeam1Draft({ name: s.team1.name || '', color: s.team1.color || '' });
      if (s.team2) setTeam2Draft({ name: s.team2.name || '', color: s.team2.color || '' });
    };
    const onTimer = ({ timeLeft, kind }) => { setTimeLeft(timeLeft); setTimerKind(kind); };
    const onHistory = ({ messages }) => setMyTeamChat(messages || []);
    // ✅ Increment unread if chat is closed
    const onMsg = ({ entry }) => {
      setMyTeamChat(prev => [...prev, entry]);
      if (!chatOpenRef.current) setUnreadCount(n => n + 1);
    };

    socket.on('mttt_state', onState);
    socket.on('mttt_timer', onTimer);
    socket.on('mttt_chat_history', onHistory);
    socket.on('mttt_chat_message', onMsg);

    return () => {
      socket.off('mttt_state', onState);
      socket.off('mttt_timer', onTimer);
      socket.off('mttt_chat_history', onHistory);
      socket.off('mttt_chat_message', onMsg);
    };
  }, [socket, roomCode, myId]);

  useEffect(() => {
    if (game?.phase === 'ended' && game.winner) {
      const key = `${game.groupId}-${game.winner.team}-${game.cells.filter(Boolean).length}`;
      if (lastWinnerKey.current !== key) {
        lastWinnerKey.current = key;
        playSound('win');
      }
    }
  }, [game]);

  useEffect(() => { setHiddenModal(false); }, [game?.selectedCell, game?.selectedCol]);
  useEffect(() => { setVoteHidden(false); }, [game?.pendingAnswer?.text, game?.pendingAnswer?.cellIndex]);

  /* ---------- Emit helpers ---------- */
  const emit = (ev, payload = {}) => socket.emit(ev, { roomCode, ...payload });
  const setMode = m => emit('mttt_admin_set_mode', { mode: m });
  const setCategory = c => emit('mttt_admin_set_category', { category: c });
  const setGameType = gt => emit('mttt_admin_set_gametype', { gameType: gt });
  const submitCaptains = () => captain1Id && captain2Id && captain1Id !== captain2Id &&
    emit('mttt_set_captains', { captain1Id, captain2Id });
  const saveTeamInfo = (t, d) => emit('mttt_set_team_info', { playerId: myId, team: t, name: d.name, color: d.color });
  const joinTeam = (team) => emit('mttt_join_team', { team });
  const startTeamGame = () => emit('mttt_start_team_game');
  const claimSlot = (slot, d) => d.name.trim() && d.color &&
    emit('mttt_claim_solo_slot', { playerId: myId, slot, name: d.name, color: d.color });
  const selectCell = i => { setHiddenModal(false); emit('mttt_select_cell', { playerId: myId, cellIndex: i }); };
  const selectCol = c => { setHiddenModal(false); emit('mttt_select_col', { playerId: myId, col: c }); };
  const submitAnswer = () => {
    if (!answerInput.trim()) return;
    emit('mttt_submit_answer', { playerId: myId, text: answerInput });
    setAnswerInput('');
    setHiddenModal(false);
  };
  const vote = ok => emit('mttt_vote', { playerId: myId, correct: ok });
  const sendChat = () => {
    if (!chatInput.trim()) return;
    emit('mttt_chat_send', { playerId: myId, text: chatInput });
    setChatInput('');
  };
  const newRound = () => emit('mttt_new_round');
  const resetAll = () => emit('mttt_reset');

  /* ---------- Loading ---------- */
  if (!game) {
    return (
      <div className="fixed inset-0 z-[900] flex items-center justify-center"
        style={{ background: `radial-gradient(circle at 50% 40%, ${C.bg1}, ${C.bg0})` }}>
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 mx-auto rounded-full"
            style={{ border: '3px solid transparent', borderTopColor: C.cinema.primary, borderRightColor: C.football.primary }} />
          <p className="mt-4 text-sm font-black" style={{ color: C.muted }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const isTTT = game.gameType === 'ttt';
  const isC4 = game.gameType === 'c4';
  const active = teamOf(game.activeTeam);
  const isVoting = !!game.pendingAnswer;
  const isTeamMode = game.mode === 'team';
  const canActForMyTeam = myTeam === game.activeTeam;
  const canVote = isVoting && myTeam && myTeam !== game.pendingAnswer?.team;
  const timerMax = timerKind === 'vote' ? 20 : 45;
  const timerPct = Math.max(0, Math.min(100, (timeLeft / timerMax) * 100));

  const selectedCellIndex = game.selectedCell;
  const selectedColIndex = game.selectedCol;

  const selectedRowItem = selectedCellIndex !== null
    ? (isTTT ? game.rowItems[Math.floor(selectedCellIndex / 3)] : game.rowItems[Math.floor(selectedCellIndex / C4_COLS)])
    : null;
  const selectedColItem = selectedCellIndex !== null
    ? (isTTT ? game.colItems[selectedCellIndex % 3] : game.colItems[selectedCellIndex % C4_COLS])
    : null;

  const pendingCellIdx = game.pendingAnswer?.cellIndex ?? selectedCellIndex;
  const pendingRowItem = pendingCellIdx != null
    ? (isTTT ? game.rowItems[Math.floor(pendingCellIdx / 3)] : game.rowItems[Math.floor(pendingCellIdx / C4_COLS)])
    : null;
  const pendingColItem = pendingCellIdx != null
    ? (isTTT ? game.colItems[pendingCellIdx % 3] : game.colItems[pendingCellIdx % C4_COLS])
    : null;

  /* ============================================================
     SETUP SCREENS
     ============================================================ */

  if (game.phase === 'mode') return (
    <Shell>
      <Header title="XO السينمائية / كورة" accent={accent} onExit={onExit} phaseLabel="اختيار النمط" />
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div initial={{ scale: 0.92, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }} className="w-full max-w-5xl my-auto">
          <div className="text-center mb-8">
            <motion.div initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.1 }} className="text-6xl mb-3"
              style={{ filter: `drop-shadow(0 0 20px rgba(${accent.rgb},0.6))` }}>🎮</motion.div>
            <h1 className="text-3xl sm:text-4xl font-black mb-2"
              style={{
                background: `linear-gradient(135deg, #fff, rgba(${accent.rgb},1))`,
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
              اختر نمط اللعب
            </h1>
            <p className="text-sm" style={{ color: C.muted }}>إزاي تحب تلعب النهاردة؟</p>
          </div>
          {isAdmin ? (
            <div className="flex flex-col sm:flex-row gap-5">
              <ModeCard emoji="👤" tagline="SOLO" title="لعب فردي" subtitle="لاعب ضد لاعب"
                features={['سريع ومباشر', 'بدون تصويت', 'أسماء وألوان', 'يبدأ أوتوماتيك']}
                accent={{ rgb: '255,90,31' }} onClick={() => setMode('solo')} />
              <ModeCard emoji="⚔️" tagline="TEAM" title="لعب جماعي" subtitle="فريق ضد فريق"
                features={['قائد لكل فريق', 'انضمام ذاتي', 'تصويت جماعي', 'شات داخلي']}
                accent={{ rgb: '50,157,210' }} onClick={() => setMode('team')} />
            </div>
          ) : (
            <GlassPanel accent={accent} className="p-8 max-w-md mx-auto">
              <Waiting text="بانتظار الأدمن لاختيار النمط..." accent={accent} />
            </GlassPanel>
          )}
        </motion.div>
      </div>
    </Shell>
  );

  if (game.phase === 'category') return (
    <Shell>
      <Header title="XO السينمائية / كورة" accent={accent} onExit={onExit} phaseLabel="اختيار الفئة" />
      <SetupShell accent={accent} emoji="🎯" title="اختر الفئة" subtitle="سينما ولا كورة؟">
        {isAdmin ? (
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <ChoiceCard emoji="🎬" title="سينما" desc="ممثلين وأفلام مصرية" accent={C.cinema} onClick={() => setCategory('cinema')} />
            <ChoiceCard emoji="⚽" title="كورة" desc="لاعبين وأندية عالمية" accent={C.football} onClick={() => setCategory('football')} />
          </div>
        ) : <Waiting text="بانتظار الأدمن لاختيار الفئة..." accent={accent} />}
      </SetupShell>
    </Shell>
  );

  if (game.phase === 'gameType') return (
    <Shell>
      <Header title={`${CATEGORY_INFO[game.category]?.title} — اختر النوع`} accent={accent} onExit={onExit} phaseLabel="اختيار اللعبة" />
      <SetupShell accent={accent} emoji={CATEGORY_INFO[game.category]?.emoji} title="اختر نوع اللعبة" subtitle="إكس أو عادي ولا كونكت فور؟">
        {isAdmin ? (
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <ChoiceCard emoji="⭕" title="Tic Tac Toe" desc="3×3 — اربح بـ 3 في خط" accent={accent} onClick={() => setGameType('ttt')} />
            <ChoiceCard emoji="🔴" title="Connect 4" desc="6×7 — اربح بـ 4 في خط" accent={accent} onClick={() => setGameType('c4')} />
          </div>
        ) : <Waiting text="بانتظار الأدمن لاختيار نوع اللعبة..." accent={accent} />}
      </SetupShell>
    </Shell>
  );

  if (game.phase === 'captains') {
    const bothPicked = captain1Id && captain2Id && captain1Id !== captain2Id;
    return (
      <Shell>
        <Header title="اختيار القادة" accent={accent} onExit={onExit} phaseLabel="القادة" />
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <motion.div initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200 }} className="text-5xl mb-2"
                style={{ filter: `drop-shadow(0 0 16px rgba(${accent.rgb},0.6))` }}>👑</motion.div>
              <h2 className="text-2xl sm:text-3xl font-black mb-1" style={{ color: C.text }}>اختر قادة الفريقين</h2>
              <p className="text-xs sm:text-sm" style={{ color: C.muted }}>
                القادة هيسمّوا فرقهم ويختاروا الألوان — واللاعبين هينضموا بأنفسهم بعد كده
              </p>
            </div>
            {isAdmin ? (
              <>
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <CaptainPicker title="قائد الفريق الأول" emoji="🔴"
                    selectedId={captain1Id} otherSelectedId={captain2Id}
                    players={players} onSelect={setCaptain1Id}
                    accent={{ rgb: '255,90,31' }} />
                  <CaptainPicker title="قائد الفريق الثاني" emoji="🔵"
                    selectedId={captain2Id} otherSelectedId={captain1Id}
                    players={players} onSelect={setCaptain2Id}
                    accent={{ rgb: '50,157,210' }} />
                </div>
                <div className="flex justify-center">
                  <GlassBtn onClick={submitCaptains} disabled={!bothPicked}
                    accent={accent} variant="primary"
                    style={{ padding: '14px 40px', fontSize: 15 }}>
                    ✓ تأكيد القادة
                  </GlassBtn>
                </div>
              </>
            ) : (
              <GlassPanel accent={accent} className="p-8 max-w-md mx-auto">
                <Waiting text="بانتظار الأدمن لتحديد القادة..." accent={accent} />
              </GlassPanel>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  if (game.phase === 'team_setup') {
    const iAmCaptain1 = myId === game.team1.captainId;
    const iAmCaptain2 = myId === game.team2.captainId;
    const iAmInTeam1 = game.team1.memberIds?.includes(myId);
    const iAmInTeam2 = game.team2.memberIds?.includes(myId);
    const iAmCaptain = iAmCaptain1 || iAmCaptain2;
    const canEditTeam1 = iAmCaptain1;
    const canEditTeam2 = iAmCaptain2;
    const canJoinTeam1 = !iAmCaptain && !iAmInTeam1;
    const canJoinTeam2 = !iAmCaptain && !iAmInTeam2;

    const unassigned = game.draftPool || [];
    const totalPlayers = players.length;
    const assignedCount = totalPlayers - unassigned.length;
    const allAssigned = unassigned.length === 0;
    const infoReady = game.team1.name && game.team1.color &&
                      game.team2.name && game.team2.color &&
                      game.team1.color !== game.team2.color;
    const bothHaveMembers = game.team1.memberIds.length > 0 && game.team2.memberIds.length > 0;
    const canStart = allAssigned && infoReady && bothHaveMembers;

    return (
      <Shell>
        <Header title="تجهيز الفرق" accent={accent} onExit={onExit} phaseLabel="اختيار الفريق" />
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-5">
              <motion.div initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200 }} className="text-5xl mb-2"
                style={{ filter: `drop-shadow(0 0 16px rgba(${accent.rgb},0.6))` }}>⚔️</motion.div>
              <h2 className="text-2xl sm:text-3xl font-black mb-1" style={{ color: C.text }}>اختار فريقك</h2>
              <p className="text-xs sm:text-sm" style={{ color: C.muted }}>
                اضغط على الفريق اللي تحب تنضم له — تقدر تبدّل قبل ما اللعبة تبدأ
              </p>
            </div>

            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="flex justify-center mb-4">
              <div className="px-4 py-2 rounded-full flex items-center gap-3"
                style={{
                  background: allAssigned ? 'rgba(61,245,166,0.12)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${allAssigned ? 'rgba(61,245,166,0.4)' : 'rgba(255,255,255,0.1)'}`,
                }}>
                <span className="text-lg">{allAssigned ? '✅' : '⏳'}</span>
                <span className="text-sm font-black"
                  style={{ color: allAssigned ? C.success.primary : C.muted }}>
                  {assignedCount} من {totalPlayers} لاعب انضموا
                </span>
              </div>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <TeamSetupPanel teamNum={1} team={game.team1} myId={myId}
                players={players} playerName={playerName}
                canEditInfo={canEditTeam1} isCaptain={iAmCaptain1}
                onEditInfo={d => saveTeamInfo(1, d)}
                canJoin={canJoinTeam1} onJoin={() => joinTeam(1)}
                isMe={iAmInTeam1} otherColor={game.team2.color} accent={accent}
                draft={team1Draft} setDraft={setTeam1Draft} />
              <TeamSetupPanel teamNum={2} team={game.team2} myId={myId}
                players={players} playerName={playerName}
                canEditInfo={canEditTeam2} isCaptain={iAmCaptain2}
                onEditInfo={d => saveTeamInfo(2, d)}
                canJoin={canJoinTeam2} onJoin={() => joinTeam(2)}
                isMe={iAmInTeam2} otherColor={game.team1.color} accent={accent}
                draft={team2Draft} setDraft={setTeam2Draft} />
            </div>

            {unassigned.length > 0 && (
              <GlassPanel accent={accent} className="p-4 mb-4">
                <div className="text-xs font-black mb-2 flex items-center gap-2" style={{ color: C.muted }}>
                  <span>⏳</span>
                  <span>لسه ما انضموش ({unassigned.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {unassigned.map(id => (
                    <span key={id} className="px-3 py-1.5 rounded-full text-xs font-bold"
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: C.text,
                      }}>
                      {playerName(id)}
                      {id === myId && ' (أنت)'}
                    </span>
                  ))}
                </div>
              </GlassPanel>
            )}

            {isAdmin ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-2 mt-6">
                <motion.div animate={canStart ? { scale: [1, 1.02, 1] } : {}}
                  transition={canStart ? { duration: 2, repeat: Infinity } : {}}>
                  <GlassBtn onClick={startTeamGame} disabled={!canStart}
                    accent={{ rgb: '61,245,166' }} variant="primary"
                    style={{ padding: '14px 44px', fontSize: 15 }}>
                    🚀 ابدأ اللعبة
                  </GlassBtn>
                </motion.div>
                {!canStart && (
                  <div className="text-xs text-center" style={{ color: C.dim }}>
                    {!allAssigned && `⏳ ${unassigned.length} لاعب لسه ما انضمش`}
                    {allAssigned && !infoReady && '✏️ القادة لازم يسمّوا الفريقين ويختاروا ألوان مختلفة'}
                    {allAssigned && infoReady && !bothHaveMembers && '⚠️ لازم كل فريق يكون فيه لاعب على الأقل'}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="text-center mt-6">
                <p className="text-sm animate-pulse" style={{ color: C.dim }}>
                  ⏳ بانتظار الأدمن لبدء اللعبة...
                </p>
              </div>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  if (game.phase === 'solo_slots') {
    const mySlot = game.team1.captainId === myId ? 1 : game.team2.captainId === myId ? 2 : null;
    return (
      <Shell>
        <Header title="XO فردي" accent={accent} onExit={onExit} phaseLabel="الأسماء والألوان" />
        <SetupShell accent={accent} emoji="✍️" title="اكتب اسمك واختار لونك" subtitle="اللي يخلص الأول يبدأ اللعبة أوتوماتيك">
          <div className="grid sm:grid-cols-2 gap-4">
            <SoloSlot slot={1} team={game.team1} otherColor={game.team2.color}
              myId={myId} mySlot={mySlot} draft={soloDraft1} setDraft={setSoloDraft1}
              onClaim={() => claimSlot(1, soloDraft1)} accent={accent} />
            <SoloSlot slot={2} team={game.team2} otherColor={game.team1.color}
              myId={myId} mySlot={mySlot} draft={soloDraft2} setDraft={setSoloDraft2}
              onClaim={() => claimSlot(2, soloDraft2)} accent={accent} />
          </div>
        </SetupShell>
      </Shell>
    );
  }

  /* ============================================================
     PLAYING / ENDED
     ============================================================ */
  const timerColor = isVoting ? teamOf(game.pendingAnswer.team)?.color : active?.color;
  const showChatButton = isTeamMode && myTeam;

  return (
    <Shell>
      <Header
        title={`${CATEGORY_INFO[game.category]?.emoji} ${CATEGORY_INFO[game.category]?.title} — ${isTTT ? 'XO' : 'Connect 4'}`}
        accent={accent}
        onExit={onExit}
        phaseLabel={isTeamMode ? 'فريقي' : 'فردي'}
        extra={
          <>
            {/* ✅ Chat toggle button */}
            {showChatButton && (
              <ChatToggleButton
                onClick={() => setChatOpen(true)}
                unread={unreadCount}
                teamColor={teamOf(myTeam)?.color} />
            )}
            {isAdmin && (
              <>
                <GlassBtn onClick={newRound} accent={accent} style={{ padding: '8px 12px' }}>
                  <FaRedo size={11} />
                  <span className="hidden sm:inline text-xs">مجموعة</span>
                </GlassBtn>
                <GlassBtn onClick={resetAll} variant="ghost" style={{ padding: '8px 12px' }}>
                  <span className="text-xs">↩️</span>
                </GlassBtn>
              </>
            )}
          </>
        } />

      <div className="relative z-10 flex-1 overflow-hidden p-3 sm:p-5 flex flex-col">
        {/* Timer */}
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-2 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 rounded-full font-black text-sm"
              style={{
                background: timerColor ? `linear-gradient(135deg, ${timerColor}, ${timerColor}90)` : `rgba(${accent.rgb},0.3)`,
                color: '#0a0b10',
                boxShadow: `0 4px 16px ${timerColor || `rgba(${accent.rgb},0.4)`}66`,
              }}>
              {isVoting ? `⏳ ${teamOf(game.pendingAnswer.team)?.name} — بانتظار التصويت` : `🎯 دور: ${active?.name}`}
            </span>
            <span className="text-xs font-black tabular-nums" style={{ color: C.muted }}>{timeLeft}s</span>
          </div>
          <div className="w-72 h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(0,0,0,0.5)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }}>
            <motion.div animate={{ width: `${timerPct}%` }} transition={{ duration: 1, ease: 'linear' }}
              className="h-full rounded-full"
              style={{
                background: timerColor ? `linear-gradient(90deg, ${timerColor}, ${timerColor}cc)` : `linear-gradient(90deg, rgb(${accent.rgb}), rgba(${accent.rgb},0.5))`,
                boxShadow: `0 0 12px ${timerColor || `rgba(${accent.rgb},0.6)`}`,
              }} />
          </div>
        </motion.div>

        {/* ✅ Board now takes full width — no chat column */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto min-w-0">
            {isTTT && (
              <div className="flex justify-center">
                <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(72px,auto) repeat(3,1fr)', maxWidth: 560, width: '100%' }}>
                  <div />
                  {game.colItems.map((item, i) => (<ClueHeader key={'c'+i} item={item} accent={accent} />))}
                  {game.rowItems.map((rowItem, r) => (
                    <React.Fragment key={'r'+r}>
                      <ClueHeader item={rowItem} accent={accent} />
                      {[0,1,2].map(c => {
                        const idx = r * 3 + c;
                        const cell = game.cells[idx];
                        return (
                          <TttCell key={idx} cell={cell} cellTeam={cell ? teamOf(cell.team) : null}
                            isSelected={selectedCellIndex === idx}
                            isPending={isVoting && game.pendingAnswer.cellIndex === idx}
                            pendingColor={isVoting && game.pendingAnswer.cellIndex === idx ? teamOf(game.pendingAnswer.team)?.color : null}
                            onClick={() => selectCell(idx)}
                            clickable={!cell && game.phase === 'playing' && !isVoting && canActForMyTeam}
                            accent={accent} />
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {isC4 && (() => {
              const CELL = 92, GAP = 5, ROW_W = 84;
              return (
                <div className="overflow-x-auto overflow-y-hidden pb-2" style={{ WebkitOverflowScrolling: 'touch' }}>
                  <div style={{ minWidth: ROW_W + C4_COLS * (CELL + GAP), width: 'max-content', margin: '0 auto' }}>
                    <div style={{ display: 'flex', paddingBottom: GAP }}>
                      <div style={{
                        width: ROW_W, minWidth: ROW_W, flexShrink: 0, position: 'sticky', left: 0, zIndex: 6,
                        background: `linear-gradient(90deg, ${C.bg1}, ${C.bg0})`,
                        borderRight: '1px solid rgba(255,255,255,0.06)', boxShadow: '6px 0 12px -6px rgba(0,0,0,0.7)',
                      }} />
                      <div style={{ display: 'flex', gap: GAP }}>
                        {game.colItems.map((item, c) => (
                          <button key={'ch'+c}
                            onClick={() => canActForMyTeam && !isVoting && game.phase === 'playing' && selectCol(c)}
                            style={{
                              width: CELL, minWidth: CELL, flexShrink: 0,
                              background: selectedColIndex === c ? `rgba(${accent.rgb},0.14)` : 'transparent',
                              border: `1.5px solid ${selectedColIndex === c ? `rgba(${accent.rgb},0.6)` : 'transparent'}`,
                              borderRadius: 12, padding: 2,
                              cursor: canActForMyTeam && !isVoting && game.phase === 'playing' ? 'pointer' : 'default',
                              transition: 'all 0.2s',
                            }}>
                            <ClueHeader item={item} small accent={accent} />
                          </button>
                        ))}
                      </div>
                    </div>
                    {game.rowItems.map((rowItem, r) => (
                      <div key={'row'+r} style={{ display: 'flex', marginTop: GAP, minHeight: CELL }}>
                        <div style={{
                          width: ROW_W, minWidth: ROW_W, flexShrink: 0, height: CELL,
                          position: 'sticky', left: 0, zIndex: 6,
                          background: `linear-gradient(90deg, ${C.bg1}, ${C.bg0})`,
                          borderRight: '1px solid rgba(255,255,255,0.06)', boxShadow: '6px 0 12px -6px rgba(0,0,0,0.7)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <ClueHeader item={rowItem} small accent={accent} />
                        </div>
                        <div style={{ display: 'flex', gap: GAP }}>
                          {Array.from({ length: C4_COLS }, (_, c) => {
                            const idx = r * C4_COLS + c;
                            const cell = game.cells[idx];
                            const isPending = isVoting && game.pendingAnswer?.cellIndex === idx;
                            const isHighlighted = selectedColIndex === c && !cell && canActForMyTeam && !isVoting && game.phase === 'playing';
                            return (
                              <div key={c} style={{ width: CELL, minWidth: CELL, height: CELL }}>
                                <C4Cell cell={cell} cellTeam={cell ? teamOf(cell.team) : null}
                                  isPending={isPending}
                                  pendingColor={isPending ? teamOf(game.pendingAnswer?.team)?.color : null}
                                  isHighlighted={isHighlighted} activeColor={active?.color} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {/* ✅ Chat Drawer — يفتح بزرار */}
        {chatOpen && showChatButton && (
          <ChatDrawer
            key="chat-drawer-wrap"
            team={teamOf(myTeam)}
            messages={myTeamChat}
            input={chatInput}
            setInput={setChatInput}
            onSend={sendChat}
            onClose={() => setChatOpen(false)} />
        )}

        {/* Answer Modal */}
        {game.phase === 'playing' && !isVoting && selectedCellIndex !== null && canActForMyTeam && !hiddenModal && (
          <motion.div key="answer-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.42), rgba(0,0,0,0.78))',
              backdropFilter: 'blur(8px) saturate(1.2)', WebkitBackdropFilter: 'blur(8px) saturate(1.2)',
            }}>
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 24 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 24 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="relative w-full max-w-xl rounded-3xl p-5 sm:p-6"
              style={{
                background: `linear-gradient(145deg, rgba(${accent.rgb},0.16), rgba(11,20,38,0.82))`,
                backdropFilter: 'blur(28px) saturate(1.7)', WebkitBackdropFilter: 'blur(28px) saturate(1.7)',
                border: `1px solid rgba(${accent.rgb},0.4)`,
                boxShadow: `0 24px 70px rgba(0,0,0,0.65), 0 0 50px rgba(${accent.rgb},0.18), inset 0 1px 1px rgba(255,255,255,0.18)`,
              }}>
              <span className="absolute top-0 left-0 right-0 h-px pointer-events-none"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)' }} />
              <button onClick={() => setHiddenModal(true)} aria-label="إغلاق"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center font-black text-sm transition-all"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  color: C.muted, cursor: 'pointer',
                }}>✕</button>

              <div className="flex justify-center mb-1.5">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full"
                  style={{ background: `rgba(${accent.rgb},0.16)`, color: `rgb(${accent.rgb})`, border: `1px solid rgba(${accent.rgb},0.35)` }}>
                  ✍️ اكتب إجابتك
                </span>
              </div>
              <div className="text-base sm:text-lg font-black mb-4 text-center leading-relaxed pr-7 pl-2" style={{ color: C.text }}>
                <span style={{ color: active?.color }}>{selectedRowItem?.label}</span>
                <span className="mx-2.5" style={{ color: C.dim }}>×</span>
                <span style={{ color: active?.color }}>{selectedColItem?.label}</span>
              </div>
              <div className="flex gap-2">
                <input value={answerInput} onChange={e => setAnswerInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitAnswer()}
                  placeholder={game.category === 'football'
                    ? 'اكتب اسم اللاعب اللي يحقق الشرطين...'
                    : 'اكتب اسم الفنان اللي يحقق الشرطين...'}
                  autoFocus
                  className="flex-1 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: 'rgba(0,0,0,0.4)', border: `1px solid rgba(${accent.rgb},0.35)`, color: C.text }} />
                <GlassBtn onClick={submitAnswer} disabled={!answerInput.trim()}
                  accent={{ rgb: hexToRgb(active?.color) || accent.rgb }} variant="primary"
                  style={{ padding: '10px 20px', fontSize: 13 }}>
                  اعتماد
                </GlassBtn>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Reopen pill */}
        {game.phase === 'playing' && !isVoting && selectedCellIndex !== null && canActForMyTeam && hiddenModal && (
          <motion.button key="answer-reopen" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            onClick={() => setHiddenModal(false)}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] px-5 py-3 rounded-full font-black text-sm flex items-center gap-2 cursor-pointer"
            style={{
              background: `linear-gradient(135deg, rgba(${accent.rgb},0.88), rgba(${accent.rgb},0.58))`,
              border: `1px solid rgba(${accent.rgb},0.8)`, color: '#fff',
              boxShadow: `0 12px 34px rgba(${accent.rgb},0.45), inset 0 1px 1px rgba(255,255,255,0.3)`,
              backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            }}>
            ✍️ اكتب إجابتك
            <span className="text-[11px] opacity-80">({selectedRowItem?.label} × {selectedColItem?.label})</span>
          </motion.button>
        )}

        {/* Wait toast */}
        {game.phase === 'playing' && !isVoting && selectedCellIndex !== null && !canActForMyTeam && (
          <motion.div key="wait-toast" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[110] w-[92vw] max-w-lg px-3" style={{ pointerEvents: 'none' }}>
            <div className="rounded-2xl px-4 py-3 text-center"
              style={{
                background: 'linear-gradient(145deg, rgba(16,28,51,0.86), rgba(11,20,38,0.74))',
                backdropFilter: 'blur(24px) saturate(1.5)', WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
                border: `1px solid rgba(${accent.rgb},0.28)`,
                boxShadow: '0 16px 40px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.1)',
              }}>
              <div className="text-[11px] mb-1" style={{ color: C.muted }}>{active?.name} اختار:</div>
              <div className="text-sm sm:text-base font-black" style={{ color: active?.color }}>
                <span>{selectedRowItem?.label}</span><span className="mx-2" style={{ color: C.dim }}>×</span><span>{selectedColItem?.label}</span>
              </div>
              <div className="text-[11px] mt-1.5 animate-pulse" style={{ color: C.dim }}>⏳ في انتظار إجابتهم...</div>
            </div>
          </motion.div>
        )}

        {/* Vote dock */}
        {isVoting && canVote && !(game.votes && game.votes[myId] !== undefined) && !voteHidden && (
          <motion.div key="vote-dock" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] w-[94vw] max-w-xl px-2">
            <div className="relative rounded-3xl p-4 sm:p-5"
              style={{
                background: `linear-gradient(145deg, rgba(${accent.rgb},0.16), rgba(11,20,38,0.86))`,
                backdropFilter: 'blur(28px) saturate(1.7)', WebkitBackdropFilter: 'blur(28px) saturate(1.7)',
                border: `1px solid rgba(${accent.rgb},0.4)`,
                boxShadow: `0 20px 60px rgba(0,0,0,0.65), 0 0 40px rgba(${accent.rgb},0.18), inset 0 1px 1px rgba(255,255,255,0.16)`,
              }}>
              <span className="absolute top-0 left-0 right-0 h-px pointer-events-none"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)' }} />
              <button onClick={() => setVoteHidden(true)} aria-label="تصغير"
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm transition-all"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', color: C.muted, cursor: 'pointer' }}>—</button>
              <div className="flex justify-center mb-1.5">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full"
                  style={{ background: `rgba(${C.cinema.rgb},0.16)`, color: C.cinema.light, border: `1px solid rgba(${C.cinema.rgb},0.35)` }}>
                  🗳️ تصويت على إجابة {teamOf(game.pendingAnswer.team)?.name}
                </span>
              </div>
              <div className="text-[11px] mb-1 text-center pr-6" style={{ color: C.muted }}>
                <span style={{ color: C.text }}>{pendingRowItem?.label}</span>
                <span className="mx-1.5" style={{ color: C.dim }}>×</span>
                <span style={{ color: C.text }}>{pendingColItem?.label}</span>
              </div>
              <div className="text-xl sm:text-2xl font-black mb-3.5 text-center px-4"
                style={{ color: teamOf(game.pendingAnswer.team)?.color }}>
                {game.pendingAnswer.text}
              </div>
              <div className="flex justify-center gap-3">
                <GlassBtn onClick={() => vote(true)} accent={{ rgb: C.success.rgb }} variant="primary"
                  style={{ padding: '11px 32px', fontSize: 14 }}>✅ صحيح</GlassBtn>
                <GlassBtn onClick={() => vote(false)} variant="danger"
                  style={{ padding: '11px 32px', fontSize: 14 }}>❌ غلط</GlassBtn>
              </div>
            </div>
          </motion.div>
        )}

        {/* Vote reopen */}
        {isVoting && canVote && !(game.votes && game.votes[myId] !== undefined) && voteHidden && (
          <motion.button key="vote-reopen" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            onClick={() => setVoteHidden(false)}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] px-5 py-3 rounded-full font-black text-sm flex items-center gap-2.5 cursor-pointer"
            style={{
              background: `linear-gradient(135deg, rgba(${C.success.rgb},0.88), rgba(${C.success.rgb},0.78))`,
              border: `1px solid rgba(${C.success.rgb},0.8)`, color: '#fff',
              boxShadow: `0 12px 34px rgba(${C.success.rgb},0.45), inset 0 1px 1px rgba(255,255,255,0.3)`,
              backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            }}>
            🗳️ صوّت على الإجابة
            <span className="text-[11px] opacity-85">({game.voteCount}/{game.voteNeeded})</span>
          </motion.button>
        )}

        {/* Vote status */}
        {isVoting && (!canVote || (game.votes && game.votes[myId] !== undefined)) && (
          <motion.div key="vote-status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[110] w-[92vw] max-w-lg px-3" style={{ pointerEvents: 'none' }}>
            <div className="rounded-2xl px-4 py-2.5 text-center"
              style={{
                background: 'linear-gradient(145deg, rgba(16,28,51,0.86), rgba(11,20,38,0.74))',
                backdropFilter: 'blur(24px) saturate(1.5)', WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
                border: `1px solid rgba(${accent.rgb},0.28)`,
                boxShadow: '0 14px 36px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.1)',
              }}>
              {canVote ? (
                <div className="text-xs sm:text-sm font-black" style={{ color: C.success.primary }}>
                  ✅ تم التصويت — بانتظار باقي أعضاء فريقك
                  <span className="mx-2 text-[11px] font-bold" style={{ color: C.muted }}>({game.voteCount} من {game.voteNeeded})</span>
                </div>
              ) : (
                <div className="text-xs sm:text-sm font-black" style={{ color: C.muted }}>
                  ⏳ في انتظار تصويت {teamOf(otherTeam(game.pendingAnswer.team))?.name}...
                  {game.voteNeeded > 0 && (
                    <span className="mx-2 text-[11px]" style={{ color: C.dim }}>({game.voteCount} من {game.voteNeeded})</span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {game.phase === 'ended' && game.winner && (
          <WinnerModal winner={game.winner} game={game} teamOf={teamOf} isAdmin={isAdmin}
            onNewRound={newRound} onReset={resetAll} onExit={onExit} />
        )}
      </AnimatePresence>
    </Shell>
  );
}

/* ============================================================
   Sub Components
   ============================================================ */
function Shell({ children }) {
  return (
    <div className="fixed inset-0 z-[900] flex flex-col overflow-hidden"
      style={{ background: `radial-gradient(ellipse at 50% -10%, ${C.bg1} 0%, ${C.bg0} 60%, #02050A 100%)` }}>
      <div className="absolute inset-0 pointer-events-none opacity-[0.08]"
        style={{ backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)`, backgroundSize: '44px 44px' }} />
      {children}
    </div>
  );
}