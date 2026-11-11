import React, { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw } from 'lucide-react';

/**
 * An empty vase. Every tap grows one stem and opens one rose.
 * After the 12th rose, "12.11" appears above the bouquet.
 */

const TOTAL = 12;
const VB_W = 360;
const VB_H = 440;
const MOUTH_Y = 300;

// Where each rose ends up, in the order they open: centre first, apex last.
const SPOTS: Array<[number, number]> = [
  [180, 152],
  [132, 180],
  [228, 180],
  [180, 208],
  [88, 216],
  [272, 216],
  [134, 240],
  [226, 240],
  [180, 268],
  [52, 262],
  [308, 262],
  [180, 100],
];

type Palette = [string, string, string, string];
const RED: Palette = ['#E11D48', '#BE123C', '#9F1239', '#7F1030'];
const PINK: Palette = ['#FB7185', '#F43F5E', '#E11D48', '#BE123C'];
const BLUSH: Palette = ['#FBCFE8', '#F9A8D4', '#F472B6', '#DB2777'];
const IVORY: Palette = ['#FFF4F2', '#FFE4E6', '#FECDD3', '#FDA4AF'];

const PALETTES: Palette[] = [RED, PINK, RED, BLUSH, PINK, RED, IVORY, BLUSH, PINK, RED, BLUSH, PINK];
const LEAF_SIDE = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1];

const ROSE_COLORS = ['#E11D48', '#F43F5E', '#FB7185', '#FDA4AF', '#FFE4E6', '#BE123C'];

const Rose: React.FC<{ palette: Palette }> = ({ palette }) => {
  const [outer, mid, inner, core] = palette;
  const edge = 'rgba(80,10,30,0.18)';
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <ellipse key={`o${k}`} cx="0" cy="-10" rx="13" ry="15" fill={outer} stroke={edge} strokeWidth="0.8" transform={`rotate(${k * 60})`} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <ellipse key={`m${k}`} cx="0" cy="-6" rx="10" ry="12" fill={mid} stroke={edge} strokeWidth="0.8" transform={`rotate(${36 + k * 72})`} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <ellipse key={`i${k}`} cx="0" cy="-3" rx="7" ry="9" fill={inner} stroke={edge} strokeWidth="0.8" transform={`rotate(${20 + k * 90})`} />
      ))}
      <circle r="5.2" fill={core} />
      <path d="M0 0 C3 -1 4 -4 0 -5 C-4 -5.5 -6 0 -1 2.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
};

const stemGeometry = (index: number) => {
  const [fx, fy] = SPOTS[index];
  const bx = 180 + (fx - 180) * 0.18;
  const by = MOUTH_Y + 2;
  const cx = bx + (fx - bx) * 0.12;
  const cy = (by + fy) / 2 + 8;
  // point on the quadratic curve at t = 0.55, for the leaf
  const t = 0.55;
  const lx = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * cx + t * t * fx;
  const ly = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * cy + t * t * fy;
  return { fx, fy, d: `M${bx} ${by} Q${cx} ${cy} ${fx} ${fy}`, lx, ly };
};

