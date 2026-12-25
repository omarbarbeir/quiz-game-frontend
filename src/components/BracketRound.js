// components/BracketRound.jsx
// 🏆 دور الـ 16 – واجهة كاملة (Night Stadium: Pitch Green + Gold + Ivory)
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FaSignOutAlt, FaRedo, FaRandom, FaCrown, FaArrowLeft } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

/* ==================== 🎨 Tokens ====================
   ملعب بالليل: أخضر عشب غامق + دهبي الكأس + عاجي + نعناعي للفايز */
const G = {
  bg0: '#04110C',
  bg1: '#0A1F16',
  bg2: '#0F2A1E',
  gold: '#F5B942',
  goldRgb: '245,185,66',
  goldDeep: '#B07F14',
  ivory: '#F3EAD7',
  ivoryRgb: '243,234,215',
  mint: '#3DF5A6',
  mintRgb: '61,245,166',
  sage: '#6F8A7C',
  coral: '#FF5A4F',
  coralRgb: '255,90,79',
};

const GOLD_TEXT = 'linear-gradient(135deg, #F5B942 0%, #FFF3C9 45%, #C98A12 100%)';

/* ==================== Animations ==================== */
const AnimCSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&family=Lalezar&display=swap');
.bk-root { font-family: 'Cairo', system-ui, sans-serif; }
.bk-display { font-family: 'Lalezar', 'Cairo', sans-serif; letter-spacing: 0; }
@keyframes bkFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes bkScaleIn {
  0%   { transform: scale(0.88); opacity: 0; }
  100% { transform: scale(1);    opacity: 1; }
}
@keyframes bkCrownDrop {
  0%   { transform: translateY(-40px) scale(0.5); opacity: 0; }
  60%  { transform: translateY(6px) scale(1.15); opacity: 1; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes bkShimmer {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes bkPulseGlow {
  0%, 100% { box-shadow: 0 0 18px rgba(245,185,66,0.30), inset 0 0 18px rgba(245,185,66,0.06); }
  50%      { box-shadow: 0 0 40px rgba(245,185,66,0.62), inset 0 0 28px rgba(245,185,66,0.12); }
}
@keyframes bkTapHint {
  0%, 100% { transform: scale(1);    box-shadow: 0 0 0 0 rgba(245,185,66,0.55); }
  50%      { transform: scale(1.08); box-shadow: 0 0 0 6px rgba(245,185,66,0); }
}
@keyframes bkPoint {
  0%, 100% { transform: translateX(0); }
  50%      { transform: translateX(-5px); }
}
@keyframes bkLineGrow {
  from { transform: scaleY(0); }
  to   { transform: scaleY(1); }
}
`;

const ROUND_NAMES = ['دور الـ 16', 'ربع النهائي', 'نصف النهائي', 'النهائي'];
const ROUND_ICONS = ['⚔️', '🔥', '⚡', '👑'];

/* ==================== Bracket Layout Math ==================== */
const BRACKET_BASE_SLOT = 175;   // طول كل ماتش في دور الـ 16
const BRACKET_CARD_H = 156;      // ارتفاع تقريبي للكارد
const BRACKET_TOTAL_H = 8 * BRACKET_BASE_SLOT;   // = 1200px

// موقع الماتش في كل دور بناءً على شجرة البطولة
function getMatchTop(roundIndex, matchIndex) {
  const slotH = BRACKET_BASE_SLOT * Math.pow(2, roundIndex);
  const centerY = (matchIndex + 0.5) * slotH;
  return centerY - BRACKET_CARD_H / 2;
}

/* ==================== Pitch background ==================== */
const PitchBackground = () => (
  <div className="absolute  inset-0 pointer-events-none overflow-hidden">
    {/* ضوء الكشافات من فوق */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 70% 45% at 50% -5%, rgba(243,234,215,0.12), transparent 70%), radial-gradient(ellipse 60% 40% at 50% 110%, rgba(0,0,0,0.5), transparent 70%)',
      }}
    />
    {/* خطوط الملعب */}
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" style={{ opacity: 0.07 }}>
      <g fill="none" stroke={G.ivory} strokeWidth="2">
        <rect x="40" y="40" width="920" height="520" rx="8" />
        <line x1="500" y1="40" x2="500" y2="560" />
        <circle cx="500" cy="300" r="90" />
        <circle cx="500" cy="300" r="4" fill={G.ivory} />
        <rect x="40" y="170" width="130" height="260" />
        <rect x="830" y="170" width="130" height="260" />
        <rect x="40" y="235" width="50" height="130" />
        <rect x="910" y="235" width="50" height="130" />
      </g>
    </svg>
    {/* خطوط عشب خفيفة */}
    <div
      className="absolute inset-0"
      style={{
        opacity: 0.35,
        backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 80px, transparent 80px 160px)',
      }}
    />
  </div>
);

/* ==================== Match Card ==================== */
const MatchCard = ({ match, isActive, myChoice, isTied, isAdmin, onVote, onBreakTie }) => {
  const votes = match.votes || {};
  const v1 = votes[match.team1] || 0;
  const v2 = votes[match.team2] || 0;
  const totalVotes = v1 + v2;
  const pct1 = totalVotes > 0 ? (v1 / totalVotes) * 100 : 0;
  const pct2 = totalVotes > 0 ? (v2 / totalVotes) * 100 : 0;

  const w1 = match.winner === match.team1;
  const w2 = match.winner === match.team2;
  const hasVoted = !!myChoice;

  return (
    <div
      className="relative rounded-2xl p-2.5 transition-all duration-300 h-full"
      style={{
        background: isTied
          ? `linear-gradient(145deg, rgba(${G.goldRgb},0.10), rgba(${G.coralRgb},0.06))`
          : isActive
            ? `linear-gradient(145deg, rgba(${G.goldRgb},0.14), rgba(${G.goldRgb},0.03))`
            : match.winner
              ? `linear-gradient(145deg, rgba(${G.mintRgb},0.08), rgba(${G.mintRgb},0.02))`
              : `linear-gradient(145deg, rgba(${G.ivoryRgb},0.05), rgba(0,0,0,0.18))`,
        backdropFilter: 'blur(12px) saturate(1.3)',
        WebkitBackdropFilter: 'blur(12px) saturate(1.3)',
        border: isTied
          ? `1.5px solid rgba(${G.coralRgb},0.6)`
          : isActive
            ? `1.5px solid rgba(${G.goldRgb},0.65)`
            : match.winner
              ? `1px solid rgba(${G.mintRgb},0.40)`
              : `1px solid rgba(${G.ivoryRgb},0.14)`,
        boxShadow: isActive
          ? `0 0 24px rgba(${G.goldRgb},0.30), inset 0 1px 1px rgba(255,255,255,0.10)`
          : '0 6px 16px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.05)',
        animation: isActive && !isTied ? ' 2.5s ease-in-out infinite' : 'none',
      }}
    >
      {/* Team 1 */}
      <TeamRow
        name={match.team1}
        votes={v1}
        pct={pct1}
        isWinner={w1}
        isLoser={match.winner && !w1}
        canVote={isActive}
        hasVoted={hasVoted}
        isMine={myChoice === match.team1}
        onVote={() => onVote(match.team1)}
        accent="gold"
      />

      {/* Divider */}
      <div className="flex items-center justify-center gap-2 my-1.5">
        <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, transparent, rgba(${G.ivoryRgb},0.30), transparent)` }} />
        {isTied ? (
          <span className="text-[10px] font-black" style={{ color: G.coral }}>⚖️ تعادل {v1}–{v2}</span>
        ) : match.tieMethod ? (
          <span className="text-[9px] font-black" style={{ color: G.gold }}>
            {match.tieMethod === 'random' ? '🎲 اتحسمت بالقرعة' : '⚖️ قرار الهوست'}
          </span>
        ) : (
          <span className="text-[10px] font-black tracking-widest" style={{ color: `rgba(${G.goldRgb},0.75)` }}>
            VS
          </span>
        )}
        <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, transparent, rgba(${G.ivoryRgb},0.30), transparent)` }} />
      </div>

      {/* Team 2 */}
      <TeamRow
        name={match.team2}
        votes={v2}
        pct={pct2}
        isWinner={w2}
        isLoser={match.winner && !w2}
        canVote={isActive}
        hasVoted={hasVoted}
        isMine={myChoice === match.team2}
        onVote={() => onVote(match.team2)}
        accent="ivory"
      />

      {/* حسم التعادل */}
      {isTied && isAdmin && (
        <div className="mt-1.5 flex items-center gap-1">
          <button
            onClick={() => onBreakTie('random')}
            className="relative shrink-0 px-2 py-1 rounded-full text-[10px] font-black"
            style={{ background: G.gold, color: G.bg0 }}
          >
            🎲 قرعة
          </button>
          <button
            onClick={() => onBreakTie(match.team1)}
            className="relative flex-1 min-w-0 truncate px-1.5 py-1 rounded-full text-[9px] font-black"
            style={{ background: `rgba(${G.goldRgb},0.16)`, color: G.gold, border: `1px solid rgba(${G.goldRgb},0.5)` }}
          >
            لـ {match.team1}
          </button>
          <button
            onClick={() => onBreakTie(match.team2)}
            className="relative flex-1 min-w-0 truncate px-1.5 py-1 rounded-full text-[9px] font-black"
            style={{ background: `rgba(${G.ivoryRgb},0.12)`, color: G.ivory, border: `1px solid rgba(${G.ivoryRgb},0.4)` }}
          >
            لـ {match.team2}
          </button>
        </div>
      )}
      {isTied && !isAdmin && (
        <div className="mt-1.5 text-center text-[10px] font-black py-0.5 rounded-full"
          style={{ color: G.coral, background: `rgba(${G.coralRgb},0.10)`, border: `1px solid rgba(${G.coralRgb},0.4)` }}>
          الهوست هيحسم التعادل...
        </div>
      )}
    </div>
  );
};

const TeamRow = ({ name, votes, pct, isWinner, isLoser, canVote, hasVoted, isMine, onVote, accent }) => {
  const accents = {
    gold:  { rgb: G.goldRgb, solid: G.gold },
    ivory: { rgb: G.ivoryRgb, solid: G.ivory },
  };
  const a = accents[accent];
  const clickable = canVote && !isMine;

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Background progress */}
      <div
        className="absolute inset-y-0 right-0 transition-all duration-500"
        style={{
          width: `${pct}%`,
          background: isWinner
            ? `linear-gradient(90deg, rgba(${G.mintRgb},0.34), rgba(${G.mintRgb},0.12))`
            : `linear-gradient(90deg, rgba(${a.rgb},0.26), rgba(${a.rgb},0.07))`,
        }}
      />

      <button
        onClick={clickable ? onVote : undefined}
        disabled={!clickable}
        className={`relative w-full flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl text-right transition-all ${
          clickable ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'
        }`}
        style={{
          background: isWinner
            ? `linear-gradient(145deg, rgba(${G.mintRgb},0.26), rgba(${G.mintRgb},0.08))`
            : isMine
              ? `rgba(${G.mintRgb},0.10)`
              : 'transparent',
          border: isWinner
            ? `1px solid rgba(${G.mintRgb},0.55)`
            : isMine
              ? `1.5px solid rgba(${G.mintRgb},0.65)`
              : canVote && !hasVoted
                ? `1.5px dashed rgba(${G.goldRgb},0.65)`
                : '1px solid transparent',
          opacity: isLoser ? 0.45 : 1,
        }}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {isWinner && <FaCrown className="text-[10px] shrink-0" style={{ color: G.gold }} />}
          <span
            className="font-black text-xs truncate"
            style={{
              color: isWinner ? G.mint : G.ivory,
              textShadow: isWinner ? `0 0 8px rgba(${G.mintRgb},0.6)` : '0 1px 2px rgba(0,0,0,0.6)',
            }}
          >
            {name}
          </span>
        </span>

        <span className="flex items-center gap-1 shrink-0">
          {/* إرشاد: دوس هنا للتصويت */}
          {canVote && !hasVoted && (
            <span
              className="text-[9px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap"
              style={{ background: G.gold, color: G.bg0, animation: 'bkTapHint 1.6s ease-in-out infinite' }}
            >
              👆 صوّت
            </span>
          )}
          {canVote && hasVoted && !isMine && (
            <span
              className="text-[9px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap"
              style={{ color: G.gold, border: `1px dashed rgba(${G.goldRgb},0.6)` }}
            >
              ↺ غيّر
            </span>
          )}
          {isMine && (
            <span
              className="text-[9px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap"
              style={{ color: G.bg0, background: G.mint }}
            >
              ✓ صوتك
            </span>
          )}
          <span
            className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
            style={{
              color: isWinner ? G.mint : a.solid,
              background: isWinner ? `rgba(${G.mintRgb},0.20)` : 'rgba(0,0,0,0.35)',
              border: isWinner ? `1px solid rgba(${G.mintRgb},0.5)` : '1px solid rgba(255,255,255,0.06)',
            }}
          >
            {votes}
          </span>
        </span>
      </button>
    </div>
  );
};

/* ==================== Round Column ==================== */
const RoundColumn = ({
  round, roundIndex, currentRoundIndex, getMyChoice, isMatchTied, isAdmin, onVote, onBreakTie,
}) => {
  const isCurrent = roundIndex === currentRoundIndex;
  const isPast = roundIndex < currentRoundIndex;
  const isEmpty = round.matches.length === 0;

  return (
    <div id={`bk-round-${roundIndex}`} className="flex flex-col min-w-[210px] flex-1">
      {/* Round header — ثابت فوق */}
      <div className="text-center mb-3 shrink-0" style={{ height: 30 }}>
        <div
          className="inline-block px-3.5 py-1 rounded-full text-[10px] font-black tracking-wider"
          style={{
            background: isCurrent
              ? `linear-gradient(135deg, rgba(${G.goldRgb},0.32), rgba(${G.goldRgb},0.10))`
              : isPast
                ? `rgba(${G.mintRgb},0.14)`
                : 'rgba(255,255,255,0.04)',
            color: isCurrent ? G.gold : isPast ? G.mint : G.sage,
            border: isCurrent
              ? `1px solid rgba(${G.goldRgb},0.6)`
              : isPast
                ? `1px solid rgba(${G.mintRgb},0.4)`
                : '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {ROUND_ICONS[roundIndex]} {ROUND_NAMES[roundIndex]}
        </div>
      </div>

      {/* Matches — absolute positioning على شجرة البطولة */}
      <div className="relative" style={{ height: BRACKET_TOTAL_H }}>
        {isEmpty ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-[10px] italic" style={{ color: `rgba(111,138,124,0.7)` }}>
              في انتظار الدور السابق
            </p>
          </div>
        ) : (
          round.matches.map((match, mi) => {
            const top = getMatchTop(roundIndex, mi);
            return (
              <div
                key={mi}
                className="absolute left-0 right-0"
                style={{ top, height: BRACKET_CARD_H }}
              >
                <MatchCard
                  match={match}
                  isActive={isCurrent && !match.winner}
                  myChoice={getMyChoice(roundIndex, mi, match)}
                  isTied={isCurrent && isMatchTied(match)}
                  isAdmin={isAdmin}
                  onVote={(choice) => onVote(roundIndex, mi, choice)}
                  onBreakTie={(choice) => onBreakTie(roundIndex, mi, choice)}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ==================== Inputs Section ==================== */
const InputsSection = ({ inputs, onInputChange, onRandomize, isAdmin }) => (
  <div className="max-w-3xl mx-auto w-full">
    <div
      className="rounded-3xl p-5 sm:p-6"
      style={{
        background: `linear-gradient(145deg, rgba(${G.ivoryRgb},0.07), rgba(4,17,12,0.55))`,
        backdropFilter: 'blur(16px) saturate(1.3)',
        WebkitBackdropFilter: 'blur(16px) saturate(1.3)',
        border: `1.5px solid rgba(${G.goldRgb},0.40)`,
        boxShadow: '0 16px 44px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.08)',
      }}
    >
      <div className="text-center mb-4">
        <h2
          className="bk-display text-4xl sm:text-5xl mb-1"
          style={{
            background: GOLD_TEXT,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))',
          }}
        >
          🏆 اكتب أسماء المتنافسين
        </h2>
        <p className="text-xs" style={{ color: `rgba(${G.ivoryRgb},0.6)` }}>
          16 فريق · خليها فاضية لو عايز أسماء تلقائية
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {inputs.map((value, idx) => (
          <div key={idx} className="relative">
            <span
              className="absolute top-1 right-1.5 text-[9px] font-black px-1.5 rounded-full"
              style={{ color: G.gold, background: 'rgba(0,0,0,0.45)' }}
            >
              {idx + 1}
            </span>
            <input
              type="text"
              value={value}
              onChange={(e) => onInputChange(idx, e.target.value)}
              placeholder={`فريق ${idx + 1}`}
              dir="rtl"
              disabled={!isAdmin}
              className="w-full rounded-2xl px-3 py-2.5 text-sm outline-none transition-all"
              style={{
                background: `linear-gradient(145deg, rgba(${G.ivoryRgb},0.07), rgba(0,0,0,0.25))`,
                border: `1px solid rgba(${G.ivoryRgb},0.20)`,
                color: G.ivory,
              }}
              onFocus={(e) => (e.target.style.borderColor = G.gold)}
              onBlur={(e) => (e.target.style.borderColor = `rgba(${G.ivoryRgb},0.20)`)}
            />
          </div>
        ))}
      </div>

      {isAdmin && (
        <button
          onClick={onRandomize}
          className="relative w-full py-3.5 rounded-full font-black text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          style={{
            background: `linear-gradient(180deg, #FFD27A, ${G.gold} 60%, #E8A52E)`,
            color: G.bg0,
            boxShadow: `0 12px 30px -10px rgba(${G.goldRgb},0.6), inset 0 1px 1px rgba(255,255,255,0.45)`,
          }}
        >
          <FaRandom /> توزيع عشوائي وابدأ
        </button>
      )}
      {!isAdmin && (
        <p className="text-center text-sm" style={{ color: `rgba(${G.ivoryRgb},0.55)` }}>
          في انتظار الهوست لبدء الدورة...
        </p>
      )}
    </div>
  </div>
);

