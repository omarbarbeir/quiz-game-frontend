// components/FootballAuctionRound.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFutbol, FaCheck, FaClock, FaUserSecret, FaTrophy, FaMoneyBillWave, FaTimes, FaUser, FaBolt, FaShieldAlt, FaChevronDown, FaSearch } from 'react-icons/fa';

import { defaultLogo, teams } from '../data/footballTeamsData';

const C = {
  bg: '#0B0B0F',
  panel: '#14151A',
  teal: '#14B8A6',
  gold: '#F5B942',
  red: '#FF3B3B',
  cream: '#F3EAD7',
  pitch: '#062012',
};

const uiFont = "'Inter', sans-serif";

const MUSIC_TRACKS = Array.from({ length: 9 }, (_, i) => `/music/track${i + 1}.opus`);

function TeamLogoSelector({ selectedLogo, onSelect, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredTeams = teams.filter(t => t.name.includes(search));
  const selectedTeam = teams.find(t => t.logo === selectedLogo);

  return (
    <div className="w-full relative" ref={wrapperRef}>
      <div 
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full bg-white/5 text-white text-sm text-center px-4 py-3 rounded-xl outline-none border border-white/10 transition-all flex items-center justify-between ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-[#14B8A6]'}`}
      >
        <span className="flex-1 truncate text-right pr-2">
          {selectedTeam ? selectedTeam.name : (selectedLogo === defaultLogo ? 'شعار افتراضي' : 'اختر شعار النادي')}
        </span>
        <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center bg-white/10 rounded-full">
          {selectedLogo ? (
            <img src={selectedLogo} alt="Logo" referrerPolicy="no-referrer" className="w-4 h-4 object-contain" />
          ) : null}
        </div>
        <FaChevronDown className={`text-white/50 transition-transform mr-2 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#14151A] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-2 border-b border-white/10 relative">
              <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input 
                type="text" 
                placeholder="ابحث عن نادي..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#0B0B0F] text-white text-sm pr-10 pl-4 py-2 rounded-lg outline-none focus:border-[#14B8A6] border border-transparent transition-all"
              />
            </div>
            <div className="max-h-48 overflow-y-auto mazad-kora-scroll">
              <div 
                onClick={() => { onSelect(defaultLogo); setIsOpen(false); setSearch(''); }}
                className="flex items-center gap-3 p-3 hover:bg-white/5 cursor-pointer transition-colors"
              >
                <img src={defaultLogo} alt="Default" referrerPolicy="no-referrer" className="w-8 h-8 object-contain" />
                <span className="text-white text-sm">شعار افتراضي</span>
              </div>
              {filteredTeams.map((team) => (
                <div 
                  key={team.name}
                  onClick={() => { onSelect(team.logo); setIsOpen(false); setSearch(''); }}
                  className="flex items-center gap-3 p-3 hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <img src={team.logo} alt={team.name} referrerPolicy="no-referrer" className="w-8 h-8 object-contain" />
                  <span className="text-white text-sm">{team.name}</span>
                </div>
              ))}
              {filteredTeams.length === 0 && (
                <div className="p-4 text-center text-white/50 text-sm">مفيش نتائج مطابقة</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const SHIELD = 'M120 8C154 11 188 18 210 26C218 29 224 38 225 56L229 194C230 242 202 282 154 303C142 309 131 313 120 315C109 313 98 309 86 303C38 282 10 242 11 194L15 56C16 38 22 29 30 26C52 18 86 11 120 8Z';

// كارت FUT كله SVG، فالخط بيصغر ويكبر مع الشاشة
function FutCard({ player, color, type = 'front', label, canAdd }) {
  const front = type === 'front';
  const name = player?.name || '';
  return (
    <svg viewBox="0 0 240 326" className="w-full h-auto block" style={{ filter: 'drop-shadow(0 8px 8px rgba(0,0,0,.7))' }}>
      <defs>
        <linearGradient id="faGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fef08a" />
          <stop offset=".5" stopColor="#d4a017" />
          <stop offset="1" stopColor="#854d0e" />
        </linearGradient>
      </defs>
      <path d={SHIELD}
        fill={front ? 'url(#faGold)' : type === 'back' ? '#14151A' : 'rgba(0,0,0,.55)'}
        stroke={front ? '#fde047' : '#14B8A6'} strokeWidth="6"
        strokeDasharray={type === 'empty' ? '14 10' : undefined} />

      {front && (
        <>
          {player.image ? (
            <image href={player.image} x="35" y="35" width="170" height="165" preserveAspectRatio="xMidYMax meet" />
          ) : (
            <g fill={color || '#78350f'} opacity=".75">
              <circle cx="120" cy="105" r="38" />
              <path d="M52 200c0-70 136-70 136 0Z" />
            </g>
          )}
          {player.rating && <text x="48" y="70" textAnchor="middle" fontSize="36" fontWeight="900" fill="#1c0f04">{player.rating}</text>}
          <rect x="25" y="200" width="190" height="5" fill={color || '#78350f'} />
          <text x="120" y="244" textAnchor="middle" fontSize="34" fontWeight="900" fill="#1c0f04"
            {...(name.length > 11 ? { textLength: 188, lengthAdjust: 'spacingAndGlyphs' } : {})}>
            {name}
          </text>
          <text x="120" y="284" textAnchor="middle" fontSize="28" fontWeight="900" fill="#451a03">{player.position}</text>
        </>
      )}

      {type === 'back' && <text x="120" y="200" textAnchor="middle" fontSize="120" fontWeight="900" fill="rgba(255,255,255,.2)">?</text>}

      {type === 'empty' && (
        <>
          <text x="120" y="155" textAnchor="middle" fontSize="40" fontWeight="900" fill="#F3EAD7" opacity=".75">{label}</text>
          {canAdd && <text x="120" y="230" textAnchor="middle" fontSize="80" fill="#14B8A6">+</text>}
        </>
      )}
    </svg>
  );
}

// أماكن اللاعيبة: x و y نسبة من الملعب، s حجم العمق
const SPOTS = [
  { id: 'ATT1', label: 'هجوم', x: 68, y: 40, s: 0.90 },
  { id: 'ATT2', label: 'هجوم', x: 32, y: 40, s: 0.90 },
  { id: 'MID1', label: 'وسط', x: 72, y: 59, s: 0.94 },
  { id: 'MID2', label: 'وسط', x: 28, y: 59, s: 0.94 },
  { id: 'DEF1', label: 'دفاع', x: 76, y: 79, s: 1 },
  { id: 'DEF2', label: 'دفاع', x: 24, y: 79, s: 1 },
  { id: 'GK', label: 'حارس', x: 50, y: 88, s: 1.04 },
];

const Pitch = ({ squad, color, logo, onPlace, showDetails, teamId, revealedSlots = [], isAuctioneer = false, onReveal }) => {
  const renderCard = (id, label) => {
    const player = squad?.[id];
    const revealed = revealedSlots.includes(`${teamId}-${id}`);
    const canReveal = isAuctioneer && showDetails && player && !revealed;
    const faceUp = isAuctioneer || revealed;

    return (
      <div
        onClick={() => { if (canReveal) onReveal?.(teamId, id); else if (!player) onPlace?.(id); }}
        className={`relative w-full ${canReveal || (!player && onPlace) ? 'cursor-pointer active:scale-95 transition-transform' : ''}`}
      >
        {!player ? (
          <FutCard type="empty" label={label} canAdd={!!onPlace} />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={faceUp ? 'front' : 'back'}
              initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} exit={{ rotateY: -90 }}
              transition={{ duration: 0.25 }}>
              <FutCard type={faceUp ? 'front' : 'back'} player={player} color={color} />
            </motion.div>
          </AnimatePresence>
        )}
        {isAuctioneer && showDetails && player && (
          <span className={`absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-black whitespace-nowrap text-[#0B0B0F] ${revealed ? 'bg-[#14B8A6]' : 'bg-[#F5B942]'}`}>
            {revealed ? 'تم ✓' : 'اقلب'}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-[460px] mx-auto py-3">
      <div className="w-[19%] mx-auto relative z-10 translate-y-[190px] translate-x-[190px]">{renderCard('COACH', 'مدرب')}</div>

      <div className="relative w-full" style={{ aspectRatio: '3 / 4.6' }}>
        {/* أرضية الملعب المايلة */}
        <div className="absolute inset-x-0 bottom-0 top-[4%] rounded-2xl overflow-hidden pointer-events-none"
          style={{
            transform: 'perspective(900px) rotateX(32deg)',
            transformOrigin: 'bottom center',
            background: 'repeating-linear-gradient(0deg,#146c37 0 10%,#105c2e 10% 20%)',
            boxShadow: '0 0 40px 8px rgba(20,184,166,.35), inset 0 0 60px rgba(0,0,0,.55)',
          }}>
          {logo && <img src={logo} alt="" referrerPolicy="no-referrer" className="absolute inset-0 m-auto w-1/2 opacity-30" />}
          <div className="absolute inset-3 border-2 border-white/40" />
          <div className="absolute inset-x-3 top-1/2 h-0.5 bg-white/40" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[30%] aspect-square rounded-full border-2 border-white/40" />
          <div className="absolute top-3 left-1/4 w-1/2 h-[14%] border-2 border-t-0 border-white/40" />
          <div className="absolute bottom-3 left-1/4 w-1/2 h-[14%] border-2 border-b-0 border-white/40" />
        </div>

        {/* الكروت واقفة فوق الملعب */}
        {SPOTS.map((p) => (
          <div key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${21 * p.s}%`, zIndex: Math.round(p.y) }}>
            <div className="absolute -bottom-1 inset-x-1 h-3 rounded-full bg-black/60 blur-sm" />
            {renderCard(p.id, p.label)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default function FootballAuctionRound({ socket, roomCode, players, playerId, isAdmin, onLeaveRoom }) {
  const [state, setState] = useState(null);
  const [bidInput, setBidInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const initEmitted = useRef(false);
  const errorTimeoutRef = useRef(null);

  const isBidderA = state?.bidders?.A?.id === playerId;
  const isBidderB = state?.bidders?.B?.id === playerId;
  const myTeamId = isBidderA ? 'A' : isBidderB ? 'B' : null;
  const myTeam = myTeamId ? state?.bidders?.[myTeamId] : null;
  const isAuctioneer = state?.auctioneerId === playerId;

  // ✅ دالة مركزية لعرض الخطأ مع timeout
  const showError = (message) => {
    setErrorMsg(message);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => {
      setErrorMsg('');
      errorTimeoutRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    const onState = (s) => setState(s);;
    const onError = (e) => showError(e.message);
    socket.on('football_auction_state', onState);
    socket.on('fa_error', onError);
    if (isAdmin && !initEmitted.current) {
      socket.emit('fa_init', { roomCode });
      initEmitted.current = true;
    }
    return () => {
      socket.off('football_auction_state', onState);
      socket.off('fa_error', onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, isAdmin, roomCode]);

  useEffect(() => {
    if (state?.phase === 'bidding' && state?.musicPlaying && !isAuctioneer) {
      const randomTrack = MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];
      const audio = new Audio(randomTrack);
      audio.loop = true;
      audio.volume = 0.4;
      audio.play().catch(() => {});
      return () => { audio.pause(); audio.currentTime = 0; };
    }
  }, [state?.phase, state?.musicPlaying, isAuctioneer]);

  // ✅ تصفير الـ bidInput والـ errorMsg عند بداية جولة جديدة أو اختيار لاعب جديد
  useEffect(() => {
    if (state?.phase === 'selecting' || state?.phase === 'free_assign') {
      setBidInput('');
      setErrorMsg('');
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
        errorTimeoutRef.current = null;
      }
    }
  }, [state?.phase]);

  // ✅ تصفير الـ errorMsg و الـ bidInput عند تغيير اللاعب الحالي
  useEffect(() => {
    setBidInput('');
  }, [state?.currentPlayer?.id]);

  // ✅ تنظيف الـ timeout عند unmount
  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    };
  }, []);

  if (!state) return <div className="fixed inset-0 bg-[#0B0B0F] flex items-center justify-center text-[#14B8A6] font-bold">جاري التحميل...</div>;

  const revealedSlots = state.revealedKeys || [];

  const handleRevealSlot = (teamId, slotId) => {
    if (!isAuctioneer || state.scoresRevealed) return;
    const key = `${teamId}-${slotId}`;
    if (revealedSlots.includes(key)) return;
    socket.emit('fa_reveal_slot', { roomCode, teamId, slotId });
  };

  return (
    <div className="fixed inset-0   z-40 flex flex-col  bg-[#0B0B0F] text-[#F3EAD7] overflow-hidden" style={{ fontFamily: uiFont, direction: 'rtl' }}>
      <div className="absolute  inset-0 flex items-center justify-center pointer-events-none z-0 ">
        <FaFutbol className="text-[80vw] md:text-[50vw] text-white/[0.02] drop-shadow-2xl" />
      </div>

      <button onClick={onLeaveRoom} className="fixed top-4 right-4 z-[999] flex items-center gap-1 text-[#FF3B3B] hover:text-white transition-colors text-sm font-bold px-4 py-2 bg-[#14151A]/80 rounded-xl backdrop-blur-md shadow-lg">
        <FaTimes /> خروج
      </button>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            key={errorMsg}
            initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-[#FF3B3B] text-white px-8 py-3 rounded-xl text-sm font-bold shadow-[0_10px_30px_rgba(255,59,59,0.4)]"
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex-1 overflow-y-auto pb-10 pt-16 mazad-kora-scroll">
        {state.phase === 'setup' && state.bidders && (
          <div className="max-w-5xl mx-auto p-4 flex flex-col items-center justify-center min-h-[85vh]">
            <h2 className="text-3xl md:text-4xl font-black mb-10 text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#14B8A6]">تجهيز الفرق</h2>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-20 w-full relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#14151A] to-[#0B0B0F] rounded-full border-2 border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                <span className="text-3xl font-black text-[#F5B942] italic drop-shadow-[0_0_10px_rgba(245,185,66,0.5)]">VS</span>
              </div>

              {['A', 'B'].map(tid => {
                const isMine = myTeamId === tid;
                const team = state.bidders[tid];
                return (
                  <div key={tid} className={`relative flex flex-col items-center w-full max-w-sm p-6 md:p-8 rounded-[2rem] transition-all duration-300 ${isMine ? 'bg-gradient-to-b from-[#14151A] to-[#0B0B0F] border border-[#14B8A6]/50 shadow-[0_0_40px_rgba(20,184,166,0.15)]' : 'bg-[#14151A]/50 border border-white/5 opacity-50 grayscale'}`}>
                    {team.isReady && <div className="absolute top-4 right-4 bg-[#14B8A6] text-[#0B0B0F] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg"><FaCheck /> مستعد</div>}

                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full mb-6 border-4 border-[#0B0B0F] shadow-[0_10px_20px_rgba(0,0,0,0.5)] relative flex items-center justify-center overflow-hidden bg-white/5" style={{ background: team.logo ? 'transparent' : team.color }}>
                      {team.logo ? (
                        <img 
                          key={team.logo}
                          src={team.logo} 
                          referrerPolicy="no-referrer" 
                          className="w-full h-full object-contain p-2" 
                          onLoad={(e) => { e.target.style.display = 'block'; e.target.nextSibling.style.display = 'none'; }}
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} 
                        />
                      ) : null}
                      <FaShieldAlt className="text-white/50 text-4xl hidden" />
                    </div>

                    <div className="w-full relative group mb-4">
                      <input type="text" value={team.teamName} disabled={!isMine || team.isReady} onChange={(e) => socket.emit('fa_setup_team', { roomCode, teamId: tid, name: e.target.value })}
                        className="w-full bg-transparent text-white text-center font-black text-xl md:text-2xl py-2 outline-none border-b-2 border-white/10 focus:border-[#14B8A6] transition-all placeholder-white/20 disabled:opacity-50" 
                        placeholder="اكتب اسم الفريق" />
                      {isMine && !team.isReady && <div className="absolute bottom-0 left-0 h-0.5 bg-[#14B8A6] w-0 group-focus-within:w-full transition-all duration-300" />}
                    </div>

                    {isMine && !team.isReady && (
                      <div className="w-full relative mb-6">
                        <TeamLogoSelector 
                          selectedLogo={team.logo} 
                          onSelect={(logo) => socket.emit('fa_setup_team', { roomCode, teamId: tid, logo })} 
                          disabled={team.isReady}
                        />
                      </div>
                    )}

                    {isMine && !team.isReady && (
                      <div className="flex gap-3 md:gap-4 flex-wrap justify-center mb-6">
                        {state.palette.map(c => (
                          <button key={c} onClick={() => socket.emit('fa_setup_team', { roomCode, teamId: tid, color: c })} 
                            className={`w-7 h-7 md:w-8 md:h-8 rounded-full transition-all duration-300 hover:scale-125 ${team.color === c ? 'border-[3px] border-white scale-125 shadow-[0_0_15px_white]' : 'border-2 border-transparent opacity-60 hover:opacity-100'}`} style={{ background: c }} />
                        ))}
                      </div>
                    )}

                    {isMine && !team.isReady && (
                      <button 
                        onClick={() => socket.emit('fa_ready_team', { roomCode, teamId: tid })}
                        disabled={!team.teamName.trim()}
                        className={`w-full py-3 rounded-xl font-black text-sm transition-all ${
                          team.teamName.trim() 
                            ? 'bg-[#14B8A6] text-[#0B0B0F] shadow-[0_5px_20px_rgba(20,184,166,0.4)] hover:scale-105 cursor-pointer' 
                            : 'bg-[#2A2B30] text-[#5A606B] cursor-not-allowed border border-white/5'
                        }`}
                      >
                        مستعد
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {isAdmin && (
              <button 
                onClick={() => socket.emit('fa_start_game', { roomCode })} 
                disabled={!state.bidders.A.isReady || !state.bidders.B.isReady}
                className={`mt-10 py-4 px-16 rounded-2xl text-lg md:text-xl font-black transition-all ${
                  state.bidders.A.isReady && state.bidders.B.isReady
                    ? 'bg-gradient-to-r from-[#14B8A6] to-[#0F766E] text-[#0B0B0F] shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:scale-105'
                    : 'bg-[#14151A] text-[#5A606B] cursor-not-allowed border border-white/5'
                }`}
              >
                {state.bidders.A.isReady && state.bidders.B.isReady ? 'ابدأ المزاد' : 'في انتظار استعداد اللاعبين...'}
              </button>
            )}
          </div>
        )}

        {state.phase === 'selecting' && (
          <div className="max-w-5xl mx-auto p-4 flex flex-col items-center">
            {isAuctioneer ? (
              <>
                <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#14B8A6] mb-6 text-center">اختر لاعب للمزايدة</h2>
                <p className="text-[#F3EAD7]/60 text-sm mb-6 text-center">اضغط على أي اسم عشان يبدأ المزاد عليه</p>

                <button
                  onClick={() => socket.emit('fa_toggle_music', { roomCode, playing: !state.musicPlaying })}
                  className={`w-full max-w-md py-3 rounded-xl font-black text-sm transition-all mb-6 ${
                    state.musicPlaying
                      ? 'bg-[#F5B942] text-[#0B0B0F] shadow-[0_0_20px_rgba(245,185,66,0.4)]'
                      : 'bg-[#14151A] text-white border border-white/10 hover:border-[#F5B942]'
                  }`}
                >
                  {state.musicPlaying ? '🔊 إيقاف الموسيقى' : '🎵 تشغيل الموسيقى'}
                </button>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-4xl">
                  {state.pool?.map((p, idx) => (
                    <motion.button
                      key={p.id || idx}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => socket.emit('fa_select_player', { roomCode, playerId: p.id })}
                      className="p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all bg-[#14151A] border-white/10 hover:border-[#F5B942] hover:shadow-[0_0_20px_rgba(245,185,66,0.2)]"
                    >
                      <span className="text-base md:text-lg font-black text-white text-center leading-tight">{p.name}</span>
                      <span className="px-2 py-0.5 rounded bg-[#F5B942] text-[#0B0B0F] text-[10px] font-black">{p.position}</span>
                      {p.rating && <span className="text-[10px] text-[#F3EAD7]/50 font-bold">⭐ {p.rating}</span>}
                    </motion.button>
                  ))}
                </div>

                <button 
                  onClick={() => socket.emit('fa_reveal_plans', { roomCode })}
                  className="mt-8 px-8 py-3 rounded-xl font-black text-sm border border-[#FF3B3B]/50 text-[#FF3B3B] hover:bg-[#FF3B3B]/10 transition-all"
                >
                  إنهاء الجولة / كشف الخطط
                </button>
              </>
            ) : (
              <div className="text-center mt-20">
                <div className="w-20 h-20 border-4 border-t-[#14B8A6] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <h2 className="text-2xl font-black text-white mb-2">الدلال بيختار لاعب...</h2>
                <p className="text-[#F3EAD7]/50">استعد للمزايدة!</p>
              </div>
            )}
          </div>
        )}

        {state.phase === 'free_assign' && state.bidders && (
          <div className="max-w-3xl mx-auto p-4 flex flex-col items-center min-h-[70vh] justify-center">
            {isAuctioneer ? (
              <>
                <div className="bg-[#14151A] p-6 rounded-3xl border border-[#F5B942]/40 text-center mb-8 w-full max-w-md">
                  <p className="text-[#F3EAD7]/60 text-xs font-bold mb-2">اللاعب الحالي</p>
                  <h2 className="text-3xl font-black text-white mb-2">{state.currentPlayer?.name}</h2>
                  <span className="px-4 py-1.5 rounded-lg bg-[#F5B942] text-[#0B0B0F] font-black text-sm">
                    {state.currentPlayer?.position}
                  </span>
                </div>

                <h3 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#14B8A6] mb-2 text-center">
                  مين هياخد اللاعب؟
                </h3>
                <p className="text-[#F3EAD7]/60 text-sm mb-6 text-center">
                  اضغط على اسم الفريق اللي هياخد اللاعب
                </p>

                <div className="flex flex-col md:flex-row gap-4 w-full max-w-2xl">
                  {['A', 'B'].map(tid => {
                    const team = state.bidders[tid];
                    const full = Object.keys(team.squad || {}).length >= 8;
                    return (
                      <motion.button
                        key={tid}
                        disabled={full}
                        whileHover={full ? {} : { scale: 1.03 }}
                        whileTap={full ? {} : { scale: 0.97 }}
                        onClick={() => socket.emit('fa_assign_free_player', { roomCode, teamId: tid })}
                        className={`flex-1 p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${
                          full
                            ? 'bg-[#14151A]/50 border-white/5 opacity-40 cursor-not-allowed'
                            : 'bg-gradient-to-br from-[#1A1C23] to-[#0B0B0F] border-[#14B8A6]/50 hover:border-[#14B8A6] hover:shadow-[0_0_30px_rgba(20,184,166,0.2)] cursor-pointer'
                        }`}
                      >
                        {team.logo && (
                          <img src={team.logo} alt={team.teamName} referrerPolicy="no-referrer" className="w-16 h-16 object-contain" />
                        )}
                        <span className="text-xl md:text-2xl font-black text-white text-center">{team.teamName}</span>
                        <span className="text-xs font-bold text-[#F3EAD7]/60">
                          ميزانية: {team.budget} مليون
                        </span>
                        {full && <span className="text-xs text-red-400 font-bold">الفريق مكتمل</span>}
                      </motion.button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="w-20 h-20 border-4 border-t-[#F5B942] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <h2 className="text-2xl font-black text-white mb-2">الدلال بيوزع اللاعب...</h2>
                <p className="text-[#F3EAD7]/60">استنى شوية...</p>
              </div>
            )}
          </div>
        )}

        {(state.phase === 'bidding' || state.phase === 'placing' || state.phase === 'next_ready' || state.phase === 'reveal_bids' || state.phase === 'auctioneer_placing') && (
          <div className={`max-w-7xl mx-auto p-4 flex min-h-[85vh] ${isAuctioneer || state.phase === 'auctioneer_placing' ? 'flex-col items-center justify-center' : 'flex-col md:flex-row gap-8 md:gap-12 items-center'}`}>

            {state.phase === 'auctioneer_placing' && state.bidders && (
              <div className="w-full max-w-4xl flex flex-col items-center">
                {isAuctioneer ? (
                  <>
                    <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#14B8A6] mb-3 text-center">
                      احط اللاعب في فريق {state.bidders[state.auctioneerPlacesFor]?.teamName}
                    </h2>
                    <p className="text-[#F3EAD7]/60 text-sm mb-6 text-center">اضغط على أي مكان فاضي في الملعب</p>
                    <Pitch
                      squad={state.bidders[state.auctioneerPlacesFor]?.squad}
                      color={state.bidders[state.auctioneerPlacesFor]?.color}
                      logo={state.bidders[state.auctioneerPlacesFor]?.logo}
                      teamId={state.auctioneerPlacesFor}
                      onPlace={(slot) => socket.emit('fa_auctioneer_place_player', { roomCode, slot })}
                      showDetails={false}
                      isAuctioneer={false}
                    />
                  </>
                ) : myTeamId === state.auctioneerPlacesFor ? (
                  <div className="text-center">
                    <div className="w-20 h-20 border-4 border-t-[#14B8A6] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-6"></div>
                    <h2 className="text-2xl font-black text-[#14B8A6] mb-2">الدلال بيحط اللاعب في فريقك!</h2>
                    <p className="text-[#F3EAD7]/60">استنى شوية...</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-20 h-20 border-4 border-t-[#F5B942] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-6"></div>
                    <h2 className="text-2xl font-black text-[#F5B942] mb-2">الدلال بيحط اللاعب في الفريق التاني...</h2>
                    <p className="text-[#F3EAD7]/60">استنى شوية...</p>
                  </div>
                )}
              </div>
            )}

            {state.phase !== 'auctioneer_placing' && (
            <>
            <div className={`flex flex-col justify-center items-center ${isAuctioneer ? 'w-full max-w-md' : 'w-full md:w-1/2 order-1 md:order-2'}`}>
              <div className="w-full space-y-4 md:space-y-6 flex flex-col items-center">

                {isAuctioneer && (
                   <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#14B8A6] mb-2 text-center">مزاد الكورة</h2>
                )}


                {state.phase === 'bidding' && isAuctioneer && (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center justify-center w-full">
                    <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 flex flex-col items-center justify-center bg-gradient-to-br from-[#1A1C23] to-[#0B0B0F] mt-4">
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14B8A6]/10 to-transparent opacity-50" />
                      <div className="w-full h-full relative z-10 flex flex-col items-center justify-center px-6 gap-6">
                        <FaUser className="text-7xl text-white/10" />
                        <span className="text-2xl md:text-3xl font-black text-white text-center leading-tight" style={{ textShadow: '0 4px 12px rgba(0,0,0,0.9)' }}>
                          {state.currentPlayer?.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center mt-4 bg-[#14151A] p-4 rounded-2xl w-full max-w-[320px] border border-white/5">
                      <div className="flex items-center justify-center w-full mb-2 px-2">
                        <span className="text-base md:text-lg font-black text-[#0B0B0F] bg-[#F5B942] px-4 py-1.5 rounded-lg">
                          {state.currentPlayer?.position}
                        </span>
                      </div>
                      <div className="w-full h-px bg-white/10 my-2" />
                      <p className="text-[#14B8A6] font-bold text-xs md:text-sm">اقرأ الاسم بصوت عالي</p>
                    </div>

                    <div className="flex flex-col gap-3 w-full mt-6">
                      <button onClick={() => socket.emit('fa_confirm_winner', { roomCode })} disabled={state.bids?.A === null && state.bids?.B === null && !state.passed?.A && !state.passed?.B}
                        className="w-full bg-[#14B8A6] text-[#0B0B0F] font-black py-3 md:py-4 rounded-xl text-base md:text-lg disabled:opacity-30 transition-all shadow-[0_4px_20px_rgba(20,184,166,0.4)]">كشف المزايدات</button>
                      <button onClick={() => socket.emit('fa_reveal_plans', { roomCode })} className="w-full border border-[#FF3B3B]/50 text-[#FF3B3B] font-bold py-2 md:py-3 rounded-xl hover:bg-[#FF3B3B]/10 transition-all text-sm">إنهاء الجولة / كشف الخطط</button>
                    </div>
                  </motion.div>
                )}

                {state.phase === 'bidding' && myTeamId && myTeam && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 md:space-y-6 w-full max-w-md">
                    <div className="bg-[#14151A] p-6 md:p-8 rounded-3xl border border-white/5 text-center shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#F5B942] to-transparent opacity-50" />
                      <p className="text-[#F3EAD7]/60 font-bold mb-2 text-xs md:text-sm tracking-wider">ميزانيتك الحالية</p>
                      <p className="text-5xl md:text-6xl font-black text-[#F5B942] flex items-center justify-center gap-3 drop-shadow-[0_0_15px_rgba(245,185,66,0.3)]">
                        {myTeam.budget} <span className="text-xl md:text-2xl text-[#F3EAD7]/50">مليون</span>
                      </p>
                    </div>

                    {state.bids?.[myTeamId] !== null ? (
                      <div className="bg-[#14B8A6]/5 border border-[#14B8A6]/30 text-[#14B8A6] font-bold flex flex-col items-center justify-center gap-4 text-xl md:text-2xl py-10 md:py-12 rounded-3xl">
                        <div className="w-14 h-14 md:w-16 md:h-16 bg-[#14B8A6]/20 rounded-full flex items-center justify-center"><FaCheck className="text-2xl md:text-3xl" /></div>
                        <span>تم إرسال مزايدتك ({state.bids?.[myTeamId]} مليون)</span>
                        <span className="text-xs md:text-sm text-[#F3EAD7]/40 animate-pulse font-normal">في انتظار الخصم...</span>
                      </div>
                    ) : (
                      <div className="bg-[#14151A] p-6 md:p-8 rounded-3xl border border-white/5 shadow-xl">
                        <label className="block text-xs md:text-sm font-bold text-[#F3EAD7]/60 mb-3 md:mb-4 tracking-wider">مبلغ المزايدة</label>
                        <div className="relative mb-4 md:mb-6">
                          <input type="number" value={bidInput} onChange={(e) => setBidInput(e.target.value)} placeholder="0"
                            className="w-full bg-[#0B0B0F] text-white text-center text-4xl md:text-5xl font-black py-4 md:py-6 rounded-2xl outline-none border-2 border-white/5 focus:border-[#14B8A6] transition-all placeholder-white/10" />
                          <FaMoneyBillWave className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-[#F5B942] text-2xl md:text-3xl opacity-50" />
                        </div>
                        <button
                          onClick={() => {
                            const a = parseInt(bidInput);
                            if (isNaN(a) || a < 0) return showError('اكتب مبلغ صحيح');
                            if (a > myTeam.budget) return showError('المبلغ أكبر من ميزانيتك!');
                            socket.emit('fa_submit_bid', { roomCode, teamId: myTeamId, amount: a });
                          }}
                          className="w-full bg-gradient-to-r from-[#14B8A6] to-[#0F766E] text-[#0B0B0F] font-black py-4 md:py-5 rounded-xl text-lg md:text-xl hover:opacity-90 shadow-[0_10px_20px_rgba(20,184,166,0.2)] transition-all">
                          تأكيد المزايدة
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {state.phase === 'reveal_bids' && state.bidders && (
                  <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center w-full">
                     <h2 className="text-3xl md:text-4xl font-black mb-8 md:mb-10 text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#F3EAD7]">المزايدات المكشوفة!</h2>
                     <div className="flex gap-4 md:gap-6 w-full mb-8 md:mb-10">
                       {['A', 'B'].map(tid => {
                         const passed = state.passed?.[tid];
                         const bid = state.bids?.[tid];
                         return (
                           <div key={tid} className={`flex-1 text-center p-4 md:p-8 rounded-3xl border-2 transition-all duration-500 ${passed ? 'bg-[#14151A] border-white/5 opacity-60' : 'bg-[#F5B942]/10 border-[#F5B942] shadow-[0_0_30px_rgba(245,185,66,0.2)]'}`}>
                             <p className="text-[#F3EAD7]/60 mb-2 md:mb-3 font-bold text-xs md:text-sm tracking-wider">{state.bidders[tid].teamName}</p>
                             {passed ? (
                               <p className="text-2xl md:text-3xl font-black text-[#F3EAD7]/40">مش عايز</p>
                             ) : (
                               <p className="text-4xl md:text-5xl font-black text-[#F5B942]">
                                 {bid ?? 0} <span className="text-lg md:text-xl text-[#F3EAD7]/40">م</span>
                               </p>
                             )}
                           </div>
                         );
                       })}
                     </div>
                     {isAuctioneer && <button onClick={() => socket.emit('fa_confirm_winner', { roomCode })} className="bg-[#14B8A6] text-[#0B0B0F] py-3 md:py-4 px-12 md:px-16 rounded-xl font-black text-base md:text-lg shadow-lg hover:scale-105 transition-transform">اعتماد الفائز</button>}
                  </motion.div>
                )}

                {state.phase === 'placing' && myTeamId && myTeam && (
                   <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center w-full">
                     {state.winner === myTeamId ? (
                       <>
                         <div className="bg-[#14B8A6]/10 border border-[#14B8A6]/50 p-6 md:p-8 rounded-3xl mb-6 md:mb-8">
                            <h2 className="text-2xl md:text-3xl font-black text-[#14B8A6] mb-2">أنت كسبت {state.currentPlayer?.position === 'COACH' ? 'المدرب' : 'اللاعب'}!</h2>
                            <p className="text-[#F3EAD7]/80 text-base md:text-lg">بمبلغ <span className="font-black text-[#F5B942]">{state.winningBid}</span> مليون</p>
                         </div>
                         <p className="text-[#F3EAD7] font-bold text-lg md:text-xl mb-4 animate-pulse">اضغط على مكان فاضي في الملعب عشان تحطه</p>
                       </>
                     ) : (
                       <div className="mt-20">
                         <div className="w-16 h-16 md:w-20 md:h-20 border-4 border-t-[#14B8A6] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-6"></div>
                         <p className="text-[#F3EAD7]/50 animate-pulse text-xl md:text-2xl font-bold">الخصم بيكسب المزاد وبيحط اللاعب...</p>
                       </div>
                     )}
                   </motion.div>
                )}

                {state.phase === 'next_ready' && (
                   <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center flex flex-col items-center">
                     <div className="w-20 h-20 md:w-24 md:h-24 bg-[#14B8A6]/10 rounded-full flex items-center justify-center mb-4 md:mb-6 border border-[#14B8A6]/30"><FaCheck className="text-4xl md:text-5xl text-[#14B8A6]" /></div>
                     <h2 className="text-2xl md:text-3xl font-black mb-4 md:mb-6 text-white">تم وضع {state.currentPlayer?.position === 'COACH' ? 'المدرب' : 'اللاعب'}!</h2>
                     {isAuctioneer ? (
                       <button onClick={() => socket.emit('fa_next_card', { roomCode })} className="bg-[#14B8A6] text-[#0B0B0F] py-3 md:py-4 px-10 md:px-12 rounded-xl font-black text-base md:text-lg shadow-lg hover:scale-105 transition-transform mt-2">التالي</button>
                     ) : (
                       <p className="text-[#F3EAD7]/50 font-bold animate-pulse text-base md:text-lg">استنى الدلال يطلع اللي بعده...</p>
                     )}
                   </motion.div>
                )}
              </div>
            </div>

            {!isAuctioneer && myTeamId && myTeam && state.phase !== 'auctioneer_placing' && (
              <div className="w-full md:w-1/2 flex justify-center items-center order-2 md:order-1 mt-6 md:mt-0">
                <Pitch 
                  squad={myTeam.squad} 
                  color={myTeam.color} 
                  logo={myTeam.logo}
                  onPlace={state.phase === 'placing' && state.winner === myTeamId ? (slot) => socket.emit('fa_place_player', { roomCode, teamId: myTeamId, slot }) : null} 
                  showDetails={false}
                  teamId={myTeamId}
                />
              </div>
            )}
            </>
            )}

          </div>
        )}

        {state.phase === 'game_over' && state.bidders && (
           <div className="w-full max-w-6xl mx-auto p-4 py-8 flex flex-col items-center">
             <FaTrophy className="text-6xl md:text-8xl text-[#F5B942] mb-4 drop-shadow-[0_0_30px_rgba(245,185,66,0.4)]" />
             <h2 className="text-3xl md:text-4xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[#F5B942] to-[#F3EAD7]">كشف الخطط</h2>
             
             {isAuctioneer && !state.scoresRevealed ? (
               <p className="mb-6 text-[#F5B942] font-bold text-base md:text-lg animate-pulse text-center">
                 👆 اضغط "اقلب الكارت" فوق أي كارت في الملعبين عشان يلف عند اللاعيبة
               </p>
             ) : !isAuctioneer && !state.scoresRevealed ? (
               <p className="mb-6 text-[#F3EAD7]/60 font-bold text-base md:text-lg animate-pulse text-center">
                 👀 استنى الدلال يقلب الكروت...
               </p>
             ) : (
               <p className="mb-6 text-[#14B8A6] font-black text-lg md:text-xl text-center">
                 ✅ كل الخطط اتكشفت!
               </p>
             )}
             
             <div className="flex flex-col md:flex-row gap-8 md:gap-10 w-full justify-center items-center md:items-start">
                {['A', 'B'].map(tid => {
                  const team = state.bidders[tid];
                  return (
                    <div key={tid} className="flex flex-col items-center flex-1 w-full max-w-md">
                      <div className="bg-[#14151A] px-6 md:px-8 py-3 md:py-4 rounded-2xl mb-4 border border-white/5 w-full text-center shadow-xl relative overflow-hidden">
                        {team.logo && <img src={team.logo} referrerPolicy="no-referrer" className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 opacity-70 object-contain" />}
                        <h3 className="text-xl md:text-2xl font-black mb-1" style={{ color: team.color }}>{team.teamName}</h3>
                        {state.scoresRevealed ? (
                          <motion.p 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 250, damping: 15 }}
                            className="text-2xl md:text-3xl font-black text-white">
                            {team.score} <span className="text-xs md:text-sm text-[#F3EAD7]/50">نقطة</span>
                          </motion.p>
                        ) : (
                          <p className="text-2xl md:text-3xl font-black text-white/20">? ? ?</p>
                        )}
                      </div>
                      <Pitch 
                        squad={team.squad} 
                        color={team.color} 
                        logo={team.logo} 
                        showDetails={true}
                        teamId={tid}
                        revealedSlots={revealedSlots}
                        isAuctioneer={isAuctioneer}
                        onReveal={handleRevealSlot}
                      />
                    </div>
                  )
                })}
             </div>

             {isAdmin && state.scoresRevealed && (
               <div className="flex gap-4 mt-8">
                 <button 
                   onClick={() => socket.emit('fa_next_round', { roomCode, playerId })}
                   className="px-10 py-4 rounded-2xl font-black text-lg shadow-lg bg-gradient-to-r from-[#F5B942] to-[#D97706] text-[#0B0B0F] hover:scale-105 transition-transform"
                 >
                   🔄 جولة أخرى
                 </button>
                 <button 
                   onClick={() => socket.emit('football_auction_soft_exit', { roomCode })}
                   className="px-10 py-4 rounded-2xl font-black text-lg shadow-lg bg-[#14151A] text-white border border-white/10 hover:border-[#F5B942] transition-all"
                 >
                   🔚 إنهاء اللعبة
                 </button>
               </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
}