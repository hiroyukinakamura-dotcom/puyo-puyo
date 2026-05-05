'use client';

import React from 'react';

interface GameOverModalProps {
  score: number;
  level: number;
  totalCleared: number;
  maxChain: number;
  onRestart: () => void;
}

export default function GameOverModal({
  score,
  level,
  totalCleared,
  maxChain,
  onRestart,
}: GameOverModalProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-xl"
      style={{ background: 'rgba(200,180,240,0.6)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="flex flex-col items-center gap-5 p-6 rounded-2xl gameover-slide"
        style={{
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid rgba(160,120,220,0.3)',
          boxShadow: '0 8px 32px rgba(120,80,200,0.2)',
          minWidth: 200,
        }}
      >
        <h2
          className="font-black tracking-widest"
          style={{ color: '#dc2626', fontSize: 22 }}
        >
          GAME OVER
        </h2>

        <div className="flex flex-col gap-2 w-full">
          {[
            ['SCORE', score.toLocaleString()],
            ['LEVEL', level],
            ['CLEARED', totalCleared],
            ['MAX CHAIN', maxChain],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-center">
              <span className="text-xs font-bold tracking-wider" style={{ color: 'rgba(100,60,160,0.6)' }}>
                {label}
              </span>
              <span className="font-mono font-bold tabular-nums" style={{ color: '#2d1b69' }}>{value}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onRestart}
          className="w-full font-bold py-2 px-6 rounded-xl tracking-widest transition-all"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: 'white',
            fontSize: 13,
            boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
        >
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}
