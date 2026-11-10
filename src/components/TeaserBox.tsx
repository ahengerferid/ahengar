import React, { useState } from 'react';
import { Gift, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TeaserBoxProps {
  onOpen: () => void;
}

export const TeaserBox: React.FC<TeaserBoxProps> = ({ onOpen }) => {
  const [isOpening, setIsOpening] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);

    // Initial confetti burst from gift box center
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#E11D48', '#FB7185', '#F59E0B', '#FCD34D', '#FFF1F2'],
    });

    setTimeout(() => {
      onOpen();
    }, 900);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFE4EC] to-[#FFF0F5]">
      {/* Background ambient glowing orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-pink-300/40 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-rose-200/50 rounded-full blur-[80px] pointer-events-none" />

      {/* Floating subtle sparkles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-rose-400/40 animate-pulse"
            style={{
              top: `${15 + (i * 7) % 70}%`,
              left: `${10 + (i * 8) % 80}%`,
              width: `${(i % 3) + 2}px`,
              height: `${(i % 3) + 2}px`,
              animationDelay: `${(i * 0.4)}s`,
              animationDuration: `${2.5 + (i % 3)}s`
            }}
          />
        ))}
      </div>

      <div className="max-w-md w-full flex flex-col items-center text-center z-10">
        {/* Subtle top indicator */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-pink-200/80 backdrop-blur-md mb-6 sm:mb-8 text-xs font-medium text-rose-900 shadow-xs tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Sənə özəl bir çatdırılma var</span>
        </div>

        {/* 3D-styled interactive Gift Box */}
        <div
          onClick={handleOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`relative cursor-pointer transition-transform duration-500 select-none group my-4 ${
            isOpening ? 'scale-110 -translate-y-4' : isHovered ? 'scale-105 -translate-y-2' : 'scale-100'
          }`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleOpen();
          }}
          aria-label="Hədiyyə qutusunu açmaq üçün klikləyin"
        >
          {/* Box Glow Shadow */}
          <div className="absolute -inset-4 bg-gradient-to-r from-pink-400/30 via-rose-400/30 to-amber-300/30 rounded-3xl blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-60" />

          {/* Gift Box Container */}
          <div className="relative w-56 sm:w-64 h-56 sm:h-64 flex items-center justify-center">
            {/* Box Body */}
            <div className={`w-44 sm:w-52 h-44 sm:h-52 rounded-2xl bg-gradient-to-br from-white via-pink-50 to-rose-100 border-2 border-pink-200 shadow-2xl relative overflow-hidden transition-all duration-700 ${
              isOpening ? 'brightness-110' : ''
            }`}>
              {/* Subtle box texture */}
              <div className="absolute inset-0 bg-[radial-gradient(#f43f5e15_1px,transparent_1px)] [background-size:12px_12px]" />

              {/* Vertical Satin Red Ribbon */}
              <div className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 sm:w-10 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 shadow-lg border-x border-pink-300/60 transition-transform duration-500 ${
                isOpening ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
              }`}>
                {/* Ribbon metallic gold thread */}
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-amber-200/90" />
              </div>

              {/* Horizontal Satin Red Ribbon */}
              <div className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-8 sm:h-10 bg-gradient-to-b from-rose-500 via-pink-500 to-rose-600 shadow-lg border-y border-pink-300/60 transition-transform duration-500 ${
                isOpening ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
              }`}>
                {/* Ribbon metallic gold thread */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-amber-200/90" />
              </div>

              {/* Box Lid */}
              <div className={`absolute -top-1 left-1/2 -translate-x-1/2 w-48 sm:w-56 h-12 sm:h-14 bg-gradient-to-b from-white to-pink-100 rounded-t-xl border-t border-x border-pink-300 shadow-md transition-all duration-700 ${
                isOpening ? '-translate-y-16 rotate-12 opacity-0' : 'translate-y-0'
              }`} />

              {/* Center Ribbon Bow & Gold Medallion */}
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-500 ${
                isOpening ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
              }`}>
                {/* Ribbon Bow Loops */}
                <div className="relative flex items-center justify-center">
                  <div className="w-9 h-7 bg-rose-500 rounded-full border border-pink-200 -rotate-45 shadow-md" />
                  <div className="w-9 h-7 bg-rose-500 rounded-full border border-pink-200 rotate-45 -ml-3 shadow-md" />
                  {/* Central Golden Knot */}
                  <div className="absolute w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-500 border border-amber-200 shadow-lg flex items-center justify-center">
                    <Heart className="w-3.5 h-3.5 text-white fill-white" />
                  </div>
                </div>
              </div>

              {/* Light rays beaming from inside when opening */}
              {isOpening && (
                <div className="absolute inset-0 bg-gradient-to-t from-pink-300/60 via-rose-300/60 to-white/90 animate-ping opacity-90 rounded-2xl" />
              )}
            </div>
          </div>
        </div>

        {/* Mystery Copy */}
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-rose-950 tracking-tight mt-2 mb-2">
          Sənə Xüsusi Bir Bağlama Var
        </h1>
        <p className="text-sm sm:text-base text-rose-900/75 max-w-xs font-light leading-relaxed mb-6">
          İçində sənin üçün hazırlanmış unudulmaz bir xatirə gizlənir...
        </p>

        {/* Action Button */}
        <button
          onClick={handleOpen}
          className="group relative inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 hover:from-rose-600 hover:to-pink-600 text-white font-medium text-sm shadow-lg shadow-pink-200 hover:shadow-pink-300 transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <Gift className="w-4 h-4 transition-transform group-hover:rotate-12" />
          <span>Lenti çək və bağlamanı aç</span>
          <Sparkles className="w-4 h-4 text-amber-200 transition-transform group-hover:scale-125" />
        </button>

        <span className="text-[11px] text-rose-400 mt-4 tracking-wider uppercase">
          Toxunmaq kifayətdir · Sürpriz səni gözləyir
        </span>
      </div>
    </div>
  );
};
