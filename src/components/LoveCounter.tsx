import React, { useState, useEffect } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface LoveCounterProps {
  startDate?: string; // YYYY-MM-DDTHH:mm:ss format
}

export const LoveCounter: React.FC<LoveCounterProps> = ({
  startDate = '2024-11-10T00:00:00',
}) => {
  const [elapsed, setElapsed] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const start = new Date(startDate).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setElapsed({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [startDate]);

  return (
    <div className="w-full max-w-xl mx-auto mt-8">
      {/* Container with luxury Pink & White glass styling */}
      <div className="bg-white/90 backdrop-blur-xl border border-pink-200/80 rounded-3xl p-6 sm:p-8 shadow-xl shadow-pink-100/50 text-center relative overflow-hidden">
        {/* Ambient background soft glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-24 bg-pink-300/30 blur-3xl rounded-full pointer-events-none" />

        {/* Header Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-rose-800 text-xs font-medium tracking-wide mb-3">
          <Heart className="w-3.5 h-3.5 fill-white text-rose-400 drop-shadow-xs animate-pulse" />
          <span>Bizim Sevgi Sayğacımız</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        </div>

        {/* Title */}
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-rose-950 tracking-tight">
          Səninlə Keçən Hər Saniyə Bir Ömürdür 🤍
        </h3>

        {/* Live Counter Grid */}
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mt-6 max-w-md mx-auto">
          {/* Days */}
          <div className="bg-gradient-to-b from-white to-pink-50/80 p-3 sm:p-4 rounded-2xl border border-pink-200/80 shadow-xs flex flex-col items-center justify-center">
            <span className="font-mono text-2xl sm:text-4xl font-bold text-rose-600 tabular-nums">
              {elapsed.days}
            </span>
            <span className="text-[10px] sm:text-xs font-medium text-rose-900/70 uppercase tracking-wider mt-1">
              Gün
            </span>
          </div>

          {/* Hours */}
          <div className="bg-gradient-to-b from-white to-pink-50/80 p-3 sm:p-4 rounded-2xl border border-pink-200/80 shadow-xs flex flex-col items-center justify-center">
            <span className="font-mono text-2xl sm:text-4xl font-bold text-rose-600 tabular-nums">
              {String(elapsed.hours).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-medium text-rose-900/70 uppercase tracking-wider mt-1">
              Saat
            </span>
          </div>

          {/* Minutes */}
          <div className="bg-gradient-to-b from-white to-pink-50/80 p-3 sm:p-4 rounded-2xl border border-pink-200/80 shadow-xs flex flex-col items-center justify-center">
            <span className="font-mono text-2xl sm:text-4xl font-bold text-rose-600 tabular-nums">
              {String(elapsed.minutes).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-medium text-rose-900/70 uppercase tracking-wider mt-1">
              Dəqiqə
            </span>
          </div>

          {/* Seconds */}
          <div className="bg-gradient-to-b from-white to-pink-50/80 p-3 sm:p-4 rounded-2xl border border-pink-200/80 shadow-xs flex flex-col items-center justify-center">
            <span className="font-mono text-2xl sm:text-4xl font-bold text-rose-500 tabular-nums animate-pulse">
              {String(elapsed.seconds).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-medium text-rose-900/70 uppercase tracking-wider mt-1">
              Saniyə
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
