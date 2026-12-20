import React, { useMemo } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  dur: string;
  delay: string;
  color: string;
}

export const Starfield: React.FC = () => {
  const stars = useMemo<Star[]>(() => {
    // Deterministic cosmic starfield (zero runtime randomness flicker)
    const result: Star[] = [];
    const palette = ['#EDE9FE', '#C4B5FD', '#A5B4FC', '#F5F3FF', '#BAE6FD'];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 64; i++) {
      result.push({
        x: Math.round(rand() * 1000) / 10,
        y: Math.round(rand() * 1000) / 10,
        size: rand() > 0.85 ? 2.6 : rand() > 0.5 ? 1.8 : 1.2,
        dur: `${(3.2 + rand() * 4.5).toFixed(1)}s`,
        delay: `${(rand() * 4).toFixed(1)}s`,
        color: palette[Math.floor(rand() * palette.length)],
      });
    }
    return result;
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {stars.map((s, idx) => (
        <span
          key={idx}
          className="animate-star-twinkle absolute rounded-full"
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.color,
              '--twinkle-dur': s.dur,
              '--twinkle-delay': s.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