/* ==================== Winner Screen ==================== */
const WinnerScreen = ({ winner, isAdmin, onReset }) => {
  const confetti = useMemo(() =>
    Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 2,
      color: [G.gold, '#FFF3C9', G.mint, G.ivory, G.coral][i % 5],
      size: 6 + Math.random() * 8,
      rotate: Math.random() * 360,
    }))
  , []);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center overflow-hidden">
      <style>{`
        @keyframes wkFall {
          0%   { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes wkCrownDrop {
          0%   { transform: translateY(-200px) scale(0.2) rotate(-180deg); opacity: 0; }
          60%  { transform: translateY(20px) scale(1.3) rotate(10deg); opacity: 1; }
          80%  { transform: translateY(-8px) scale(1.05) rotate(-5deg); }
          100% { transform: translateY(0) scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes wkNameReveal {
          0%   { transform: scale(0.3); opacity: 0; letter-spacing: 0.5em; filter: blur(10px); }
          60%  { transform: scale(1.15); opacity: 1; letter-spacing: 0.05em; filter: blur(0); }
          100% { transform: scale(1); opacity: 1; letter-spacing: 0.02em; }
        }
        @keyframes wkGlow {
          0%, 100% { filter: drop-shadow(0 0 20px rgba(245,185,66,0.6)); }
          50%      { filter: drop-shadow(0 0 60px rgba(245,185,66,1)); }
        }
        @keyframes wkRing {
          from { transform: scale(0.5) rotate(0deg); opacity: 1; }
          to   { transform: scale(2.5) rotate(360deg); opacity: 0; }
        }
        @keyframes wkFadeUp {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
      `}</style>

      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 40%, ${G.bg2} 0%, ${G.bg0} 75%)` }} />

      {confetti.map(c => (
        <div key={c.id}
          style={{
            position: 'absolute',
            top: 0,
            left: `${c.left}%`,
            width: c.size,
            height: c.size * 1.6,
            background: c.color,
            borderRadius: 2,
            animation: `wkFall ${c.duration}s linear ${c.delay}s infinite`,
            transform: `rotate(${c.rotate}deg)`,
            boxShadow: `0 0 10px ${c.color}80`,
            pointerEvents: 'none',
          }}
        />
      ))}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 50%, rgba(${G.goldRgb},0.22) 0%, transparent 55%)` }}
      />

      <div
        className="absolute"
        style={{
          width: 300, height: 300,
          border: `3px solid rgba(${G.goldRgb},0.6)`,
          borderRadius: '50%',
          animation: 'wkRing 2s ease-out infinite',
        }}
      />

      <div className="relative z-10 text-center max-w-2xl px-4">
        <div
          className="text-[140px] mb-2 select-none"
          style={{
            animation: 'wkCrownDrop 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) both, wkGlow 2.5s ease-in-out 1.2s infinite',
            filter: 'drop-shadow(0 8px 20px rgba(245,185,66,0.7))',
          }}
        >
          👑
        </div>

        <p
          className="text-xl sm:text-2xl font-black mb-3"
          style={{
            color: `rgba(${G.ivoryRgb},0.8)`,
            animation: 'wkFadeUp 0.6s ease-out 0.8s both',
            letterSpacing: '0.3em',
          }}
        >
          ⚔️ بطل دور الـ 16 ⚔️
        </p>

        <h2
          className="bk-display text-6xl sm:text-8xl mb-6 leading-tight"
          style={{
            background: 'linear-gradient(135deg, #F5B942 0%, #FFF3C9 40%, #C98A12 70%, #F5B942 100%)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'wkNameReveal 1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.9s both, bkShimmer 3s linear 1.5s infinite',
            filter: 'drop-shadow(0 6px 24px rgba(245,185,66,0.55))',
          }}
        >
          {winner}
        </h2>

        {isAdmin && (
          <button
            onClick={onReset}
            className="relative px-8 py-4 rounded-full font-black text-base transition-all hover:scale-105"
            style={{
              background: `linear-gradient(180deg, #FFD27A, ${G.gold} 60%, #E8A52E)`,
              color: G.bg0,
              boxShadow: `0 14px 36px -10px rgba(${G.goldRgb},0.7), inset 0 1px 1px rgba(255,255,255,0.45)`,
              animation: 'wkFadeUp 0.7s ease-out 1.6s both',
            }}
          >
            <FaRedo className="inline ml-2" /> دورة جديدة
          </button>
        )}
      </div>
    </div>
  );
};

