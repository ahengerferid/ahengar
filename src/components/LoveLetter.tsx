import React, { useState } from 'react';
import { Heart, Sparkles, Mail, Send, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

export const LoveLetter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenEnvelope = () => {
    if (isOpen || isOpening) return;
    setIsOpening(true);

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFFFFF', '#FCE7F3', '#F472B6', '#FBBF24'],
    });

    setTimeout(() => {
      setIsOpen(true);
      setIsOpening(false);
    }, 700);
  };

  const handleCloseEnvelope = () => {
    setIsOpen(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center select-none">
      {/* Closed / Interactive Envelope State */}
      {!isOpen ? (
        <div className="w-full flex flex-col items-center">
          {/* Section Subtitle */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-rose-800 text-xs font-medium tracking-wide mb-3">
            <Mail className="w-3.5 h-3.5 text-rose-500" />
            <span>Sənə Özəl Sevgi Məktubu</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-rose-950 tracking-tight text-center mb-6">
            Qəlbdən Gələn Ən Səmimi Sözlər 🤍
          </h2>

          {/* Realistic 3D Envelope Presentation */}
          <div
            onClick={handleOpenEnvelope}
            className="group relative w-full max-w-md h-72 sm:h-80 bg-gradient-to-br from-[#FFF5F7] via-[#FDE8EF] to-[#FBCFE8] rounded-3xl p-5 shadow-2xl shadow-pink-200/70 border-2 border-pink-200 cursor-pointer transition-all duration-500 hover:scale-[1.02] flex items-center justify-center overflow-hidden"
          >
            {/* Background envelope back pocket */}
            <div className="absolute inset-0 bg-gradient-to-t from-pink-200/50 via-pink-100/30 to-transparent pointer-events-none" />

            {/* Letter peek edge inside envelope */}
            <div
              className={`absolute left-8 right-8 top-10 h-32 bg-white rounded-t-2xl shadow-md border-t-2 border-x border-pink-100 transition-transform duration-700 flex flex-col items-center p-3 ${
                isOpening ? '-translate-y-20' : 'group-hover:-translate-y-3'
              }`}
            >
              <div className="w-16 h-1 bg-pink-200 rounded-full mb-2" />
              <div className="w-24 h-1 bg-pink-100 rounded-full" />
            </div>

            {/* Envelope Triangular Fold Lines (CSS Art) */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Bottom fold */}
              <div
                className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#FFEBF2] to-[#FED7E2] border-t border-pink-200/60 shadow-inner"
                style={{ clipPath: 'polygon(0% 100%, 50% 35%, 100% 100%)' }}
              />
              {/* Left fold */}
              <div
                className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#FDE2EC] to-[#FBCFE8] opacity-80"
                style={{ clipPath: 'polygon(0% 0%, 55% 50%, 0% 100%)' }}
              />
              {/* Right fold */}
              <div
                className="absolute inset-y-0 right-0 w-44 bg-gradient-to-l from-[#FDE2EC] to-[#FBCFE8] opacity-80"
                style={{ clipPath: 'polygon(100% 0%, 45% 50%, 100% 100%)' }}
              />
            </div>

            {/* Top Envelope Flap (Swings open on click) */}
            <div
              className={`absolute inset-x-0 top-0 h-36 origin-top transition-transform duration-700 ease-in-out pointer-events-none ${
                isOpening
                  ? '[transform:rotateX(-180deg)] opacity-0'
                  : 'group-hover:[transform:rotateX(-25deg)]'
              }`}
              style={{
                background: 'linear-gradient(to bottom, #FFF0F5, #FCD3DF)',
                clipPath: 'polygon(0% 0%, 50% 100%, 100% 0%)',
                boxShadow: '0 4px 10px rgba(0,0,0,0.06)',
              }}
            />

            {/* Central Wax Seal Stamp */}
            <div
              className={`relative z-20 flex flex-col items-center transition-all duration-500 ${
                isOpening ? 'scale-125 opacity-0' : 'group-hover:scale-110'
              }`}
            >
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 border-2 border-amber-200 text-white font-bold flex flex-col items-center justify-center shadow-xl shadow-amber-900/20">
                <Heart className="w-7 h-7 fill-white text-white drop-shadow-sm animate-pulse" />
              </div>
              <p className="text-rose-950 font-serif font-bold text-sm mt-3 drop-shadow-xs">
                Məktubu Açmaq Üçün Toxun ✨
              </p>
              <span className="text-[11px] text-rose-800 font-medium bg-white/90 px-3 py-0.5 rounded-full border border-pink-200 shadow-xs mt-1">
                Zərf qapağı açılacaq və məktub çıxacaq 🤍
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Opened Letter View - Slides up and unfolds */
        <div className="w-full animate-fadeIn">
          {/* Action Bar */}
          <div className="flex items-center justify-between mb-4 w-full">
            <button
              onClick={handleCloseEnvelope}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/90 hover:bg-white border border-pink-200 text-xs font-semibold text-rose-900 shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
              <span>Konvertə Geri Qoy ✉️</span>
            </button>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-rose-800 text-xs font-serif italic">
              <Heart className="w-3.5 h-3.5 fill-white text-rose-400" />
              <span>Yalnız Sənə Özəl Məktub 🤍</span>
            </div>
          </div>

          {/* Vintage Elegant Letter Container */}
          <div className="relative w-full bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F5EFE3] text-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-pink-200/50 border border-amber-200/70 overflow-hidden transform transition-all duration-700 animate-slideUp">
            {/* Soft watermark ornament */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-rose-400/5 rounded-full blur-2xl pointer-events-none" />

            {/* Letter Greeting */}
            <div className="text-center sm:text-left border-b border-amber-900/10 pb-4 mb-6">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Ad Günün Mübarək, Ömrüm! 🤍
              </h3>
              <p className="text-xs sm:text-sm text-amber-900/70 font-mono mt-1">
                Bizim ən dəyərli və işıqlı günümüz
              </p>
            </div>

            {/* Romantic Letter Prose */}
            <div className="space-y-4 text-slate-700 font-light leading-relaxed text-sm sm:text-base">
              <p>
                Bu gün təqvimdəki ən gözəl, ən işıqlı gündür. Çünki bu gün dünyaya sən gəlmisən — mənim həyatımı sevgiylə, 
                mənalarla və sonsuz xoşbəxtliklə dolduran insan.
              </p>
              <p>
                Səninlə keçən hər gün mənə sevginin əsl gözəlliyini öyrədir. Sən təkcə sevgilim deyil, ən yaxın dostum, ən etibarlı sirdaşım 
                və dünyadakı ən doğma varlığımsan. Birlikdə çəkdirdiyimiz hər fotoya baxanda qəlbimdə eyni duyğu oyanır: 
                yaxşı ki, varsan və yaxşı ki, mənimləsən.
              </p>
              <p>
                Yeni yaşında arzum odur ki, gözlərindəki bu parıltı, üzündəki o şirin təbəssüm heç vaxt solmasın. Bütün ən böyük xəyalların, 
                arzuların gerçək olsun. Həyat sənə layiq olduğun ən gözəl günləri bəxş etsin — və hər addımında əlini tutan mən olum.
              </p>
            </div>

            {/* Closing Love Note */}
            <div className="mt-8 pt-6 border-t border-amber-900/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-amber-900/90 bg-amber-100/70 px-4 py-2 rounded-full border border-amber-200 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-medium">Səni hər şeydən çox sevirəm 🤍</span>
              </div>

              <button
                onClick={handleCloseEnvelope}
                className="text-xs font-medium text-rose-800 hover:text-rose-950 underline underline-offset-4 cursor-pointer"
              >
                Konverti Yenidən Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
