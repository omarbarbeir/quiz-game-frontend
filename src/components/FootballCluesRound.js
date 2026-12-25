// src/components/FootballCluesRound.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaArrowLeft, FaCheck, FaEye, FaLightbulb, FaArrowRight,
  FaTimes, FaPaperPlane, FaTrophy, FaRedo, FaLock, FaPlay, FaClock
} from 'react-icons/fa';

const PUBLIC_URL = process.env.PUBLIC_URL || '';
const MYSTERY_IMAGE = `${PUBLIC_URL}/images/players/mystery.png`;
const RETIRED_IMAGE = `${PUBLIC_URL}/images/players/retired.png`;

function normalizeAr(str) {
  if (!str) return '';
  let s = str.toString().replace(/[\u064B-\u065F\u0670\u0640]/g, '');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code === 0x0622 || code === 0x0623 || code === 0x0625 ||
        code === 0x0671 || code === 0x0672 || code === 0x0673) out += '\u0627';
    else if (code === 0x0649) out += '\u064A';
    else if (code === 0x0629) out += '\u0647';
    else if (code === 0x0624) out += '\u0648';
    else if (code === 0x0626 || code === 0x0621) {}
    else if (code >= 0x0600 && code <= 0x06FF) out += s[i];
    else if ((code >= 0x0041 && code <= 0x005A) ||
             (code >= 0x0061 && code <= 0x007A) ||
             (code >= 0x0030 && code <= 0x0039)) out += s[i].toLowerCase();
  }
  return out;
}
const compact = (s) => normalizeAr(s).replace(/\s+/g, '');

const C = {
  bgGrad: 'linear-gradient(180deg, #0a0f0d 0%, #101815 55%, #090d0b 100%)',
  card: '#151c18',
  cardHi: '#1b2420',
  border: 'rgba(255,255,255,0.08)',
  green: '#10b981',
  greenBright: '#34d399',
  greenDeep: '#047857',
  amber: '#f59e0b',
  amberBright: '#fbbf24',
  red: '#ef4444',
  redBright: '#f87171',
  text: '#f1f5f9',
  textDim: '#94a3b8',
  textMuted: '#64748b',
  ink: '#04150c',
};