/* ==================== Main Component ==================== */
const BracketRound = ({ socket, roomCode, playerId, playerName, isAdmin, players, onExit }) => {
  const [gameState, setGameState] = useState(null);
  const [inputs, setInputs] = useState(Array(16).fill(''));
  const [votedMatches, setVotedMatches] = useState({});

  useEffect(() => {
    if (!socket || !roomCode) return;
    socket.emit('bracket_init', { roomCode, playerId });

    const onState = (state) => {
      setGameState(state);
      // لو الدورة اتعملها reset (مفيش ماتشات) نمسح اختياراتي القديمة
      if (!(state?.rounds?.[0]?.matches?.length > 0)) setVotedMatches({});
    };

    // اختياراتي أنا بس (السيرفر مابيبعتش اختيارات باقي اللاعبين) — بتفضل صح بعد الريفريش
    const onMyVotes = (map) => {
      if (map && typeof map === 'object') setVotedMatches((prev) => ({ ...prev, ...map }));
    };

    socket.on('bracket_state', onState);
    socket.on('bracket_my_votes', onMyVotes);
    return () => {
      socket.off('bracket_state', onState);
      socket.off('bracket_my_votes', onMyVotes);
      socket.emit('bracket_cleanup', { roomCode });
    };
  }, [socket, roomCode, playerId]);

  const handleInputChange = useCallback((index, value) => {
    setInputs(prev => {
      const n = [...prev];
      n[index] = value;
      return n;
    });
  }, []);

  const randomize = () => {
    const names = inputs.map((n, i) => n.trim() || `فريق ${i + 1}`);
    socket.emit('bracket_randomize', { roomCode, names });
  };

  const resetBracket = () => {
    if (!window.confirm('إعادة تعيين الدورة؟')) return;
    socket.emit('bracket_reset', { roomCode });
    setInputs(Array(16).fill(''));
    setVotedMatches({});
  };

  // ✅ التصويت قابل للتغيير: بنبعت الاختيار الجديد والسيرفر بيستبدل الصوت القديم
  const vote = (roundIndex, matchIndex, choice) => {
    const key = `${roundIndex}-${matchIndex}`;
    const m = gameState?.rounds?.[roundIndex]?.matches?.[matchIndex];
    if (getMyChoice(roundIndex, matchIndex, m) === choice) return;   // نفس الاختيار — مفيش حاجة تتغير
    socket.emit('bracket_vote', {
      roomCode, roundIndex, matchIndex, choice, playerId,
    });
    setVotedMatches(prev => ({ ...prev, [key]: choice }));
  };

  // اختياري الحالي: من السيرفر لو بيبعته (بيفضل صح بعد الريفريش)، وإلا من الحالة المحلية
  // بنتأكد إن الاختيار ده لسه فريق من الماتش (عشان ما نعرضش اختيار قديم بعد reset)
  const getMyChoice = (roundIndex, matchIndex, match) => {
    if (!match) return null;
    const c = match.voterChoices?.[playerId] ?? votedMatches[`${roundIndex}-${matchIndex}`] ?? null;
    return c === match.team1 || c === match.team2 ? c : null;
  };

  // ✅ حسم التعادل (للأدمن): choice = اسم فريق أو 'random' للقرعة
  const breakTie = (roundIndex, matchIndex, choice) => {
    socket.emit('bracket_break_tie', { roomCode, roundIndex, matchIndex, choice });
  };

  const nextRound = () => {
    socket.emit('bracket_next_round', { roomCode });
  };

  // ✅ نسحب الشاشة للدور الحالي عشان ماتش التصويت يكون قدام اللاعب
  const curIdx = gameState?.currentRoundIndex;
  const hasMatchesFlag = (gameState?.rounds?.[0]?.matches?.length || 0) > 0;
  useEffect(() => {
    if (!hasMatchesFlag || curIdx == null || curIdx >= 4) return;
    const t = setTimeout(() => {
      document
        .getElementById(`bk-round-${curIdx}`)
        ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, 350);
    return () => clearTimeout(t);
  }, [curIdx, hasMatchesFlag]);

  // ===== Render: loading =====
  if (!gameState) {
    return (
      <>
        <style>{AnimCSS}</style>
        <div
          className="bk-root  fixed inset-0 z-[900] flex items-center justify-center"
          style={{ background: `radial-gradient(ellipse at 50% 30%, ${G.bg2} 0%, ${G.bg1} 55%, ${G.bg0} 100%)` }}
        >
          <div className="text-center">
            <div className="text-6xl mb-3">🏆</div>
            <p className="font-black" style={{ color: G.gold }}>جاري تجهيز البطولة...</p>
          </div>
        </div>
      </>
    );
  }

  const { rounds, currentRoundIndex, winner } = gameState;
  const hasMatches = rounds[0]?.matches?.length > 0;
  const isFinished = currentRoundIndex >= 4;
  const currentRound = rounds[currentRoundIndex];
  const totalPlayers = players?.length || 0;
  const allMatchesVoted = currentRound?.matches?.length > 0 &&
    currentRound.matches.every(m =>
      m.winner || (m.voters && m.voters.length >= totalPlayers)
    );

  // ===== التعادل =====
  // الماتش بيتعتبر متعادل لما كل اللاعبين صوّتوا والنتيجة متساوية ومفيش فايز لسه
  const isMatchTied = (m) => {
    if (!m || m.winner) return false;
    const vts = m.votes || {};
    const a = vts[m.team1] || 0;
    const b = vts[m.team2] || 0;
    const voted = m.voters ? m.voters.length : a + b;
    return totalPlayers > 0 && voted >= totalPlayers && a === b;
  };
  const tiedPending = (currentRound?.matches || []).filter(isMatchTied);

  // ===== شريط الإرشاد =====
  const openMatches = (currentRound?.matches || []).filter((m) => !m.winner);
  const myVotedCount = openMatches.filter(
    (m) => getMyChoice(currentRoundIndex, currentRound.matches.indexOf(m), m)
  ).length;
  const remainingToVote = openMatches.length - myVotedCount;

  return (
    <>
      <style>{AnimCSS}</style>
      <div
        className="bk-root  fixed inset-0 z-[900] flex flex-col overflow-hidden"
        style={{
          color: G.ivory,
          background: `radial-gradient(ellipse at 50% -10%, ${G.bg2} 0%, ${G.bg1} 45%, ${G.bg0} 100%)`,
        }}
      >
        <PitchBackground />

        {/* ===== Header ===== */}
        <header
          className="relative z-10 flex items-center justify-between px-3 py-2"
          style={{
            background: `linear-gradient(90deg, rgba(4,17,12,0.95), rgba(15,42,30,0.75), rgba(4,17,12,0.95))`,
            backdropFilter: 'blur(18px) saturate(1.3)',
            WebkitBackdropFilter: 'blur(18px) saturate(1.3)',
            borderBottom: `1px solid rgba(${G.goldRgb},0.30)`,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl sm:text-2xl" style={{ filter: `drop-shadow(0 0 8px rgba(${G.goldRgb},0.7))` }}>
              🏆
            </span>
            <h1
              className="bk-display text-2xl sm:text-3xl whitespace-nowrap leading-none"
              style={{
                background: GOLD_TEXT,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
              }}
            >
              دور الـ 16
            </h1>
            {hasMatches && !isFinished && (
              <span
                className="hidden sm:inline text-[10px] px-2.5 py-0.5 rounded-full font-black"
                style={{
                  background: `rgba(${G.goldRgb},0.14)`,
                  color: G.gold,
                  border: `1px solid rgba(${G.goldRgb},0.4)`,
                }}
              >
                {ROUND_NAMES[currentRoundIndex]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && hasMatches && !isFinished && allMatchesVoted && tiedPending.length > 0 && (
              <div
                role="button"
                aria-disabled="true"
                className="relative px-4 h-10 rounded-full font-black text-xs sm:text-sm flex items-center gap-2 select-none cursor-not-allowed"
                style={{
                  background: `rgba(${G.coralRgb},0.14)`,
                  color: G.coral,
                  border: `1.5px dashed rgba(${G.coralRgb},0.7)`,
                }}
              >
                ⚖️ احسم {tiedPending.length} تعادل الأول
              </div>
            )}
            {isAdmin && hasMatches && !isFinished && allMatchesVoted && tiedPending.length === 0 && (
              <button
                onClick={nextRound}
                className="relative px-4 h-10 rounded-full font-black text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-[1.05]"
                style={{
                  background: currentRoundIndex === 3
                    ? `linear-gradient(180deg, #FFD27A, ${G.gold} 60%, #E8A52E)`
                    : `linear-gradient(180deg, #7BFAC2, ${G.mint})`,
                  color: G.bg0,
                  boxShadow: currentRoundIndex === 3
                    ? `0 8px 26px -6px rgba(${G.goldRgb},0.7), inset 0 1px 1px rgba(255,255,255,0.45)`
                    : `0 8px 24px -8px rgba(${G.mintRgb},0.7), inset 0 1px 1px rgba(255,255,255,0.45)`,
                  animation: currentRoundIndex === 3 ? 'bkPulseGlow 2s ease-in-out infinite' : 'none',
                }}
              >
                {currentRoundIndex === 3 ? (
                  <>
                    <FaCrown size={14} /> 🏆 أعلن الفائز
                  </>
                ) : (
                  <>
                    <FaArrowLeft className="rotate-180" /> الدور التالي
                  </>
                )}
              </button>
            )}
            {isAdmin && hasMatches && (
              <button
                onClick={resetBracket}
                title="إعادة تعيين"
                className="relative w-9 h-9 flex items-center justify-center rounded-full transition-all hover:scale-105"
                style={{
                  background: `rgba(${G.goldRgb},0.16)`,
                  border: `1.5px solid rgba(${G.goldRgb},0.55)`,
                  color: G.gold,
                }}
              >
                <FaRedo size={13} />
              </button>
            )}
            <button
              onClick={onExit}
              title="خروج"
              className="relative w-9 h-9 flex items-center justify-center rounded-full transition-all hover:scale-105"
              style={{
                background: `rgba(${G.coralRgb},0.16)`,
                border: `1.5px solid rgba(${G.coralRgb},0.55)`,
                color: G.coral,
              }}
            >
              <FaSignOutAlt size={13} />
            </button>
          </div>
        </header>

        {/* ===== إرشاد التصويت ===== */}
        {hasMatches && !isFinished && (
          <div
            className="relative z-10 px-3 py-1.5 text-center text-[11px] sm:text-xs font-black flex items-center justify-center gap-2"
            style={{
              background:
                remainingToVote > 0
                  ? `linear-gradient(90deg, rgba(${G.goldRgb},0.0), rgba(${G.goldRgb},0.16), rgba(${G.goldRgb},0.0))`
                  : tiedPending.length > 0
                    ? `linear-gradient(90deg, rgba(${G.coralRgb},0.0), rgba(${G.coralRgb},0.14), rgba(${G.coralRgb},0.0))`
                    : `linear-gradient(90deg, rgba(${G.mintRgb},0.0), rgba(${G.mintRgb},0.12), rgba(${G.mintRgb},0.0))`,
              color: remainingToVote > 0 ? G.gold : tiedPending.length > 0 ? G.coral : G.mint,
            }}
          >
            {remainingToVote > 0 ? (
              <>
                <span style={{ display: 'inline-block', animation: 'bkPoint 1s ease-in-out infinite' }}>👆</span>
                اضغط على اسم الفريق اللي عايزه يكمل في كل ماتش مضيء بالدهبي
                <span style={{ color: `rgba(${G.ivoryRgb},0.7)` }}>· باقي {remainingToVote} بدون صوت</span>
              </>
            ) : tiedPending.length > 0 ? (
              <>⚖️ فيه {tiedPending.length} تعادل — الهوست هيحسمه بالقرعة أو بقراره</>
            ) : (
              <>✓ صوّتّ في كل الماتشات — تقدر تغيّر صوتك بالضغط على الفريق التاني لحد ما الهوست ينقل للدور التالي</>
            )}
          </div>
        )}

        {/* ===== Main ===== */}
        <main className="relative z-10 flex-1 overflow-auto p-3 sm:p-5 bracket-scroll">

          {isFinished && winner ? (
            <WinnerScreen winner={winner} isAdmin={isAdmin} onReset={resetBracket} />
          ) : !hasMatches ? (
            <div className="flex-1 flex items-center justify-center h-full">
              <InputsSection
                inputs={inputs}
                onInputChange={handleInputChange}
                onRandomize={randomize}
                isAdmin={isAdmin}
              />
            </div>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-stretch gap-2 sm:gap-4"
                style={{ minWidth: '1100px', paddingTop: 40, paddingBottom: 20 }}
              >
                {rounds.map((round, ri) => (
                  <RoundColumn
                    key={ri}
                    round={round}
                    roundIndex={ri}
                    currentRoundIndex={currentRoundIndex}
                    getMyChoice={getMyChoice}
                    isMatchTied={isMatchTied}
                    isAdmin={isAdmin}
                    onVote={vote}
                    onBreakTie={breakTie}
                  />
                ))}

                {/* Winner column */}
                <div className="flex flex-col min-w-[180px] flex-1">
                  <div className="text-center mb-3 shrink-0" style={{ height: 30 }}>
                    <div
                      className="inline-block px-3.5 py-1 rounded-full text-[10px] font-black tracking-wider"
                      style={{
                        background: isFinished ? `rgba(${G.goldRgb},0.22)` : 'rgba(255,255,255,0.04)',
                        color: isFinished ? G.gold : G.sage,
                        border: isFinished
                          ? `1px solid rgba(${G.goldRgb},0.6)`
                          : '1px solid rgba(255,255,255,0.07)',
                      }}
                    >
                      👑 البطل
                    </div>
                  </div>

                  <div className="relative" style={{ height: BRACKET_TOTAL_H }}>
                    <div
                      className="absolute left-0 right-0 flex flex-col items-center justify-center"
                      style={{ top: BRACKET_TOTAL_H / 2 - 70, height: 140 }}
                    >
                      {isFinished && winner ? (
                        <motion.div
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 180, delay: 0.2 }}
                          className="text-center"
                        >
                          <div className="text-6xl mb-2" style={{ animation: 'bkCrownDrop 0.7s ease-out both' }}>
                            👑
                          </div>
                          <p
                            className="bk-display text-3xl"
                            style={{
                              background: GOLD_TEXT,
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                              backgroundClip: 'text',
                            }}
                          >
                            {winner}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="text-5xl opacity-30">❓</div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* ===== Footer ===== */}
        {hasMatches && !isFinished && (
          <footer
            className="relative z-10 px-4 py-2 text-center text-[10px] sm:text-xs"
            style={{
              background: 'linear-gradient(0deg, rgba(4,17,12,0.92), rgba(4,17,12,0.4))',
              borderTop: `1px solid rgba(${G.ivoryRgb},0.14)`,
              color: `rgba(${G.ivoryRgb},0.6)`,
            }}
          >
            {tiedPending.length > 0
              ? (isAdmin
                  ? '⚖️ فيه تعادل — احسمه من الكارت (قرعة أو اختيارك) وبعدها كمّل'
                  : '⚖️ فيه تعادل — في انتظار حسم الهوست...')
              : allMatchesVoted
                ? (isAdmin
                    ? '✅ كل التصويتات خلصت — اضغط على الزر الأخضر'
                    : 'في انتظار الهوست للانتقال للدور التالي...')
                : `في انتظار التصويت على كل مباريات ${ROUND_NAMES[currentRoundIndex]}...`}
          </footer>
        )}
      </div>
    </>
  );
};

export default BracketRound;