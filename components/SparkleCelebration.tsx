import React from 'react';

const SparkleCelebration: React.FC = () => {
  const sparkleCount = 20;
  const colors = ['#fde68a', '#86efac', '#93c5fd', '#c4b5fd'];

  const sparkles = Array.from({ length: sparkleCount }).map((_, i) => {
    const style: React.CSSProperties = {
      left: `${Math.random() * 100}%`,
      bottom: `${Math.random() * 20}%`, // Start near the bottom
      color: colors[Math.floor(Math.random() * colors.length)],
      animationDelay: `${Math.random() * 0.5}s`,
      fontSize: `${Math.random() * 1 + 0.5}rem`, // Vary size
    };
    return (
      <div
        key={i}
        className="sparkle absolute pointer-events-none"
        style={style}
      >
        ★
      </div>
    );
  });

  return <div className="absolute inset-0 z-50 overflow-hidden">{sparkles}</div>;
};

export default SparkleCelebration;