import React, { useEffect, useRef } from 'react';

/**
 * Living effects drawn on top of a revealed memory photo.
 * Each photo gets its own mood. Cards 1, 5 and 8 are intentionally left out.
 *
 *  2  Qış Gecəsi          -> yumşaq qar yağır
 *  3  Şirin Anlar         -> yuxarı qalxan ürəklər
 *  4  Uşaq Kimi Şən       -> rəngli sabun köpükləri
 *  6  Gözlərindəki Ulduz  -> sayrışan ulduzlar və axan ulduz
 *  7  Hər Baxışında       -> qızılgül ləçəkləri
 *
 * Toxunduqda / sürüşdürdükdə eyni effektdən kiçik partlayış çıxır.
 */

type Kind = 'snow' | 'hearts' | 'bubbles' | 'stars' | 'petals';

const KIND_BY_ID: Record<number, Kind> = {
  2: 'snow',
  3: 'hearts',
  4: 'bubbles',
  6: 'stars',
  7: 'petals',
};

export const hasPhotoEffect = (id: number) => id in KIND_BY_ID;

const TINT: Record<Kind, string> = {
  snow: 'linear-gradient(180deg, rgba(186,230,253,0.22) 0%, rgba(255,255,255,0) 45%, rgba(251,207,232,0.16) 100%)',
  hearts: 'radial-gradient(120% 70% at 50% 110%, rgba(251,113,133,0.30) 0%, rgba(251,113,133,0) 60%)',
  bubbles: 'radial-gradient(90% 60% at 0% 0%, rgba(253,224,71,0.28) 0%, rgba(253,224,71,0) 60%), radial-gradient(80% 60% at 100% 100%, rgba(244,114,182,0.22) 0%, rgba(244,114,182,0) 60%)',
  stars: 'radial-gradient(75% 75% at 50% 45%, rgba(20,10,50,0) 55%, rgba(20,10,50,0.55) 100%)',
  petals: 'radial-gradient(85% 85% at 50% 50%, rgba(255,228,236,0) 55%, rgba(225,29,72,0.20) 100%)',
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  age: number;
  life: number;
  ph: number;
  sway: number;
  color: string;
  burst: boolean;
}

interface Streak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const PETAL_COLORS = ['#E11D48', '#F43F5E', '#FB7185', '#BE123C', '#FDA4AF'];
const HEART_COLORS = ['#FB7185', '#F43F5E', '#FDA4AF', '#FFE4E6', '#E11D48'];

function makeParticle(kind: Kind, w: number, h: number, initial: boolean): Particle {
  const k = h / 420;
  const p: Particle = {
    x: rand(0, w),
    y: 0,
    vx: 0,
    vy: 0,
    r: 3,
    rot: rand(0, Math.PI * 2),
    vr: 0,
    age: 0,
    life: Infinity,
    ph: rand(0, Math.PI * 2),
    sway: 0,
    color: '#fff',
    burst: false,
  };
  switch (kind) {
    case 'snow':
      p.y = initial ? rand(0, h) : -8;
      p.vy = rand(18, 42) * k;
      p.r = rand(1.2, 3.6);
      p.sway = rand(6, 16);
      break;
    case 'hearts':
      p.y = initial ? rand(0, h) : h + 12;
      p.vy = -rand(26, 58) * k;
      p.r = rand(4, 10);
      p.sway = rand(8, 18);
      p.life = rand(6, 10);
      p.age = initial ? rand(0, p.life * 0.8) : 0;
      p.color = HEART_COLORS[Math.floor(rand(0, HEART_COLORS.length))];
      break;
    case 'bubbles':
      p.y = initial ? rand(0, h) : h + 20;
      p.vy = -rand(22, 48) * k;
      p.r = rand(6, 18);
      p.sway = rand(8, 20);
      p.life = rand(7, 12);
      p.age = initial ? rand(0, p.life * 0.8) : 0;
      p.color = `${Math.floor(rand(0, 360))}`;
      break;
    case 'stars':
      p.x = rand(0, w);
      p.y = rand(0, h);
      p.r = rand(1.2, 3.4);
      p.ph = rand(0, Math.PI * 2);
      p.vr = rand(1.2, 3.2); // twinkle speed
      break;
    case 'petals':
      p.y = initial ? rand(0, h) : -12;
      p.vy = rand(24, 50) * k;
      p.r = rand(5, 10);
      p.vr = rand(-1.6, 1.6);
      p.sway = rand(14, 30);
      p.color = PETAL_COLORS[Math.floor(rand(0, PETAL_COLORS.length))];
      break;
  }
  return p;
}