/* ══════════════════════════════════════════════════════════════════
   1) خلفية السبورة التكتيكية (SVG + CSS خفيفة)
══════════════════════════════════════════════════════════════════ */
function TacticalBoardBackground() {
  return (
    <>
      <style>{`
        @keyframes tacDash {
          from { stroke-dashoffset: 60; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes tacGlow {
          0%, 100% { opacity: 0.20; }
          50% { opacity: 0.62; }
        }
        @keyframes tacPulse {
          0%, 100% { opacity: 0.32; transform: scale(1); }
          50% { opacity: 0.72; transform: scale(1.03); }
        }
        .tac-line {
          stroke-dasharray: 8 7;
          animation: tacDash 4.8s linear infinite, tacGlow 4.2s ease-in-out infinite;
        }
        .tac-line-2 {
          stroke-dasharray: 6 8;
          animation: tacDash 6.2s linear infinite reverse, tacGlow 5.2s ease-in-out infinite;
        }
        .tac-mark {
          animation: tacPulse 4.8s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
      `}</style>

      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          zIndex: 0,
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(16,185,129,0.10) 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 80% 100%, rgba(245,158,11,0.06) 0%, transparent 60%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        <svg viewBox="0 0 1000 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <marker id="arrowGreen" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(52,211,153,0.5)" />
            </marker>
            <marker id="arrowAmber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(251,191,36,0.45)" />
            </marker>
          </defs>

          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" fill="none">
            <rect x="90" y="60" width="820" height="600" rx="14" />
            <line x1="500" y1="60" x2="500" y2="660" />
            <circle cx="500" cy="360" r="85" />
            <rect x="330" y="60" width="340" height="120" />
            <rect x="330" y="540" width="340" height="120" />
          </g>

          <g className="tac-mark" style={{ animationDelay: '0s' }}>
            <circle cx="210" cy="220" r="13" fill="none" stroke="rgba(52,211,153,0.55)" strokeWidth="2.5" />
            <circle cx="330" cy="280" r="13" fill="none" stroke="rgba(52,211,153,0.55)" strokeWidth="2.5" />
            <circle cx="240" cy="360" r="13" fill="none" stroke="rgba(52,211,153,0.45)" strokeWidth="2.5" />
            <g stroke="rgba(251,191,36,0.55)" strokeWidth="2.5" strokeLinecap="round">
              <line x1="430" y1="230" x2="452" y2="252" />
              <line x1="452" y1="230" x2="430" y2="252" />
              <line x1="480" y1="330" x2="502" y2="352" />
              <line x1="502" y1="330" x2="480" y2="352" />
            </g>
            <path d="M 223 220 Q 310 180 420 240" fill="none" stroke="rgba(52,211,153,0.45)" strokeWidth="2.2" markerEnd="url(#arrowGreen)" className="tac-line" />
            <path d="M 343 280 Q 410 250 470 330" fill="none" stroke="rgba(251,191,36,0.38)" strokeWidth="2" markerEnd="url(#arrowAmber)" className="tac-line-2" />
            <path d="M 253 350 Q 320 390 420 360" fill="none" stroke="rgba(52,211,153,0.35)" strokeWidth="2" markerEnd="url(#arrowGreen)" className="tac-line-2" />
          </g>

          <g className="tac-mark" style={{ animationDelay: '1.4s' }}>
            <circle cx="690" cy="440" r="13" fill="none" stroke="rgba(52,211,153,0.55)" strokeWidth="2.5" />
            <circle cx="790" cy="370" r="13" fill="none" stroke="rgba(52,211,153,0.5)" strokeWidth="2.5" />
            <circle cx="620" cy="520" r="13" fill="none" stroke="rgba(52,211,153,0.45)" strokeWidth="2.5" />
            <g stroke="rgba(251,191,36,0.5)" strokeWidth="2.5" strokeLinecap="round">
              <line x1="740" y1="490" x2="762" y2="512" />
              <line x1="762" y1="490" x2="740" y2="512" />
              <line x1="640" y1="400" x2="662" y2="422" />
              <line x1="662" y1="400" x2="640" y2="422" />
            </g>
            <path d="M 703 440 Q 760 380 778 385" fill="none" stroke="rgba(52,211,153,0.42)" strokeWidth="2.2" markerEnd="url(#arrowGreen)" className="tac-line" />
            <path d="M 678 450 Q 680 510 632 515" fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="2" markerEnd="url(#arrowAmber)" className="tac-line-2" />
          </g>

          <g className="tac-mark" style={{ animationDelay: '2.6s' }}>
            <circle cx="430" cy="150" r="11" fill="none" stroke="rgba(52,211,153,0.4)" strokeWidth="2.2" />
            <circle cx="560" cy="145" r="11" fill="none" stroke="rgba(52,211,153,0.4)" strokeWidth="2.2" />
            <path d="M 440 150 Q 495 115 550 145" fill="none" stroke="rgba(52,211,153,0.32)" strokeWidth="1.8" markerEnd="url(#arrowGreen)" className="tac-line-2" />
          </g>

          <g className="tac-mark" style={{ animationDelay: '0.9s' }}>
            <circle cx="170" cy="540" r="12" fill="none" stroke="rgba(52,211,153,0.42)" strokeWidth="2.2" />
            <circle cx="290" cy="580" r="12" fill="none" stroke="rgba(52,211,153,0.42)" strokeWidth="2.2" />
            <g stroke="rgba(251,191,36,0.42)" strokeWidth="2.2" strokeLinecap="round">
              <line x1="350" y1="530" x2="370" y2="550" />
              <line x1="370" y1="530" x2="350" y2="550" />
            </g>
            <path d="M 183 540 Q 245 505 340 535" fill="none" stroke="rgba(251,191,36,0.32)" strokeWidth="1.8" markerEnd="url(#arrowAmber)" className="tac-line" />
          </g>
        </svg>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════════
   2) كارت FUT
   - المركز في مستطيل فوق الكارت
   - صورة اللاعب تاخد المساحة العلوية
   - اسم النادي + اللوجو/المعتزل مخفيين لحد الكشف (isRevealed)
══════════════════════════════════════════════════════════════════ */
function FUTCard({ card, isRevealed, compactMode = false }) {
  const [mysteryErr, setMysteryErr] = useState(false);
  const [logoErr, setLogoErr] = useState(false);
  const [retiredErr, setRetiredErr] = useState(false);

  useEffect(() => {
    setLogoErr(false);
    setRetiredErr(false);
  }, [card?.clubLogo, card?.isRetired, card?.id, isRevealed]);

  const showRealImage = isRevealed && !!card?.image;
  const displayName = isRevealed ? (card?.name || '---') : '؟؟؟';
  const displayClub = isRevealed ? (card?.club || '---') : '؟؟؟';

  const cardWidth = compactMode
    ? 'clamp(98px, min(19vw, 18vh), 144px)'
    : 'clamp(120px, min(22vw, 21vh), 160px)';

  return (
    <div
      className="relative select-none shrink-0 pt-4"
      style={{ width: cardWidth }}
    >
      {/* مستطيل المركز فوق الكارت */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg whitespace-nowrap"
        style={{
          background: 'linear-gradient(135deg, #1c1917, #0c0a09)',
          border: '1.5px solid #fbbf24',
          boxShadow: '0 4px 14px rgba(0,0,0,0.65), 0 0 14px rgba(251,191,36,0.25)',
        }}
      >
        <span
          className="font-black tracking-[0.14em] uppercase"
          style={{ color: 'rgba(253,230,138,0.75)', fontSize: 'clamp(7px, 1vh, 8.5px)' }}
        >
          POS
        </span>
        <span
          className="font-black leading-none"
          style={{ color: '#fde047', fontSize: 'clamp(11px, 1.7vh, 13px)' }}
        >
          {card?.position || '---'}
        </span>
      </div>

      {/* جسم الكارت + المحتوى */}
      <div
        className="relative w-full"
        style={{
          aspectRatio: '240 / 326',
          filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.78))',
        }}
      >
        <svg viewBox="0 0 240 326" className="w-full h-full absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id="futGold3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="22%" stopColor="#facc15" />
              <stop offset="50%" stopColor="#ca8a04" />
              <stop offset="76%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#713f12" />
            </linearGradient>
            <linearGradient id="futEdge3" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffde7" />
              <stop offset="45%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>
            <linearGradient id="futSheen3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.40" />
              <stop offset="40%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
            </linearGradient>

            <clipPath id="futShield3">
              <path d="M 120 8
                       C 154 11, 188 18, 210 26
                       C 218 29, 224 38, 225 56
                       L 229 194
                       C 230 242, 202 282, 154 303
                       C 142 309, 131 313, 120 315
                       C 109 313, 98 309, 86 303
                       C 38 282, 10 242, 11 194
                       L 15 56
                       C 16 38, 22 29, 30 26
                       C 52 18, 86 11, 120 8 Z" />
            </clipPath>
          </defs>

          <path
            d="M 120 8
               C 154 11, 188 18, 210 26
               C 218 29, 224 38, 225 56
               L 229 194
               C 230 242, 202 282, 154 303
               C 142 309, 131 313, 120 315
               C 109 313, 98 309, 86 303
               C 38 282, 10 242, 11 194
               L 15 56
               C 16 38, 22 29, 30 26
               C 52 18, 86 11, 120 8 Z"
            fill="url(#futGold3)"
            stroke="url(#futEdge3)"
            strokeWidth="3"
          />

          <g clipPath="url(#futShield3)">
            <polygon points="120,8 226,84 144,106" fill="#fffbeb" opacity="0.32" />
            <polygon points="120,8 14,84 96,106" fill="#713f12" opacity="0.28" />
            <polygon points="10,195 120,150 230,198 120,315" fill="#fef08a" opacity="0.26" />
            <polygon points="120,106 230,84 230,195 120,150" fill="#854d0e" opacity="0.20" />
            <polygon points="120,106 10,84 10,195 120,150" fill="#ffffff" opacity="0.18" />
            <line x1="16" y1="28" x2="229" y2="194" stroke="#fffbeb" strokeWidth="1.5" opacity="0.42" />
            <line x1="224" y1="28" x2="11" y2="194" stroke="#713f12" strokeWidth="1.5" opacity="0.36" />
            <line x1="120" y1="8" x2="120" y2="315" stroke="#fffbeb" strokeWidth="1.2" opacity="0.22" />
          </g>

          <path
            d="M 120 8
               C 154 11, 188 18, 210 26
               C 218 29, 224 38, 225 56
               L 229 194
               C 230 242, 202 282, 154 303
               C 142 309, 131 313, 120 315
               C 109 313, 98 309, 86 303
               C 38 282, 10 242, 11 194
               L 15 56
               C 16 38, 22 29, 30 26
               C 52 18, 86 11, 120 8 Z"
            fill="url(#futSheen3)"
          />

          <path
            d="M 120 15
               C 152 18, 183 24, 204 31
               C 211 34, 216 42, 217 58
               L 221 193
               C 222 236, 196 274, 150 294
               C 139 299, 129 303, 120 305
               C 111 303, 101 299, 90 294
               C 44 274, 18 236, 19 193
               L 23 58
               C 24 42, 29 34, 36 31
               C 57 24, 88 18, 120 15 Z"
            fill="none"
            stroke="#78350f"
            strokeWidth="1"
            opacity="0.45"
          />
        </svg>

        {/* المحتوى */}
        <div className="absolute inset-0 flex flex-col">
          {/* منطقة صورة اللاعب */}
          <div
            className="relative flex-1 w-full flex items-end justify-center overflow-hidden"
            style={{ paddingTop: '4%' }}
          >
            {showRealImage ? (
              <motion.img
                key="real-img"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1.03 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                src={`${PUBLIC_URL}${card.image}`}
                alt={card.name}
                className="w-full h-full object-contain object-bottom origin-bottom"
                style={{
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))',
                }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : !mysteryErr ? (
              <img
                key="mystery-img"
                src={MYSTERY_IMAGE}
                alt="Mystery"
                className="w-[94%] h-[94%] object-contain object-bottom"
                onError={() => setMysteryErr(true)}
              />
            ) : (
              <div
                className="rounded-full flex items-center justify-center font-black bg-amber-950/25 text-amber-900/70 border-2 border-amber-900/35"
                style={{ width: '50%', aspectRatio: '1', fontSize: 'clamp(20px, 4.6vh, 32px)' }}
              >
                ?
              </div>
            )}
          </div>

          {/* الفوتر: الاسم + النادي + اللوجو/المعتزل */}
          <div
            className="flex-shrink-0 w-full text-center z-10 px-[9%] pt-1.5 pb-[7%]"
            style={{
              borderTop: '1.5px solid rgba(120,53,15,0.5)',
              background: 'linear-gradient(to top, rgba(120,53,15,0.26), rgba(120,53,15,0.06) 70%, transparent)',
            }}
          >
            <p
              className="font-black leading-tight truncate mx-auto"
              style={{
                color: '#1c0f04',
                fontSize: 'clamp(10.5px, 1.85vh, 13.5px)',
                textShadow: '0 1px 0 rgba(255,255,255,0.42)',
              }}
            >
              {displayName}
            </p>

            <p
              className="font-black uppercase tracking-wider truncate mt-0.5"
              style={{
                color: '#451a03',
                fontSize: 'clamp(8px, 1.35vh, 10px)',
              }}
            >
              {displayClub}
            </p>

            {/* تحت اسم النادي: لوجو النادي أو صورة المعتزل — مخفيين لحد الكشف */}
            <div
              className="mt-1 flex items-center justify-center"
              style={{ minHeight: 'clamp(15px, 2.4vh, 20px)' }}
            >
              {isRevealed && (
                card?.isRetired ? (
                  !retiredErr ? (
                    <img
                      src={RETIRED_IMAGE}
                      alt="معتزل"
                      className="object-contain"
                      style={{ height: 'clamp(16px, 2.6vh, 22px)', width: 'auto' }}
                      onError={() => setRetiredErr(true)}
                    />
                  ) : (
                    <span
                      className="px-1.5 py-0.5 rounded font-black tracking-wider"
                      style={{
                        fontSize: 'clamp(7px, 1.05vh, 8.5px)',
                        background: 'linear-gradient(135deg, #1e293b, #0f172a)',
                        border: '1px solid #fbbf24',
                        color: '#fde68a',
                      }}
                    >
                      معتزل
                    </span>
                  )
                ) : card?.clubLogo && !logoErr ? (
                  <img
                    src={`${PUBLIC_URL}${card.clubLogo}`}
                    alt={card.club}
                    className="object-contain"
                    style={{ height: 'clamp(14px, 2.2vh, 18px)', width: 'auto' }}
                    onError={() => setLogoErr(true)}
                  />
                ) : null
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   3) مشهد الملعب 3D
══════════════════════════════════════════════════════════════════ */
function HintPitchScene({
  card,
  showPlayerRevealed,
  onClose,
  onOpenAnswer,
  onShowPlayer,
  canAnswer,
  answerLabel,
}) {
  const [landed, setLanded] = useState(false);

  const rawY = card.zone?.y ?? 50;
  const x = card.zone?.x ?? 50;

  // ✅ عكس Y: البيانات بتعتبر الهجوم y كبير، لكن على الشاشة الهجوم فوق (top صغير)
  const y = 100 - rawY;

  // لو اللاعب في النص العلوي (هجوم/وسط هجومي) نحرك الملعب لتحت عشان يظهر قدام الكاميرا
  const isTopHalf = y < 50;
  const pitchShiftY = isTopHalf ? 48 : -48;
  const pitchShiftX = x < 35 ? 32 : x > 65 ? -32 : 0;
  const PITCH_TILT = 55;

  useEffect(() => {
    const t = setTimeout(() => setLanded(true), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 25%, #0e2919 0%, #050a07 68%, #020403 100%)',
      }}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2"
        style={{
          width: '90vw',
          height: '65vh',
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(251,191,36,0.18), rgba(16,185,129,0.06) 50%, transparent 75%)',
          filter: 'blur(25px)',
        }}
      />

      {/* الهيدر */}
      <div className="relative z-30 flex items-center justify-between px-3 sm:px-5 pt-3 sm:pt-4 gap-2">
        <button
          onClick={onClose}
          className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center gap-1.5 shrink-0"
          style={{
            background: 'rgba(15,23,18,0.88)',
            border: '1px solid rgba(251,191,36,0.35)',
            color: '#fde68a',
          }}
        >
          <FaArrowLeft /> رجوع للـ Clues
        </button>

        <span
          className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-black truncate"
          style={{
            background: 'rgba(16,185,129,0.18)',
            border: '1px solid rgba(16,185,129,0.5)',
            color: '#6ee7b7',
          }}
        >
          💡 المركز: {card.position}
        </span>
      </div>

      {/* الملعب 3D */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-2 py-1"
        style={{ perspective: '1050px' }}
      >
        <motion.div
          initial={{ scale: 1.1, rotateX: PITCH_TILT, y: 24 }}
          animate={{
            scale: 1,
            rotateX: PITCH_TILT,
            y: pitchShiftY * 0.42,
            x: pitchShiftX * 0.42,
          }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: 'min(93vw, 50vh, 480px)',
            aspectRatio: '500 / 700',
            transformStyle: 'preserve-3d',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {/* العشب */}
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{
              background:
                'repeating-linear-gradient(0deg, #15803d 0px, #15803d 40px, #166534 40px, #166534 80px)',
              boxShadow: 'inset 0 0 65px rgba(0,0,0,0.65), 0 0 46px rgba(16,185,129,0.18)',
              border: '2px solid rgba(255,255,255,0.22)',
            }}
          >
            <svg viewBox="0 0 500 700" className="w-full h-full absolute inset-0">
              <line x1="0" y1="350" x2="500" y2="350" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" />
              <circle cx="250" cy="350" r="70" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" />
              <circle cx="250" cy="350" r="4" fill="rgba(255,255,255,0.5)" />

              <rect x="115" y="0" width="270" height="140" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" />
              <rect x="185" y="0" width="130" height="55" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
              <circle cx="250" cy="95" r="4" fill="rgba(255,255,255,0.7)" />
              <path d="M 195 140 A 62 62 0 0 0 305 140" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />

              <rect x="115" y="560" width="270" height="140" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
              <rect x="185" y="645" width="130" height="55" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
              <circle cx="250" cy="605" r="4" fill="rgba(255,255,255,0.6)" />
              <path d="M 195 560 A 62 62 0 0 1 305 560" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
            </svg>
          </div>

          {/* توهج على العشب */}
          <div
            className="absolute pointer-events-none"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={landed ? { scale: [0.6, 1.35, 1], opacity: [0, 0.9, 0.65] } : {}}
              transition={{ duration: 0.6 }}
              className="rounded-full"
              style={{
                width: 95,
                height: 95,
                background:
                  'radial-gradient(circle, rgba(251,191,36,0.65) 0%, rgba(16,185,129,0.28) 48%, transparent 72%)',
              }}
            />
          </div>

          {/* الكارت واقف عمودي */}
          <div
            className="absolute"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transformStyle: 'preserve-3d',
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div
              style={{
                transform: `rotateX(-${PITCH_TILT}deg)`,
                transformOrigin: 'bottom center',
                transformStyle: 'preserve-3d',
              }}
            >
              <motion.div
                initial={{ y: -260, scale: 0.35, rotateY: 180, opacity: 0 }}
                animate={{ y: 0, scale: 1, rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.85, type: 'spring', damping: 15, stiffness: 120 }}
                style={{ transformOrigin: 'bottom center' }}
              >
                <motion.div
                  key={showPlayerRevealed ? 'rev' : 'hid'}
                  initial={{
                    rotateY: showPlayerRevealed ? 88 : 0,
                    scale: showPlayerRevealed ? 0.95 : 1,
                  }}
                  animate={{ rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <FUTCard card={card} isRevealed={showPlayerRevealed} compactMode />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* الأزرار أسفل الملعب */}
      <div className="relative z-30 px-3 sm:px-4 pb-4 sm:pb-5 pt-1">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-2.5">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onOpenAnswer}
            disabled={!canAnswer}
            className="py-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 px-2"
            style={
              canAnswer
                ? {
                    background: 'linear-gradient(135deg, #10b981, #34d399)',
                    color: '#04150c',
                    boxShadow: '0 6px 20px rgba(16,185,129,0.4)',
                  }
                : {
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#64748b',
                    cursor: 'not-allowed',
                  }
            }
          >
            <FaPaperPlane /> {answerLabel || 'إجابة'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onShowPlayer}
            disabled={showPlayerRevealed}
            className="py-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 px-2"
            style={
              showPlayerRevealed
                ? {
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#94a3b8',
                    cursor: 'default',
                  }
                : {
                    background: 'linear-gradient(135deg, #fbbf24, #d97706)',
                    color: '#1a0f00',
                    boxShadow: '0 6px 20px rgba(251,191,36,0.38)',
                  }
            }
          >
            {showPlayerRevealed ? <><FaCheck /> تم الكشف</> : <><FaEye /> عرض اللاعب</>}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   4) Timer Badge
══════════════════════════════════════════════════════════════════ */
function ClueTimerBadge({ deadline, duration = 60000 }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  if (!deadline) return null;

  const remaining = Math.max(0, deadline - now);
  const pct = Math.min(1, remaining / duration);
  const sec = Math.ceil(remaining / 1000);
  const expired = remaining <= 0;
  const low = remaining <= 10000 && !expired;
  const critical = remaining <= 5000 && !expired;

  const size = 52;
  const stroke = 4.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  const color = expired ? '#ef4444' : critical ? '#ef4444' : low ? '#f59e0b' : '#10b981';

  return (
    <motion.div
      className="absolute -bottom-1 -right-1 z-20 rounded-full"
      style={{
        width: size + 10,
        height: size + 10,
        background: 'rgba(8,15,12,0.9)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: `0 0 14px ${color}33`,
      }}
      animate={critical ? { scale: [1, 1.07, 1] } : { scale: 1 }}
      transition={critical ? { duration: 0.5, repeat: Infinity } : {}}
    >
      <div className="w-full h-full flex items-center justify-center relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.2s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-black tabular-nums leading-none" style={{ color }}>
            {expired ? '0' : sec}
          </span>
          <span className="text-[6px] font-bold uppercase tracking-wider" style={{ color: `${color}aa` }}>
            {expired ? 'انتهى' : 'ث'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   5) MAIN COMPONENT
══════════════════════════════════════════════════════════════════ */
const FootballCluesRound = ({
  socket, roomCode, players, playerId, playerName, isAdmin,
}) => {
  const [gameState, setGameState] = useState(null);
  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [answer, setAnswer] = useState('');
  const [prevRoundId, setPrevRoundId] = useState(null);
  const [mysteryErr, setMysteryErr] = useState(false);
  const [toast, setToast] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showPitchScene, setShowPitchScene] = useState(false);
  const cluesRef = useRef(null);

  useEffect(() => {
    socket.emit('football_clues_get_state', { roomCode });

    const push = (t, ms = 2500) => {
      const item = { ...t, key: Date.now() + Math.random() };
      setToast(item);
      setTimeout(() => {
        setToast((cur) => (cur && cur.key === item.key ? null : cur));
      }, ms);
    };

    const onState = (s) => { if (s) setGameState(s); };
    const onErr = (d) => push({ type: 'info', text: d?.message || 'خطأ' }, 2200);
    const onToast = (t) => push(t, 2600);
    const onTimeUp = () => push({ type: 'timeup' }, 2600);

    socket.on('football_clues_state', onState);
    socket.on('football_clues_error', onErr);
    socket.on('football_clues_toast', onToast);
    socket.on('football_clues_time_up', onTimeUp);

    return () => {
      socket.off('football_clues_state', onState);
      socket.off('football_clues_error', onErr);
      socket.off('football_clues_toast', onToast);
      socket.off('football_clues_time_up', onTimeUp);
    };
  }, [socket, roomCode]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (gameState && gameState.roundId !== prevRoundId) {
      setPrevRoundId(gameState.roundId);
      setAnswer('');
      setShowAnswerModal(false);
      setSuggestions([]);
      setShowSuggestions(false);
      setShowPitchScene(false);
    }
  }, [gameState, prevRoundId]);

  useEffect(() => {
    if (gameState?.phase === 'clues' && cluesRef.current) {
      const t = setTimeout(() => {
        cluesRef.current?.scrollTo({ top: cluesRef.current.scrollHeight, behavior: 'smooth' });
      }, 400);
      return () => clearTimeout(t);
    }
  }, [gameState?.revealedClueCount, gameState?.phase]);

  useEffect(() => {
    if (gameState?.hintRevealed && !gameState?.showPlayerRevealed) {
      setShowPitchScene(true);
    }
  }, [gameState?.hintRevealed]);

  const clueDeadline = gameState?.clueDeadline || null;
  const remainingMs = clueDeadline ? Math.max(0, clueDeadline - now) : 0;
  const timeExpired = clueDeadline ? now >= clueDeadline : false;

  useEffect(() => {
    if ((timeExpired || gameState?.showPlayerRevealed) && showAnswerModal) {
      setShowAnswerModal(false);
      setShowSuggestions(false);
    }
  }, [timeExpired, gameState?.showPlayerRevealed, showAnswerModal]);

  const allNames = gameState?.allPlayerNames || [];
  useEffect(() => {
    const q = compact(answer);
    if (!q || q.length < 2) {
      setSuggestions([]);
      return;
    }
    const res = [];
    for (const p of allNames) {
      const names = [p.name, ...(p.aliases || [])];
      if (names.some((n) => compact(n).includes(q) || q.includes(compact(n)))) {
        res.push(p);
        if (res.length >= 6) break;
      }
    }
    setSuggestions(res);
  }, [answer, allNames]);

  if (!gameState) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center" style={{ background: C.bgGrad }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 rounded-full border-4"
          style={{ borderColor: C.green, borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const {
    phase, clues, revealedClueCount, totalClues,
    nextVotes = [], showVotes = [], totalPlayers,
    showPlayerRevealed, winnerPlayerId,
    currentPlayerName, currentPlayerImage,
    blockedUntil = {}, blockedTimers = {},
    hintRevealed, hintCard,
  } = gameState;

  const allCluesShown = revealedClueCount >= totalClues;
  const hasVotedNext = nextVotes.includes(playerId);
  const hasVotedShow = showVotes.includes(playerId);

  const clueBlockUntil = blockedUntil[playerId];
  const isClueBlocked = clueBlockUntil !== undefined && revealedClueCount <= clueBlockUntil;
  const timedBlockUntil = blockedTimers[playerId] || 0;
  const timedBlockRemaining = Math.max(0, timedBlockUntil - now);
  const isTimedBlocked = timedBlockRemaining > 0;
  const isBlocked = isClueBlocked || isTimedBlocked;

  const iWon = winnerPlayerId === playerId;
  const winnerPlayer = winnerPlayerId ? players.find((p) => p.id === winnerPlayerId) : null;
  const revealedClues = clues.slice(0, revealedClueCount);

  const activeCardData = hintCard || {
    id: 'reveal',
    name: showPlayerRevealed ? currentPlayerName : '؟؟؟',
    image: showPlayerRevealed ? currentPlayerImage : null,
    position: '',
    zone: { x: 50, y: 50 },
    club: showPlayerRevealed ? '' : '؟؟؟',
    clubLogo: '',
    isRetired: false,
  };

  const handleBegin = () => socket.emit('football_clues_begin', { roomCode });
  const handleNext = () => socket.emit('football_clues_next_vote', { roomCode, playerId });
  const handleShow = () => socket.emit('football_clues_show_vote', { roomCode, playerId });
  const handleHint = () => socket.emit('football_clues_reveal_hint', { roomCode });
  const handleBackToLobby = () => socket.emit('football_clues_back_to_lobby', { roomCode });
  const handleNewRound = () => socket.emit('football_clues_start', { roomCode });

  const handleSubmitAnswer = () => {
    if (!answer.trim() || timeExpired || isBlocked) return;
    socket.emit('football_clues_submit_answer', { roomCode, playerId, answer: answer.trim() });
    setShowAnswerModal(false);
    setShowSuggestions(false);
    setAnswer('');
  };

  const pickSuggestion = (p) => {
    setAnswer(p.name);
    setShowSuggestions(false);
  };

  const canAnswerNow = !timeExpired && !isBlocked;
  const answerBtnLabel = timeExpired
    ? 'انتهى الوقت'
    : isTimedBlocked
      ? `محظور (${Math.ceil(timedBlockRemaining / 1000)} ث)`
      : isClueBlocked
        ? 'محظور'
        : 'إجابة';

  const renderToast = () => {
    if (!toast) return null;
    let text = '';
    let bg = 'rgba(255,255,255,0.1)';
    let border = 'rgba(255,255,255,0.2)';
    let color = '#fff';

    if (toast.type === 'wrong') {
      text = toast.playerId === playerId
        ? (toast.blockMs
            ? `❌ إجابة غلط! محظور ${Math.round(toast.blockMs / 1000)} ثواني`
            : '❌ إجابة غلط! محظور حتى التلميح القادم')
        : `❌ ${toast.playerName} جاوب غلط`;
      bg = 'rgba(239,68,68,0.18)';
      border = 'rgba(239,68,68,0.6)';
      color = '#fca5a5';
    } else if (toast.type === 'correct') {
      text = toast.playerId === playerId
        ? '🎉 إجابة صحيحة! +10 نقاط'
        : `🎉 ${toast.playerName} جاوب صح!`;
      bg = 'rgba(16,185,129,0.18)';
      border = 'rgba(16,185,129,0.6)';
      color = '#6ee7b7';
    } else if (toast.type === 'timeup') {
      text = '⏰ انتهى الوقت! انتقل للتلميح التالي';
      bg = 'rgba(245,158,11,0.18)';
      border = 'rgba(245,158,11,0.6)';
      color = '#fcd34d';
    } else {
      text = toast.text || '';
    }

    return (
      <motion.div
        key={toast.key}
        initial={{ opacity: 0, y: -14, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="fixed left-1/2 -translate-x-1/2 z-[80] px-3.5 py-2 rounded-xl font-black text-xs sm:text-sm shadow-lg max-w-[90vw] text-center"
        style={{ top: 64, background: bg, border: `1px solid ${border}`, color }}
      >
        {text}
      </motion.div>
    );
  };

  return (
    <>
      <style>{`
        /* ✅ سكرول مخصص أنيق بدون شريط أبيض في Chrome/Edge */
        .mazad-kora-scroll {
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: none;
        }
        .mazad-kora-scroll::-webkit-scrollbar {
          width: 6px !important;
          height: 6px !important;
        }
        .mazad-kora-scroll::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.28) !important;
          border-radius: 999px !important;
        }
        .mazad-kora-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #34d399, #059669) !important;
          border-radius: 999px !important;
          border: 1px solid rgba(0, 0, 0, 0.25) !important;
        }
        .mazad-kora-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #6ee7b7, #10b981) !important;
        }
        .mazad-kora-scroll::-webkit-scrollbar-corner {
          background: transparent !important;
        }
        @supports (-moz-appearance: none) {
          .mazad-kora-scroll {
            scrollbar-width: thin;
            scrollbar-color: #10b981 rgba(0, 0, 0, 0.28);
          }
        }
      `}</style>

      <div className="fixed inset-0 z-40 flex flex-col overflow-hidden" style={{ background: C.bgGrad }}>
        <TacticalBoardBackground />

        <AnimatePresence>{renderToast()}</AnimatePresence>

        <AnimatePresence>
          {showPitchScene && hintCard && (
            <HintPitchScene
              card={hintCard}
              showPlayerRevealed={showPlayerRevealed}
              onClose={() => setShowPitchScene(false)}
              onOpenAnswer={() => setShowAnswerModal(true)}
              onShowPlayer={handleShow}
              canAnswer={canAnswerNow}
              answerLabel={answerBtnLabel}
            />
          )}
        </AnimatePresence>

        {/* الهيدر */}
        <header
          className="relative z-10 flex-shrink-0 h-12 sm:h-14 px-3 sm:px-4 flex items-center justify-between"
          style={{ borderBottom: `1px solid ${C.border}`, background: 'rgba(0,0,0,0.38)' }}
        >
          {isAdmin ? (
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={handleBackToLobby}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black"
              style={{ background: C.card, border: `1px solid ${C.border}`, color: C.textDim }}
            >
              <FaArrowLeft /> رجوع
            </motion.button>
          ) : (
            <div className="w-[64px] sm:w-[80px]" />
          )}

          <div className="text-center">
            <p className="text-[8px] sm:text-[9px] font-black tracking-[0.25em] uppercase" style={{ color: C.textMuted }}>
              غرفة
            </p>
            <p className="text-sm sm:text-base font-mono font-black tracking-[0.2em]" style={{ color: C.greenBright }}>
              {roomCode}
            </p>
          </div>

          <div className="text-right w-[64px] sm:w-[80px]">
            <p className="text-[8px] sm:text-[9px] font-black tracking-[0.25em] uppercase" style={{ color: C.textMuted }}>
              لاعبون
            </p>
            <p className="text-sm sm:text-base font-black tabular-nums" style={{ color: C.text }}>
              {totalPlayers}
            </p>
          </div>
        </header>

        {/* المحتوى */}
        <main className="relative z-10 flex-1 min-h-0 flex flex-col px-3 sm:px-4 py-2 sm:py-3">
          <div className="w-full max-w-md mx-auto flex flex-col flex-1 min-h-0">

            {/* صورة اللاعب الغامضة / الكارت بعد الكشف */}
            <div className="flex-shrink-0 flex flex-col items-center mb-1.5 sm:mb-2 relative">
              <div
                className="relative flex items-center justify-center"
                style={{
                  width: 'clamp(160px, min(44vw, 27vh), 232px)',
                  height: 'clamp(160px, min(44vw, 27vh), 232px)',
                }}
              >
                <AnimatePresence mode="wait">
                  {!showPlayerRevealed ? (
                    <motion.div
                      key={`mystery-${prevRoundId}`}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.78, rotateY: 90 }}
                      transition={{ duration: 0.28 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-full h-full flex items-center justify-center"
                      >
                        {!mysteryErr ? (
                          <img
                            src={MYSTERY_IMAGE}
                            alt="Mystery"
                            className="w-full h-full object-contain"
                            onError={() => setMysteryErr(true)}
                          />
                        ) : (
                          <div
                            className="rounded-full flex items-center justify-center font-black"
                            style={{
                              width: '72%',
                              aspectRatio: '1',
                              background: 'linear-gradient(135deg, #1d2327, #131719)',
                              border: '2px dashed rgba(16,185,129,0.4)',
                              color: 'rgba(16,185,129,0.55)',
                              fontSize: 'clamp(40px, 8vh, 64px)',
                            }}
                          >
                            ?
                          </div>
                        )}
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="reveal-fut"
                      initial={{ opacity: 0, scale: 0.88, rotateY: -85 }}
                      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                      transition={{ duration: 0.38, ease: 'easeOut' }}
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <FUTCard card={activeCardData} isRevealed={true} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {phase === 'clues' && clueDeadline && !showPlayerRevealed && (
                  <ClueTimerBadge deadline={clueDeadline} />
                )}
              </div>

              {!showPlayerRevealed && (
                <p
                  className="text-[9px] sm:text-[10px] font-black mt-1 tracking-[0.22em] uppercase"
                  style={{ color: C.textMuted }}
                >
                  من هذا اللاعب؟
                </p>
              )}
            </div>

            {/* Clues */}
            <div
              ref={cluesRef}
              className="mazad-kora-scroll flex-1 min-h-0"
              style={{ maxHeight: 'clamp(140px, 26vh, 280px)' }}
            >
              <div className="space-y-2 pr-2 pb-1">
                {revealedClues.map((clue, idx) => (
                  <motion.div
                    key={`${prevRoundId}-${idx}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-start gap-2.5 relative overflow-hidden"
                    style={{
                      background:
                        idx === revealedClues.length - 1
                          ? `linear-gradient(135deg, rgba(16,185,129,0.20), ${C.card} 70%)`
                          : C.card,
                      border:
                        idx === revealedClues.length - 1
                          ? '1px solid rgba(16,185,129,0.5)'
                          : `1px solid ${C.border}`,
                    }}
                  >
                    <div
                      className="flex-shrink-0 flex items-center justify-center rounded-full font-black text-xs sm:text-sm"
                      style={{
                        width: 26,
                        height: 26,
                        background: `linear-gradient(135deg, ${C.greenBright}, ${C.greenDeep})`,
                        color: C.ink,
                      }}
                    >
                      {idx + 1}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold leading-relaxed pt-0.5" style={{ color: C.text }}>
                      {clue}
                    </p>
                  </motion.div>
                ))}

                {revealedClues.length === 0 && phase === 'waiting' && (
                  <div
                    className="rounded-2xl px-4 py-6 text-center"
                    style={{ background: C.card, border: `1px dashed ${C.border}` }}
                  >
                    <FaLightbulb className="text-2xl mx-auto mb-2" style={{ color: C.amber }} />
                    <p className="text-xs sm:text-sm font-black" style={{ color: C.textDim }}>
                      {isAdmin ? 'اضغط "ابدأ" لعرض أول تلميح' : 'بانتظار الأدمن يبدأ اللعبة...'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* الفوتر */}
        <footer
          className="relative z-10 flex-shrink-0 px-3 sm:px-4 py-2.5 sm:py-3.5"
          style={{
            borderTop: `1px solid ${C.border}`,
            background: 'rgba(0,0,0,0.48)',
          }}
        >
          <div className="w-full max-w-md mx-auto">
            {phase === 'waiting' && (
              isAdmin ? (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleBegin}
                  className="w-full py-3.5 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2"
                  style={{
                    background: `linear-gradient(135deg, ${C.green}, ${C.greenBright})`,
                    color: C.ink,
                    boxShadow: '0 6px 20px rgba(16,185,129,0.4)',
                  }}
                >
                  <FaPlay /> ابدأ
                </motion.button>
              ) : (
                <div
                  className="w-full py-3.5 rounded-2xl font-black text-xs sm:text-sm text-center"
                  style={{ background: C.card, border: `1px solid ${C.border}`, color: C.textDim }}
                >
                  بانتظار الأدمن يبدأ اللعبة...
                </div>
              )
            )}

            {phase === 'clues' && (
              <>
                {timeExpired && (
                  <div className="mb-1.5 text-center text-[11px] sm:text-xs font-black" style={{ color: C.redBright }}>
                    ⏰ انتهى وقت هذا التلميح — اضغط "التالي" للمتابعة
                  </div>
                )}

                {allCluesShown && !hintRevealed && (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={handleHint}
                    className="w-full mb-2 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2"
                    style={{
                      background: 'linear-gradient(135deg, rgba(251,191,36,0.20), rgba(16,185,129,0.16))',
                      border: '1px solid rgba(251,191,36,0.55)',
                      color: '#fde68a',
                    }}
                  >
                    <FaLightbulb /> تلميح (مركز اللاعب)
                  </motion.button>
                )}

                {hintRevealed && (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setShowPitchScene(true)}
                    className="w-full mb-2 py-2 rounded-xl font-black text-[11px] sm:text-xs flex items-center justify-center gap-2"
                    style={{
                      background: 'rgba(251,191,36,0.12)',
                      border: '1px solid rgba(251,191,36,0.4)',
                      color: '#fcd34d',
                    }}
                  >
                    <FaEye /> إعادة عرض تلميح الملعب
                  </motion.button>
                )}

                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  {!allCluesShown ? (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={handleNext}
                      disabled={hasVotedNext}
                      className="py-3 rounded-2xl font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5"
                      style={
                        hasVotedNext
                          ? { background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, color: C.textMuted, cursor: 'not-allowed' }
                          : { background: `linear-gradient(135deg, ${C.green}, ${C.greenBright})`, color: C.ink, boxShadow: '0 4px 16px rgba(16,185,129,0.35)' }
                      }
                    >
                      <span className="flex items-center gap-1.5">
                        {hasVotedNext ? <FaCheck /> : <FaArrowRight />}
                        {hasVotedNext ? 'بانتظار الباقين' : 'التالي'}
                      </span>
                      <span className="text-[10px] font-bold opacity-80 tabular-nums">
                        {nextVotes.length} / {totalPlayers}
                      </span>
                    </motion.button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={handleShow}
                      disabled={hasVotedShow}
                      className="py-3 rounded-2xl font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5"
                      style={
                        hasVotedShow
                          ? { background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, color: C.textMuted, cursor: 'not-allowed' }
                          : { background: `linear-gradient(135deg, ${C.amber}, ${C.amberBright})`, color: '#1a0f00', boxShadow: '0 4px 16px rgba(245,158,11,0.35)' }
                      }
                    >
                      <span className="flex items-center gap-1.5">
                        {hasVotedShow ? <FaCheck /> : <FaEye />}
                        {hasVotedShow ? 'بانتظار الباقين' : 'عرض اللاعب'}
                      </span>
                      <span className="text-[10px] font-bold opacity-80 tabular-nums">
                        {showVotes.length} / {totalPlayers}
                      </span>
                    </motion.button>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setShowAnswerModal(true)}
                    disabled={timeExpired || isBlocked}
                    className="py-3 rounded-2xl font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5"
                    style={
                      timeExpired
                        ? { background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, color: C.textMuted, cursor: 'not-allowed' }
                        : isTimedBlocked || isClueBlocked
                          ? { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.5)', color: C.redBright, cursor: 'not-allowed' }
                          : { background: C.cardHi, border: '1px solid rgba(16,185,129,0.45)', color: C.greenBright }
                    }
                  >
                    <span className="flex items-center gap-1.5">
                      {timeExpired ? <><FaClock /> انتهى الوقت</>
                        : isTimedBlocked ? <><FaClock /> محظور ({Math.ceil(timedBlockRemaining / 1000)} ث)</>
                        : isClueBlocked ? <><FaLock /> محظور</>
                        : <><FaPaperPlane /> إجابة</>}
                    </span>
                    <span className="text-[10px] font-bold opacity-70">
                      {timeExpired ? 'انتقل للتلميح التالي'
                        : isTimedBlocked ? 'حاول بعد قليل'
                        : isClueBlocked ? 'التلميح القادم'
                        : 'اكتب اسم اللاعب'}
                    </span>
                  </motion.button>
                </div>
              </>
            )}

            {phase === 'results' && showPlayerRevealed && (
              <div className="space-y-2">
                {winnerPlayerId ? (
                  <div
                    className="rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 font-black text-xs sm:text-sm"
                    style={{
                      background: iWon ? `linear-gradient(135deg, ${C.green}, ${C.greenBright})` : 'rgba(245,158,11,0.14)',
                      border: `1px solid ${iWon ? C.greenBright : C.amber}`,
                      color: iWon ? C.ink : C.amberBright,
                    }}
                  >
                    <FaTrophy />
                    {iWon ? 'إجابة صحيحة! +10 نقاط' : `${winnerPlayer?.name || 'لاعب'} جاوب صح!`}
                  </div>
                ) : (
                  <div
                    className="rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 font-black text-xs sm:text-sm"
                    style={{
                      background: 'rgba(239,68,68,0.12)',
                      border: '1px solid rgba(239,68,68,0.45)',
                      color: C.redBright,
                    }}
                  >
                    <FaTimes /> محدش جاوب صح
                  </div>
                )}

                {isAdmin ? (
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={handleNewRound}
                      className="py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5"
                      style={{ background: `linear-gradient(135deg, ${C.green}, ${C.greenBright})`, color: C.ink }}
                    >
                      <FaRedo /> جولة جديدة
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={handleBackToLobby}
                      className="py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5"
                      style={{ background: C.card, border: `1px solid ${C.border}`, color: C.textDim }}
                    >
                      <FaArrowLeft /> رجوع
                    </motion.button>
                  </div>
                ) : (
                  <p className="text-center text-[11px] font-bold" style={{ color: C.textMuted }}>
                    بانتظار الأدمن...
                  </p>
                )}
              </div>
            )}
          </div>
        </footer>
      </div>

      {/* Modal الإجابة */}
      <AnimatePresence>
        {showAnswerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-3"
            style={{ background: 'rgba(0,0,0,0.82)' }}
            onClick={() => { setShowAnswerModal(false); setShowSuggestions(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl p-4 sm:p-5 w-full max-w-sm relative"
              style={{
                background: C.card,
                border: '1px solid rgba(16,185,129,0.45)',
                boxShadow: '0 16px 40px rgba(0,0,0,0.75)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base sm:text-lg font-black" style={{ color: C.greenBright }}>
                  من هذا اللاعب؟
                </h3>
                <div className="flex items-center gap-2">
                  {clueDeadline && (
                    <span
                      className="text-xs font-black tabular-nums px-2 py-0.5 rounded-md"
                      style={{
                        background: 'rgba(16,185,129,0.12)',
                        border: '1px solid rgba(16,185,129,0.35)',
                        color: C.greenBright,
                      }}
                    >
                      {Math.ceil(remainingMs / 1000)} ث
                    </span>
                  )}
                  <button
                    onClick={() => { setShowAnswerModal(false); setShowSuggestions(false); }}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.06)', color: C.textDim }}
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              </div>

              <div className="relative mb-3">
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => { setAnswer(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder="اكتب اسم اللاعب..."
                  autoFocus
                  dir="rtl"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitAnswer(); }}
                  className="w-full px-3.5 py-2.5 rounded-xl font-bold text-sm outline-none"
                  style={{ background: 'rgba(0,0,0,0.45)', border: `1px solid ${C.border}`, color: C.text }}
                />

                {showSuggestions && suggestions.length > 0 && (
                  <div
                    className="absolute z-20 mt-1 w-full rounded-xl overflow-hidden"
                    style={{
                      background: C.cardHi,
                      border: '1px solid rgba(16,185,129,0.4)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
                    }}
                  >
                    {suggestions.map((p) => (
                      <button
                        key={p.id}
                        onMouseDown={(e) => { e.preventDefault(); pickSuggestion(p); }}
                        className="w-full text-right px-3.5 py-2 text-sm font-bold hover:bg-white/5 transition-colors"
                        style={{ color: C.text, borderBottom: `1px solid ${C.border}` }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmitAnswer}
                disabled={!answer.trim() || timeExpired || isBlocked}
                className="w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2"
                style={
                  (!answer.trim() || timeExpired || isBlocked)
                    ? { background: 'rgba(255,255,255,0.05)', color: C.textMuted, cursor: 'not-allowed' }
                    : { background: `linear-gradient(135deg, ${C.green}, ${C.greenBright})`, color: C.ink }
                }
              >
                <FaPaperPlane /> إرسال الإجابة
              </button>

              <p className="text-[10px] text-center mt-2.5 font-bold" style={{ color: C.textMuted }}>
                ⚠️ الإجابة الخاطئة تحظرك — في آخر تلميح الحظر 10 ثواني فقط
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FootballCluesRound;