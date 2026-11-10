import React, { useMemo } from 'react';

export const FloatingParticles: React.FC = () => {
  const particles = useMemo(() => {
    return [...Array(20)].map((_, i) => ({
      id: i,
      left: `${(i * 5.1) % 100}%`,
      top: `${(i * 7.3) % 100}%`,
      size: (i % 3) + 2,
      duration: 12 + (i % 8) * 2,
      delay: (i * 0.7) % 6,
      isHeart: i % 4 === 0,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute opacity-30 select-none animate-pulse"
          style={{
            left: p.left,
            top: p.top,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.isHeart ? (
            <span className="text-rose-400 text-xs sm:text-sm">♥</span>
          ) : (
            <div
              className="rounded-full bg-amber-300"
              style={{ width: `${p.size}px`, height: `${p.size}px` }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