export const RoseBouquet: React.FC = () => {
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const done = count >= TOTAL;

  const burstAt = (fx: number, fy: number, particleCount: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    confetti({
      particleCount,
      spread: 55,
      startVelocity: 18,
      gravity: 0.7,
      scalar: 0.7,
      ticks: 90,
      origin: {
        x: (r.left + (fx / VB_W) * r.width) / window.innerWidth,
        y: (r.top + (fy / VB_H) * r.height) / window.innerHeight,
      },
      colors: ROSE_COLORS,
    });
  };

  const handleTap = () => {
    if (done) return;
    const next = count + 1;
    setCount(next);
    const [fx, fy] = SPOTS[count];
    window.setTimeout(() => burstAt(fx, fy, 12), 650);

    if (next === TOTAL) {
      // On a phone the date can sit under the sticky menu: bring the bouquet to the middle
      window.setTimeout(() => svgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
      window.setTimeout(() => {
        confetti({ particleCount: 110, spread: 110, startVelocity: 38, origin: { x: 0.5, y: 0.42 }, colors: ROSE_COLORS });
        window.setTimeout(
          () => confetti({ particleCount: 70, spread: 140, startVelocity: 22, gravity: 0.6, origin: { x: 0.5, y: 0.3 }, colors: ROSE_COLORS }),
          350,
        );
      }, 700);
    }
  };

  const reset = () => {
    setCount(0);
    setRound((r) => r + 1);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      <div className="text-center mb-4">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-rose-950 tracking-tight">Sənə Gül Buketi 🌹</h2>
        <p className="mt-1.5 text-sm text-rose-900/80">
          {done ? 'On iki gül, hamısı sənin üçün.' : count === 0 ? 'Vaza boşdur. Toxun və ilk gül açılsın.' : 'Toxunmağa davam et, buket dolur.'}
        </p>
      </div>

      <button
        type="button"
        onClick={handleTap}
        disabled={done}
        aria-label={done ? 'Buket hazırdır' : 'Vazaya toxun, yeni gül açılsın'}
        className={`relative w-full rounded-3xl bg-gradient-to-b from-white/90 to-pink-50/90 border border-pink-200/80 shadow-xl shadow-pink-100/60 px-2 pt-4 pb-2 select-none outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
          done ? 'cursor-default' : 'cursor-pointer active:scale-[0.99] transition-transform'
        }`}
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        {/* The date that appears when the bouquet is complete */}
        <div
          className={`absolute inset-x-0 top-3 text-center pointer-events-none ${done ? 'rose-date' : 'opacity-0'}`}
          style={{
            fontFamily: '"Great Vibes", "Playfair Display", cursive',
            fontSize: 'clamp(2.6rem, 13vw, 3.6rem)',
            lineHeight: 1,
            color: '#BE123C',
            filter: 'drop-shadow(0 0 10px rgba(244,63,94,0.45))',
          }}
          aria-hidden={!done}
        >
          12.11
        </div>

        <svg
          key={round}
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full h-auto block"
          role="img"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="vaseBody" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#F9A8D4" />
              <stop offset="0.35" stopColor="#FFF1F6" />
              <stop offset="0.7" stopColor="#FBCFE8" />
              <stop offset="1" stopColor="#E879A9" />
            </linearGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="180" cy="424" rx="74" ry="8" fill="rgba(159,18,57,0.14)" />

          {/* Stems and leaves are behind the vase rim */}
          {SPOTS.slice(0, count).map((_, i) => {
            const g = stemGeometry(i);
            const side = LEAF_SIDE[i];
            return (
              <g key={`stem-${i}`}>
                <path d={g.d} pathLength={1} fill="none" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" className="rose-stem" />
                <ellipse
                  cx={g.lx + side * 8}
                  cy={g.ly}
                  rx="9"
                  ry="3.8"
                  fill="#22C55E"
                  stroke="#166534"
                  strokeWidth="0.6"
                  transform={`rotate(${side * -28} ${g.lx + side * 8} ${g.ly})`}
                  className="rose-leaf"
                />
              </g>
            );
          })}

          {/* Vase */}
          <path
            d="M150 300 C 150 322 126 336 126 366 C 126 396 146 420 152 422 L 208 422 C 214 420 234 396 234 366 C 234 336 210 322 210 300 Z"
            fill="url(#vaseBody)"
            stroke="#DB2777"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          <ellipse cx="180" cy="300" rx="31" ry="7" fill="#FFF1F6" stroke="#DB2777" strokeOpacity="0.4" strokeWidth="1.2" />
          <ellipse cx="180" cy="301" rx="26" ry="4.6" fill="#9F1239" opacity="0.55" />
          <path d="M146 336 C 140 352 140 384 152 408" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M180 392 C 164 380 158 368 166 361 C 171 357 177 360 180 365 C 183 360 189 357 194 361 C 202 368 196 380 180 392 Z"
            fill="#F43F5E"
            opacity="0.85"
          />

          {/* Roses */}
          {SPOTS.slice(0, count).map(([fx, fy], i) => (
            <g key={`rose-${i}`} transform={`translate(${fx} ${fy})`}>
              <g className="rose-bloom">
                <Rose palette={PALETTES[i]} />
              </g>
            </g>
          ))}

          {/* Pulsing invitation while the vase is still empty */}
          {count === 0 && (
            <g className="rose-hint">
              <circle cx="180" cy="300" r="30" fill="none" stroke="#F43F5E" strokeWidth="2" />
              <circle cx="180" cy="300" r="30" fill="none" stroke="#F43F5E" strokeWidth="2" className="rose-hint-ring" />
            </g>
          )}
        </svg>
      </button>

      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center gap-1.5" aria-label={`${count} / ${TOTAL}`}>
          {Array.from({ length: TOTAL }).map((_, i) => (
            <span
              key={i}
              className={`block w-2.5 h-2.5 rounded-full transition-all duration-500 ${
                i < count ? 'bg-rose-500 scale-110' : 'bg-pink-200'
              }`}
            />
          ))}
        </div>
        <p className="text-xs font-medium text-rose-900/70 tabular-nums">
          {count} / {TOTAL}
        </p>
        {count > 0 && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-pink-200 text-xs font-semibold text-rose-900 shadow-xs transition-transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
            <span>Vazanı boşalt</span>
          </button>
        )}
      </div>
    </div>
  );
};