function makeBurst(kind: Kind, x: number, y: number): Particle {
  const p = makeParticle(kind, 0, 420, false);
  p.x = x;
  p.y = y;
  p.burst = true;
  p.age = 0;
  const a = rand(0, Math.PI * 2);
  const s = rand(20, 90);
  p.vx = Math.cos(a) * s;
  p.vy = Math.sin(a) * s;
  p.life = rand(1.1, 2.0);
  p.sway = 0;
  if (kind === 'hearts') {
    p.vy = -rand(30, 90);
    p.r = rand(5, 11);
  } else if (kind === 'bubbles') {
    p.vy = -rand(20, 70);
    p.r = rand(5, 13);
  } else if (kind === 'stars') {
    p.vr = 0;
    p.r = rand(1.5, 3.6);
  } else if (kind === 'snow') {
    p.vy = -rand(10, 50);
    p.r = rand(1.5, 3.2);
  } else if (kind === 'petals') {
    p.vy = rand(-30, 20);
    p.r = rand(5, 9);
  }
  return p;
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.7, -s * 1.1, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.7, -s * 1.1, s * 1.4, -s * 0.1, 0, s * 0.9);
  ctx.closePath();
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.22;
    const ang = (i * Math.PI) / 4;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

interface PhotoEffectProps {
  id: number;
}

