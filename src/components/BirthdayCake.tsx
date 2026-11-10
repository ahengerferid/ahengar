import React, { useState, useEffect, useRef } from 'react';
import { Wind, RotateCcw, Heart, Sparkles, CheckCircle2, Music, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';

const HAPPY_BIRTHDAY_AUDIO_SRC = '/assets/aistudio/Happy_Birthday_15s.wav';

interface BirthdayCakeProps {
  onAllCandlesBlown?: () => void;
  recipientName?: string;
  isActive?: boolean;
}

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  onAllCandlesBlown,
  recipientName = 'Canım',
  isActive = true,
}) => {
  // 5 glowing candles on the cake
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true, true, true]);
  const [wishMade, setWishMade] = useState(false);
  const [isSongPlaying, setIsSongPlaying] = useState(false);
  const [isSongMuted, setIsSongMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const litCount = candlesLit.filter(Boolean).length;
  const allBlown = litCount === 0;

  // Initialize Happy Birthday 15-second audio
  useEffect(() => {
    const audio = new Audio(HAPPY_BIRTHDAY_AUDIO_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;

    const onEnded = () => {
      // Loop the 15-second main part
      audio.currentTime = 0;
      audio.play().catch(() => {});
    };

    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, []);

  // Auto-play when active
  useEffect(() => {
    if (isActive && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current
        .play()
        .then(() => setIsSongPlaying(true))
        .catch(() => {});
    } else if (!isActive && audioRef.current) {
      audioRef.current.pause();
      setIsSongPlaying(false);
    }
  }, [isActive]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isSongPlaying) {
      audioRef.current.pause();
      setIsSongPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsSongPlaying(true))
        .catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isSongMuted;
    setIsSongMuted(!isSongMuted);
  };

  const triggerCelebrationConfetti = () => {
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.7 },
      colors: ['#E11D48', '#F59E0B', '#F43F5E', '#FBBF24', '#ffffff'],
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.7 },
      colors: ['#E11D48', '#F59E0B', '#F43F5E', '#FBBF24', '#ffffff'],
    });
    setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 110,
        origin: { y: 0.5 },
        shapes: ['circle', 'star'],
        colors: ['#FB7185', '#FDE047', '#E11D48', '#F59E0B'],
      });
    }, 250);
  };

  // Audio synthesis for candle blowing whoosh + celestial chime
  const playCandleBlowSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // Breath whoosh
      const bufferSize = Math.floor(ctx.sampleRate * 0.65);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.6);
      filter.Q.setValueAtTime(2.2, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      // Celestial bell chime arpeggio
      const chimeNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      chimeNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const startTime = ctx.currentTime + 0.28 + idx * 0.08;
        const duration = 0.85;

        noteGain.gain.setValueAtTime(0.001, startTime);
        noteGain.gain.linearRampToValueAtTime(0.12, startTime + 0.03);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(noteGain);
        noteGain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
      });
    } catch (e) {
      console.warn('Audio effect error:', e);
    }
  };

  const blowOutCandle = (index: number) => {
    if (!candlesLit[index]) return;
    playCandleBlowSound();
    const next = [...candlesLit];
    next[index] = false;
    setCandlesLit(next);

    if (next.filter(Boolean).length === 0) {
      setWishMade(true);
      triggerCelebrationConfetti();
      if (onAllCandlesBlown) onAllCandlesBlown();
    }
  };

  const blowAllCandles = () => {
    if (allBlown) return;
    playCandleBlowSound();
    setCandlesLit([false, false, false, false, false]);
    setWishMade(true);
    triggerCelebrationConfetti();
    if (onAllCandlesBlown) onAllCandlesBlown();
  };

  const relightCandles = () => {
    setCandlesLit([true, true, true, true, true]);
    setWishMade(false);
  };

  return (
    <div className="w-full flex flex-col items-center relative">
      {/* Top Badge & Happy Birthday Music Controller */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-rose-800 text-xs font-medium shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Xüsusi Ad Günü Tortu & Şamlar</span>
        </div>

        {/* Happy Birthday 15s Music Widget */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-pink-200 shadow-xs text-xs text-rose-900">
          <button
            onClick={toggleMusic}
            className="flex items-center gap-1.5 font-medium hover:text-rose-600 transition-colors"
            title="Happy Birthday mahnısını çal / dayandır"
          >
            <Music className={`w-3.5 h-3.5 ${isSongPlaying ? 'text-rose-600 animate-spin' : 'text-rose-400'}`} />
            <span>Happy Birthday (15 san.)</span>
          </button>
          <button
            onClick={toggleMute}
            className="p-1 rounded-full hover:bg-pink-100 text-rose-700 transition-colors ml-1"
            title={isSongMuted ? "Səsi aç" : "Səsi bağla"}
          >
            {isSongMuted ? <VolumeX className="w-3 h-3 text-rose-400" /> : <Volume2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Clear, High-Contrast Typography (No faded white text) */}
      <div className="text-center mb-6 max-w-md">
        <h2 className="text-2xl sm:text-4xl font-serif font-bold text-rose-950 tracking-tight">
          {allBlown ? "Bütün Arzuların Gerçək Olsun ✨" : "Ürəyində Bir Arzu Tut ✨"}
        </h2>
        <p className="text-sm sm:text-base text-rose-900/80 max-w-sm mx-auto mt-2 font-light leading-relaxed">
          {allBlown
            ? 'Şamları söndürdün, yeni yaşın sənə sevgi, sevinc və sonsuz xoşbəxtlik gətirsin! ✨'
            : 'Şamlara toxunaraq və ya aşağıdakı düymə ilə onları söndürərək arzunu tut ✨'}
        </p>
      </div>

      {/* Realistic Gourmet Birthday Cake */}
      <div className="relative w-72 sm:w-80 h-72 sm:h-80 flex flex-col items-center justify-end pb-4 select-none">
        {/* Floating Fairy Dust Sparkles */}
        <div className="absolute inset-0 pointer-events-none overflow-visible">
          <div className="absolute top-6 left-4 text-amber-400 text-xs cake-sparkle" style={{ animationDelay: '0.2s' }}>✦</div>
          <div className="absolute top-16 right-5 text-rose-400 text-xs cake-sparkle" style={{ animationDelay: '0.9s' }}>✨</div>
          <div className="absolute bottom-20 left-2 text-yellow-400 text-[10px] cake-sparkle" style={{ animationDelay: '1.4s' }}>★</div>
          <div className="absolute bottom-16 right-3 text-amber-400 text-xs cake-sparkle" style={{ animationDelay: '0.6s' }}>✦</div>
        </div>

        {/* Soft radial glow under the cake */}
        <div className={`absolute bottom-6 w-64 h-20 rounded-full blur-2xl transition-all duration-700 ${
          allBlown ? 'bg-pink-400/20 scale-110' : 'bg-amber-300/30'
        }`} />

        {/* Candles Row */}
        <div className="absolute top-12 z-20 flex items-end justify-center gap-4 sm:gap-5 px-6">
          {candlesLit.map((isLit, idx) => (
            <div
              key={idx}
              onClick={() => blowOutCandle(idx)}
              className="group cursor-pointer flex flex-col items-center relative transition-transform hover:scale-110"
              title={isLit ? "Şamı söndürmək üçün toxun" : "Söndürülüb"}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') blowOutCandle(idx);
              }}
            >
              {/* Flame or Drifting Smoke */}
              <div className="h-9 w-6 flex items-end justify-center relative mb-0.5">
                {isLit ? (
                  <div className="candle-flame relative w-4 h-7 flex items-end justify-center">
                    <div className="absolute inset-0 bg-gradient-to-t from-amber-500 via-yellow-400 to-rose-300 rounded-[50%_50%_35%_35%] blur-[1px]" />
                    <div className="absolute bottom-0 w-2 h-3.5 bg-gradient-to-t from-blue-300 via-white to-amber-100 rounded-full" />
                  </div>
                ) : (
                  <div className="relative w-4 h-8 flex flex-col items-center smoke-puff">
                    <div className="w-1.5 h-3 rounded-full bg-slate-300/80 blur-[0.5px]" />
                    <div className="w-2.5 h-3.5 rounded-full bg-slate-400/50 blur-[1px] -mt-1" />
                    <div className="w-3.5 h-4 rounded-full bg-slate-500/25 blur-[1.5px] -mt-1.5" />
                  </div>
                )}
              </div>

              {/* Candle Wick */}
              <div className="w-0.5 h-2 bg-slate-700 rounded-full" />

              {/* Candle Stick */}
              <div
                className={`w-3 sm:w-3.5 rounded-t-sm shadow-md transition-all duration-300 ${
                  idx % 2 === 0
                    ? 'h-14 bg-gradient-to-r from-rose-400 via-rose-300 to-rose-400'
                    : 'h-16 bg-gradient-to-r from-amber-300 via-amber-200 to-amber-300'
                }`}
              >
                <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(45deg,#fff,#fff_2px,transparent_2px,transparent_6px)] rounded-t-sm" />
              </div>
            </div>
          ))}
        </div>

        {/* 2-Tier Cake Structure */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Top Tier */}
          <div className="relative w-44 sm:w-48 h-20 rounded-t-2xl bg-gradient-to-b from-[#FFF7EE] via-[#FDECD8] to-[#ECD0B9] border-t-2 border-rose-200/80 shadow-lg overflow-hidden">
            {/* Frosting Drips */}
            <div className="absolute top-0 left-0 right-0 flex justify-between px-1">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="bg-rose-500/85 rounded-b-full shadow-inner"
                  style={{
                    width: `${14 + (i % 3) * 3}px`,
                    height: `${12 + (i % 4) * 4}px`,
                  }}
                />
              ))}
            </div>

            {/* Sprinkles & Pearls */}
            <div className="absolute inset-0 flex items-center justify-around px-3 pt-5 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm" />
              <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
              <span className="w-2 h-2 rounded-full bg-amber-300" />
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            </div>
          </div>

          {/* Bottom Tier (Wider base) */}
          <div className="relative w-60 sm:w-64 h-24 rounded-t-2xl bg-gradient-to-b from-[#FFF2E2] via-[#F8DEC3] to-[#E2BA91] border-t-4 border-rose-400/60 shadow-2xl overflow-hidden -mt-2">
            {/* Chocolate / Berry Cream Border */}
            <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600" />

            {/* Decorative Swag Frosting */}
            <div className="absolute top-4 inset-x-0 flex justify-around px-2">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-4 border-b-2 border-rose-400/70 rounded-b-full"
                />
              ))}
            </div>

            {/* CORRECTED PLACEMENT: Central Inscription Plaque (Completely unobstructed by candles) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 pt-1">
              <div className="px-5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border-2 border-pink-300 shadow-md flex items-center gap-2">
                <span className="text-amber-500 text-xs">✨</span>
                <span className="font-serif font-bold text-sm sm:text-base text-rose-950 tracking-wider">
                  {recipientName}
                </span>
                <span className="text-amber-500 text-xs">✨</span>
              </div>
            </div>

            {/* Rosette Flowers / White Hearts on bottom edge */}
            <div className="absolute bottom-2.5 inset-x-0 flex justify-between px-6">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-full bg-gradient-to-tr from-pink-400 via-rose-300 to-white shadow-md flex items-center justify-center text-[9px] text-white"
                >
                  🤍
                </div>
              ))}
            </div>
          </div>

          {/* Ceramic Serving Stand */}
          <div className="w-72 sm:w-80 h-5 bg-gradient-to-r from-slate-200 via-white to-slate-200 rounded-full shadow-2xl border-t border-white/80 -mt-1 flex items-center justify-center">
            <div className="w-3/4 h-1 bg-pink-300/40 rounded-full" />
          </div>
          <div className="w-28 h-4 bg-gradient-to-b from-slate-300 to-slate-400 rounded-b-xl shadow-md -mt-0.5" />
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
        {!allBlown ? (
          <button
            onClick={blowAllCandles}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-semibold text-sm shadow-lg shadow-pink-200 transition-all hover:scale-105 active:scale-95"
          >
            <Wind className="w-4 h-4 animate-bounce" />
            <span>Bütün şamları üfür 💨</span>
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pink-100 border border-pink-300 text-rose-800 text-xs font-semibold shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Arzu tutuldu! ✨</span>
            </div>
            <button
              onClick={relightCandles}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-rose-900 text-xs font-semibold transition-colors border border-pink-200 shadow-xs"
              title="Şamları yenidən yandır"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
              <span>Yenidən yandır</span>
            </button>
          </div>
        )}
      </div>

      {/* Congratulatory Card Banner when candles are blown (High-Contrast Pink & White Design) */}
      {wishMade && (
        <div className="mt-6 p-5 sm:p-6 rounded-3xl bg-white/95 border-2 border-pink-200 shadow-xl shadow-pink-100/60 text-center max-w-md w-full animate-fadeIn transition-all">
          <div className="flex items-center justify-center gap-1.5 text-rose-700 text-xs uppercase tracking-wider font-bold mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
            <span>Bütün Arzuların Gerçək Olsun</span>
            <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
          </div>
          <p className="font-serif text-lg sm:text-xl text-rose-950 font-bold leading-relaxed">
            "Yaxşı ki doğulmusan, yaxşı ki mənim həyatımdasan, Canım! ❤️"
          </p>
        </div>
      )}
    </div>
  );
};
