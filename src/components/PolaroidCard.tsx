import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Heart } from 'lucide-react';

interface PolaroidCardProps {
  imageSrc: string;
  isPlaying?: boolean;
  currentTime?: number;
  onTogglePlay?: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  audioStart?: number;
  audioEnd?: number;
}

export const PolaroidCard: React.FC<PolaroidCardProps> = ({
  imageSrc,
  isPlaying = false,
  currentTime = 33,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  // Synchronized romantic lyrics during 0:33 - 1:04 with exact millisecond precision
  const getActiveLyric = (time: number) => {
    if (time >= 34.2 && time < 38.8) return 'Sənə qədər bilmirdim mən həsrət olur necə...';
    if (time >= 38.8 && time < 43.1) return 'Məgər sevgi sabahadək darıxmaqmış gecə...';
    if (time >= 43.1 && time < 47.5) return 'Gedir ağıl yavaş-yavaş özümdən gizlicə...';
    if (time >= 47.5 && time < 51.8) return 'Elə yoluxmuşam sənə inanmıram keçə...';
    if (time >= 51.8 && time < 56.2) return 'Sənə qədər bilmirdim mən həsrət olur necə...';
    if (time >= 56.2 && time < 60.5) return 'Məgər sevgi sabahadək darıxmaqmış gecə...';
    if (time >= 60.5 && time <= 65.0) return 'Gedir ağıl yavaş-yavaş özümdən gizlicə...';
    return 'Sənə qədər bilmirdim mən həsrət olur necə...';
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Lightbox Modal */}
      {isZoomed && (
        createPortal(
<div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsZoomed(false)}
        >
          <div className="relative max-w-lg w-full bg-white p-3 sm:p-4 rounded-xl shadow-2xl animate-scaleIn">
            <img
              src={imageSrc}
              alt="Bizim xatirəmiz"
              className="w-full h-auto rounded-lg object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="text-center pt-3 pb-1">
              <p className="font-cursive text-2xl text-slate-800">Sonsuzadək Birlikdə</p>
              <span className="text-[11px] text-slate-400">Bağlamaq üçün toxun</span>
            </div>
          </div>
        </div>,
        document.body,
      )
      )}

      {/* Retro Styled Polaroid Photo Frame */}
      <div className="relative group select-none">
        {/* Glow behind the photo */}
        <div className={`absolute -inset-3 bg-gradient-to-tr from-rose-500/20 via-pink-500/20 to-amber-500/20 rounded-3xl blur-xl transition-opacity duration-700 ${
          isPlaying ? 'opacity-100 scale-105' : 'opacity-40'
        }`} />

        {/* Polaroid Paper Container */}
        <div className="relative bg-[#FFFDF9] p-3.5 sm:p-4 pb-5 sm:pb-6 rounded-2xl shadow-2xl border border-rose-100/40 transform transition-all duration-500 hover:-rotate-1 hover:scale-[1.02] max-w-xs sm:max-w-sm">
          {/* Top Washi Tape / Golden Pin */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-amber-200/60 backdrop-blur-sm border-x border-amber-300/60 shadow-sm rotate-1 z-20 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-inner" />
          </div>

          {/* Photo Container */}
          <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-slate-900 border border-slate-100">
            <img
              src={imageSrc}
              alt="Bizim xatirəmiz"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />

            {/* Subtle Vignette Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 pointer-events-none" />

            {/* Expand / Zoom Button */}
            <button
              onClick={() => setIsZoomed(true)}
              className="absolute top-2.5 right-2.5 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition-all"
              title="Şəkli böyüt"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            {/* Animated Equalizer Wave Overlay (when song plays) */}
            {isPlaying && (
              <div className="absolute bottom-2.5 left-3 flex items-end gap-1 h-5 pointer-events-none">
                {[40, 90, 60, 100, 75, 45, 80].map((height, i) => (
                  <div
                    key={i}
                    className="w-1 bg-rose-400 rounded-full animate-pulse shadow-sm"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${i * 0.15}s`,
                      animationDuration: '0.8s',
                    }}
                  />
                ))}
              </div>
            )}

            {/* Tiny Heart Indicator */}
            <div className="absolute bottom-2.5 right-3 p-1.5 rounded-full bg-rose-600/80 backdrop-blur-sm text-white shadow-sm">
              <Heart className="w-3 h-3 fill-white" />
            </div>
          </div>

          {/* Handwritten Polaroid Caption */}
          <div className="mt-3.5 text-center">
            <h3 className="font-cursive text-2xl sm:text-3xl text-rose-950 leading-tight">
              Bizim Hekayəmiz
            </h3>
            <p className="text-[11px] text-rose-900/80 font-medium tracking-wide mt-0.5">
              Həyatımın ən gözəl parçası · Ad günün mübarək!
            </p>
          </div>
        </div>
      </div>

      {/* Clean Synchronized Chorus Lyrics Display */}
      <div className="w-full max-w-sm sm:max-w-md mt-6 bg-white/90 backdrop-blur-xl border border-pink-200/80 rounded-2xl p-5 shadow-xl shadow-pink-100/50 text-center">
        <p className="font-serif italic text-base sm:text-lg text-rose-950 font-medium min-h-[2.5rem] flex items-center justify-center transition-all duration-500 leading-relaxed">
          "{getActiveLyric(currentTime)}"
        </p>
      </div>
    </div>
  );
};