export const PhotoEffect: React.FC<PhotoEffectProps> = ({ id }) => {
  const kind = KIND_BY_ID[id];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement?.parentElement; // the photo container
    if (!kind || !canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let parts: Particle[] = [];
    let streaks: Streak[] = [];
    let nextStreak = rand(1.5, 3);
    let raf = 0;
    let last = 0;
    let visible = true;

    const targetCount = () => {
      const area = (w * h) / (280 * 350);
      const base = { snow: 55, hearts: 12, bubbles: 14, stars: 34, petals: 14 }[kind];
      return Math.max(6, Math.round(base * area));
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ambient = parts.filter((p) => !p.burst);
      const need = targetCount();
      if (ambient.length < need) {
        for (let i = ambient.length; i < need; i++) parts.push(makeParticle(kind, w, h, true));
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        let alpha = 0.9;
        if (kind === 'stars' && !p.burst) {
          alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.ph));
        } else if (p.burst) {
          alpha = Math.max(0, 1 - p.age / p.life);
        } else if (p.life !== Infinity) {
          alpha = Math.min(1, p.age / 0.9) * Math.min(1, (p.life - p.age) / 1.4) * 0.9;
        } else {
          alpha = Math.min(1, p.age / 0.8) * 0.85;
        }
        if (alpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        switch (kind) {
          case 'snow': {
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r * 1.8);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.r * 1.8, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'hearts': {
            ctx.rotate(Math.sin(p.ph) * 0.35);
            ctx.fillStyle = p.color;
            ctx.shadowColor = 'rgba(244,63,94,0.55)';
            ctx.shadowBlur = 8;
            drawHeart(ctx, p.r);
            break;
          }
          case 'bubbles': {
            const hue = Number(p.color);
            ctx.fillStyle = `hsla(${hue}, 85%, 80%, 0.16)`;
            ctx.strokeStyle = `hsla(${hue}, 90%, 78%, 0.85)`;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, p.r * 0.68, Math.PI * 1.15, Math.PI * 1.6);
            ctx.stroke();
            break;
          }
          case 'stars': {
            ctx.fillStyle = '#FFF7D6';
            ctx.shadowColor = 'rgba(255,240,180,0.95)';
            ctx.shadowBlur = 10;
            ctx.rotate(p.burst ? p.age * 2 : 0);
            drawStar(ctx, p.r * (p.burst ? 1 + p.age : 2.2));
            break;
          }
          case 'petals': {
            ctx.rotate(p.rot);
            const g = ctx.createLinearGradient(-p.r, 0, p.r, 0);
            g.addColorStop(0, p.color);
            g.addColorStop(1, '#FFE4E6');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r, p.r * (0.45 + 0.25 * Math.abs(Math.sin(p.ph))), 0, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
        }
        ctx.restore();
      }

      for (const s of streaks) {
        const t = s.age / s.life;
        const len = 70;
        const nx = s.vx / Math.hypot(s.vx, s.vy);
        const ny = s.vy / Math.hypot(s.vx, s.vy);
        const g = ctx.createLinearGradient(s.x, s.y, s.x - nx * len, s.y - ny * len);
        g.addColorStop(0, `rgba(255,250,220,${1 - t})`);
        g.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - nx * len, s.y - ny * len);
        ctx.stroke();
      }
    };

    const update = (dt: number) => {
      const need = targetCount();
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        p.ph += dt * (kind === 'stars' && !p.burst ? p.vr : kind === 'petals' ? 2.2 : 1.6);
        if (!(kind === 'stars' && !p.burst)) {
          p.x += (p.vx + Math.sin(p.ph) * p.sway) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
        }
        if (p.burst) {
          if (p.age > p.life) parts.splice(i, 1);
          continue;
        }
        const outBottom = p.vy > 0 && p.y > h + 14;
        const outTop = p.vy < 0 && p.y < -20;
        if (outBottom || outTop || p.age > p.life) parts[i] = makeParticle(kind, w, h, false);
      }
      const ambient = parts.reduce((n, p) => n + (p.burst ? 0 : 1), 0);
      if (ambient < need) parts.push(makeParticle(kind, w, h, false));
      if (parts.length > need + 80) parts = parts.filter((p) => !p.burst).concat(parts.filter((p) => p.burst).slice(-60));

      if (kind === 'stars') {
        nextStreak -= dt;
        if (nextStreak <= 0) {
          nextStreak = rand(3.5, 7);
          const fromLeft = Math.random() > 0.5;
          streaks.push({
            x: fromLeft ? rand(0, w * 0.4) : rand(w * 0.6, w),
            y: rand(0, h * 0.35),
            vx: (fromLeft ? 1 : -1) * rand(260, 360),
            vy: rand(110, 190),
            age: 0,
            life: 0.9,
          });
        }
        for (let i = streaks.length - 1; i >= 0; i--) {
          const s = streaks[i];
          s.age += dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.age > s.life) streaks.splice(i, 1);
        }
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || w === 0) {
        last = t;
        return;
      }
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      update(dt);
      draw();
    };

    const spawnAt = (clientX: number, clientY: number, count: number) => {
      const rect = host.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      for (let i = 0; i < count; i++) parts.push(makeBurst(kind, x, y));
    };

    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 70) return;
      lastMove = now;
      spawnAt(e.clientX, e.clientY, 1);
    };
    const onDown = (e: PointerEvent) => spawnAt(e.clientX, e.clientY, 9);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    if (reduceMotion) {
      // One calm still frame, no animation loop.
      draw();
    } else {
      raf = requestAnimationFrame(frame);
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerdown', onDown);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
    };
  }, [kind]);

  if (!kind) return null;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: TINT[kind] }} />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
