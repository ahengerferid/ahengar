import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';

/**
 * Small square photos fly in from every side and settle into a heart.
 * Tap a square to see the whole photo, large.
 */

const PHOTOS = [
  '/assets/aistudio/1000371687_50c10adb.jpg',
  '/assets/aistudio/1000256068_8bff3fa8.jpg',
  '/assets/aistudio/1000422037_e6683ab5.jpg',
  '/assets/aistudio/1000311004_1fe3ce19.jpg',
  '/assets/aistudio/1000348052_0ea24931.jpg',
  '/assets/aistudio/1000272157_350fe1e2.jpg',
  '/assets/aistudio/1000418304_cbe1bf56.jpg',
  '/assets/aistudio/1000438555_290aa56f.png',
  '/assets/aistudio/1000265758_1a3f76a5.jpg',
  '/assets/aistudio/1000363383_07ce57d8.jpg',
  '/assets/aistudio/1000462388_0afb6e6c.jpg',
];

const COLS = 11;
const ROWS = 10;
const X_MIN = -1.35;
const X_MAX = 1.35;
const Y_MIN = -1.12;
const Y_MAX = 1.34;
const STAGGER_MS = 26;
const FLIGHT_MS = 1150;

interface Tile {
  col: number;
  row: number;
  photo: number;
  fromX: number; // px offset the tile starts from
  fromY: number;
  rot: number;
  focusX: number; // where in the photo this square looks
  focusY: number;
  delay: number;
}

const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const buildTiles = (): Tile[] => {
  const rand = mulberry32(1211);
  const cells: Array<{ col: number; row: number }> = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = X_MIN + ((col + 0.5) / COLS) * (X_MAX - X_MIN);
      const y = Y_MAX - ((row + 0.5) / ROWS) * (Y_MAX - Y_MIN); // y grows upward in the formula
      const f = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
      if (f <= 0) cells.push({ col, row });
    }
  }
  // Tiles arrive from the outside in, a little scrambled
  const order = cells
    .map((c, i) => ({ c, key: i + rand() * 18 }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.c);

  return order.map((c, i) => {
    const a = rand() * Math.PI * 2;
    const dist = 380 + rand() * 360;
    return {
      col: c.col,
      row: c.row,
      photo: (c.col + c.row * 3) % PHOTOS.length,
      fromX: Math.cos(a) * dist,
      fromY: Math.sin(a) * dist,
      rot: (rand() - 0.5) * 540,
      focusX: 25 + rand() * 50,
      focusY: 15 + rand() * 55,
      delay: i * STAGGER_MS,
    };
  });
};

export const PhotoHeart: React.FC = () => {
  const tiles = useMemo(buildTiles, []);
  const [assembled, setAssembled] = useState(false);
  const [settled, setSettled] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const totalMs = tiles.length * STAGGER_MS + FLIGHT_MS;

  useEffect(() => {
    if (assembled) {
      const t = window.setTimeout(() => setSettled(true), totalMs);
      return () => window.clearTimeout(t);
    }
    setSettled(false);
  }, [assembled, totalMs]);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setAssembled(true), reduce ? 0 : 150);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % PHOTOS.length));
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + PHOTOS.length) % PHOTOS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const replay = () => {
    setAssembled(false);
    setOpen(null);
    window.setTimeout(() => setAssembled(true), 120);
  };

  const step = (dir: number) => setOpen((o) => (o === null ? o : (o + dir + PHOTOS.length) % PHOTOS.length));

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-rose-950 tracking-tight">Ürəyimiz Şəkillərdən 💗</h2>
        <p className="mt-1.5 text-sm text-rose-900/80">Hər kvadrata toxun, şəkil böyüsün.</p>
      </div>

      <div
        className="relative w-full rounded-3xl bg-gradient-to-b from-white/90 to-pink-50/90 border border-pink-200/80 shadow-xl shadow-pink-100/60 p-4 sm:p-6"
        style={{ overflow: 'hidden' }}
      >
        <div
          className={`relative mx-auto w-full ${settled ? 'heart-beat' : ''}`}
          style={{ aspectRatio: `${COLS} / ${ROWS}`, maxWidth: 460 }}
        >
          {tiles.map((t, i) => {
            const style: React.CSSProperties = {
              left: `${(t.col / COLS) * 100}%`,
              top: `${(t.row / ROWS) * 100}%`,
              width: `${100 / COLS}%`,
              height: `${100 / ROWS}%`,
              padding: 1.5,
              transform: assembled ? 'translate3d(0,0,0) rotate(0deg) scale(1)' : `translate3d(${t.fromX}px, ${t.fromY}px, 0) rotate(${t.rot}deg) scale(0.4)`,
              opacity: assembled ? 1 : 0,
              transition: assembled
                ? `transform ${FLIGHT_MS}ms cubic-bezier(0.18, 0.85, 0.25, 1) ${t.delay}ms, opacity 400ms ease ${t.delay}ms`
                : 'none',
            };
            return (
              <div key={i} className="absolute heart-tile" style={style}>
                <button
                  type="button"
                  onClick={() => setOpen(t.photo)}
                  aria-label={`${t.photo + 1}-ci şəkli böyüt`}
                  className="block w-full h-full rounded-[5px] overflow-hidden bg-pink-100 shadow-[0_1px_3px_rgba(159,18,57,0.35)] ring-1 ring-white/90 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-transform duration-200 hover:scale-[1.5] hover:z-20 relative"
                >
                  <img
                    src={PHOTOS[t.photo]}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                    style={{ objectPosition: `${t.focusX}% ${t.focusY}%` }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={replay}
        className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-pink-200 text-xs font-semibold text-rose-900 shadow-xs transition-transform active:scale-95 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
        <span>Yenidən topla</span>
      </button>

      {open !== null && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-rose-950/70 backdrop-blur-sm heart-overlay"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          <img
            key={open}
            src={PHOTOS[open]}
            alt=""
            className="heart-zoom max-w-full max-h-[82vh] rounded-2xl border-4 border-white shadow-2xl object-contain bg-white"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            aria-label="Əvvəlki şəkil"
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-rose-800 shadow-lg cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            aria-label="Növbəti şəkil"
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-rose-800 shadow-lg cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Bağla"
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-800 shadow-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs font-medium text-white/90 tabular-nums">
            {open + 1} / {PHOTOS.length}
          </span>
        </div>,
        document.body,
      )}
    </div>
  );
};
