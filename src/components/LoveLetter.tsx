import React, { useEffect, useRef, useState } from 'react';
import { Heart, Sparkles, Mail, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

/**
 * Opening sequence
 *  closed -> seal   : the wax seal cracks in two, gold shards fly out
 *         -> flap   : the envelope flap swings open, the paper rises
 *         -> letter : the folded paper unfolds slowly (top and bottom thirds),
 *                     then the words fade in line by line.
 */
type Stage = 'closed' | 'seal' | 'flap' | 'letter';

// Two halves of one jagged crack: the edges match point for point.
const LEFT_CLIP = 'polygon(0% 0%, 54% 0%, 45% 22%, 56% 41%, 46% 63%, 55% 100%, 0% 100%)';
const RIGHT_CLIP = 'polygon(54% 0%, 100% 0%, 100% 100%, 55% 100%, 46% 63%, 56% 41%, 45% 22%)';

const SHARDS = [
  { dx: -64, dy: -40, rot: -120, s: 8 },
  { dx: -30, dy: -74, rot: 80, s: 6 },
  { dx: 22, dy: -66, rot: 140, s: 7 },
  { dx: 62, dy: -32, rot: -60, s: 8 },
  { dx: 74, dy: 18, rot: 100, s: 6 },
  { dx: -70, dy: 26, rot: -90, s: 6 },
  { dx: -12, dy: 52, rot: 60, s: 7 },
  { dx: 38, dy: 58, rot: -140, s: 5 },
];

const PAPER = '#FBF7EE';
const PAPER_EDGE = 'border-amber-200/70';

interface SealHalfProps {
  side: 'left' | 'right';
  heartClass?: string;
  pulse?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const SealHalf: React.FC<SealHalfProps> = ({ side, heartClass = 'w-7 h-7', pulse, className = '', style }) => (
  <div
    className={`absolute inset-0 rounded-full bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 border-2 border-amber-200 flex items-center justify-center ${className}`}
    style={{ clipPath: side === 'left' ? LEFT_CLIP : RIGHT_CLIP, ...style }}
  >
    <Heart className={`${heartClass} fill-white text-white ${pulse ? 'animate-pulse' : ''}`} />
  </div>
);

interface FoldPanelProps {
  position: 'top' | 'bottom';
  folded: boolean;
  delay: number;
  frontClass: string;
  children: React.ReactNode;
}

/** One third of the sheet. Folded = lying flat over the middle third, showing its back. */
const FoldPanel: React.FC<FoldPanelProps> = ({ position, folded, delay, frontClass, children }) => {
  const isTop = position === 'top';
  const rounding = isTop ? 'rounded-t-3xl border border-b-0' : 'rounded-b-3xl border border-t-0';
  return (
    <div
      className={isTop ? 'order-1' : 'order-3'}
      style={{
        transformOrigin: isTop ? '50% 100%' : '50% 0%',
        transformStyle: 'preserve-3d',
        transform: folded ? `rotateX(${isTop ? -180 : 180}deg)` : 'rotateX(0deg)',
        transition: `transform 1600ms cubic-bezier(0.45, 0.05, 0.25, 1) ${delay}ms`,
      }}
    >
      <div
        className={`relative ${rounding} ${PAPER_EDGE} shadow-[0_18px_34px_-14px_rgba(190,24,93,0.28)] ${frontClass}`}
        style={{ backgroundColor: PAPER, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
      >
        {children}
      </div>
      {/* Back of the paper, seen while folded */}
      <div
        className={`absolute inset-0 ${rounding} ${PAPER_EDGE} shadow-[0_18px_34px_-14px_rgba(120,53,15,0.35)]`}
        style={{
          background: 'linear-gradient(to bottom, #EFE4CE, #F6EEDD)',
          transform: 'rotateX(180deg)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
      />
    </div>
  );
};

const PARAGRAPHS = [
  'Bu gün təqvimdəki ən gözəl, ən işıqlı gündür. Çünki bu gün dünyaya sən gəlmisən — mənim həyatımı sevgiylə, mənalarla və sonsuz xoşbəxtliklə dolduran insan.',
  'Səninlə keçən hər gün mənə sevginin əsl gözəlliyini öyrədir. Sən təkcə sevgilim deyil, ən yaxın dostum, ən etibarlı sirdaşım və dünyadakı ən doğma varlığımsan. Birlikdə çəkdirdiyimiz hər fotoya baxanda qəlbimdə eyni duyğu oyanır: yaxşı ki, varsan və yaxşı ki, mənimləsən.',
  'Yeni yaşında arzum odur ki, gözlərindəki bu parıltı, üzündəki o şirin təbəssüm heç vaxt solmasın. Bütün ən böyük xəyalların, arzuların gerçək olsun. Həyat sənə layiq olduğun ən gözəl günləri bəxş etsin — və hər addımında əlini tutan mən olum.',
];

export const LoveLetter: React.FC = () => {
  const [stage, setStage] = useState<Stage>('closed');
  const [unfolded, setUnfolded] = useState(false);
  const [textShown, setTextShown] = useState(false);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const sealBroken = stage !== 'closed';

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setStage('letter');
      setUnfolded(true);
      setTextShown(true);
      return;
    }

    setStage('seal');
    later(() => {
      confetti({
        particleCount: 40,
        spread: 60,
        startVelocity: 28,
        origin: { y: 0.55 },
        colors: ['#FBBF24', '#F59E0B', '#FDE68A', '#FFFFFF', '#F9A8D4'],
      });
    }, 160);
    later(() => setStage('flap'), 800);
    later(() => setStage('letter'), 1700);
    later(() => setUnfolded(true), 1850); // letter mounts folded first, then opens
    later(() => setTextShown(true), 1850 + 1600 + 350);
  };

  const handleCloseEnvelope = () => {
    clearTimers();
    setTextShown(false);
    setUnfolded(false);
    setStage('closed');
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center select-none">
      {stage !== 'letter' ? (
        <div className="w-full flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-rose-800 text-xs font-medium tracking-wide mb-3">
            <Mail className="w-3.5 h-3.5 text-rose-500" />
            <span>Sənə Özəl Sevgi Məktubu</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-rose-950 tracking-tight text-center mb-6">
            Qəlbdən Gələn Ən Səmimi Sözlər 🤍
          </h2>

          {/* Envelope */}
          <div
            onClick={handleOpenEnvelope}
            className={`group relative w-full max-w-md h-72 sm:h-80 bg-gradient-to-br from-[#FFF5F7] via-[#FDE8EF] to-[#FBCFE8] rounded-3xl p-5 shadow-2xl shadow-pink-200/70 border-2 border-pink-200 transition-all duration-500 flex items-center justify-center overflow-hidden ${
              stage === 'closed' ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-pink-200/50 via-pink-100/30 to-transparent pointer-events-none" />

            {/* Paper peeking out of the envelope */}
            <div
              className={`absolute left-8 right-8 top-10 h-32 bg-white rounded-t-2xl shadow-md border-t-2 border-x border-pink-100 transition-transform duration-700 flex flex-col items-center p-3 ${
                stage === 'flap' ? '-translate-y-20' : stage === 'closed' ? 'group-hover:-translate-y-3' : ''
              }`}
            >
              <div className="w-16 h-1 bg-pink-200 rounded-full mb-2" />
              <div className="w-24 h-1 bg-pink-100 rounded-full" />
            </div>

            {/* Envelope folds */}
            <div className="absolute inset-0 pointer-events-none">
              <div
                className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#FFEBF2] to-[#FED7E2] border-t border-pink-200/60 shadow-inner"
                style={{ clipPath: 'polygon(0% 100%, 50% 35%, 100% 100%)' }}
              />
              <div
                className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#FDE2EC] to-[#FBCFE8] opacity-80"
                style={{ clipPath: 'polygon(0% 0%, 55% 50%, 0% 100%)' }}
              />
              <div
                className="absolute inset-y-0 right-0 w-44 bg-gradient-to-l from-[#FDE2EC] to-[#FBCFE8] opacity-80"
                style={{ clipPath: 'polygon(100% 0%, 45% 50%, 100% 100%)' }}
              />
            </div>

            {/* Top flap: opens after the seal has broken */}
            <div
              className={`absolute inset-x-0 top-0 h-36 origin-top transition-transform duration-700 ease-in-out pointer-events-none ${
                stage === 'flap'
                  ? '[transform:rotateX(-180deg)] opacity-0'
                  : stage === 'closed'
                  ? 'group-hover:[transform:rotateX(-25deg)]'
                  : ''
              }`}
              style={{
                background: 'linear-gradient(to bottom, #FFF0F5, #FCD3DF)',
                clipPath: 'polygon(0% 0%, 50% 100%, 100% 0%)',
                boxShadow: '0 4px 10px rgba(0,0,0,0.06)',
              }}
            />

            {/* Wax seal that cracks in two */}
            <div className="relative z-20 flex flex-col items-center">
              <div
                className={`relative w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] ${
                  sealBroken ? 'seal-shake' : 'transition-transform duration-300 group-hover:scale-110'
                }`}
                style={{ filter: 'drop-shadow(0 8px 10px rgba(120,53,15,0.28))' }}
              >
                <SealHalf
                  side="left"
                  pulse={!sealBroken}
                  className="transition-all duration-700 ease-in"
                  style={
                    sealBroken
                      ? { transform: 'translate(-28px, 18px) rotate(-32deg)', opacity: 0, transitionDelay: '200ms' }
                      : undefined
                  }
                />
                <SealHalf
                  side="right"
                  pulse={!sealBroken}
                  className="transition-all duration-700 ease-in"
                  style={
                    sealBroken
                      ? { transform: 'translate(28px, 22px) rotate(30deg)', opacity: 0, transitionDelay: '200ms' }
                      : undefined
                  }
                />
                {sealBroken &&
                  SHARDS.map((sh, i) => (
                    <span
                      key={i}
                      className="seal-shard absolute left-1/2 top-1/2 bg-gradient-to-br from-amber-300 to-amber-600"
                      style={
                        {
                          width: sh.s,
                          height: sh.s,
                          '--dx': `${sh.dx}px`,
                          '--dy': `${sh.dy}px`,
                          '--rot': `${sh.rot}deg`,
                        } as React.CSSProperties
                      }
                    />
                  ))}
              </div>
              <div className={`flex flex-col items-center transition-opacity duration-300 ${sealBroken ? 'opacity-0' : 'opacity-100'}`}>
                <p className="text-rose-950 font-serif font-bold text-sm mt-3 drop-shadow-xs">
                  Məktubu Açmaq Üçün Toxun ✨
                </p>
                <span className="text-[11px] text-rose-800 font-medium bg-white/90 px-3 py-0.5 rounded-full border border-pink-200 shadow-xs mt-1">
                  Möhür qırılacaq və məktub açılacaq 🤍
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full">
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

          {/* The sheet: three panels, top and bottom thirds fold over the middle one */}
          <div className="relative w-full flex flex-col text-slate-800" style={{ perspective: '1800px' }}>
            {/* Middle third: the words */}
            <div
              className={`order-2 relative border-x ${PAPER_EDGE} px-6 sm:px-10 py-6`}
              style={{ backgroundColor: PAPER }}
            >
              {/* Crease shading, fades once the paper is flat */}
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
                style={{
                  opacity: unfolded ? 0 : 1,
                  transitionDelay: unfolded ? '700ms' : '0ms',
                  background:
                    'linear-gradient(to bottom, rgba(120,80,40,0.16) 0, rgba(120,80,40,0) 18px, rgba(120,80,40,0) calc(100% - 18px), rgba(120,80,40,0.16) 100%)',
                }}
              />
              <div className="space-y-4 text-slate-700 font-light leading-relaxed text-sm sm:text-base">
                {PARAGRAPHS.map((text, i) => (
                  <p
                    key={i}
                    className={`transition-all duration-700 ease-out ${textShown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
                    style={{ transitionDelay: textShown ? `${i * 260}ms` : '0ms' }}
                  >
                    {text}
                  </p>
                ))}
              </div>
            </div>

            {/* Top third: greeting + the broken seal that stays on the paper */}
            <FoldPanel position="top" folded={!unfolded} delay={0} frontClass="px-6 sm:px-10 pt-6 sm:pt-10 pb-4">
              <div className="flex items-start justify-between gap-4 border-b border-amber-900/10 pb-4">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Ad Günün Mübarək, Ömrüm! 🤍
                </h3>
                <div
                  className="relative w-11 h-11 shrink-0"
                  style={{
                    filter: 'drop-shadow(0 4px 5px rgba(120,53,15,0.3))',
                    opacity: unfolded ? 1 : 0,
                    transform: unfolded ? 'scale(1) rotate(8deg)' : 'scale(1.7) rotate(0deg)',
                    transition: 'opacity 700ms ease-out 1500ms, transform 700ms ease-out 1500ms',
                  }}
                  aria-hidden="true"
                >
                  <SealHalf side="left" heartClass="w-5 h-5" style={{ transform: 'translate(-2px, 1px) rotate(-5deg)' }} />
                  <SealHalf side="right" heartClass="w-5 h-5" style={{ transform: 'translate(2px, 2px) rotate(4deg)' }} />
                </div>
              </div>
            </FoldPanel>

            {/* Bottom third: closing note */}
            <FoldPanel position="bottom" folded={!unfolded} delay={260} frontClass="px-6 sm:px-10 pt-2 pb-6 sm:pb-10">
              <div className="pt-6 border-t border-amber-900/10 flex flex-col sm:flex-row items-center justify-between gap-4">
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
            </FoldPanel>
          </div>
        </div>
      )}
    </div>
  );
};
