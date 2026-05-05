'use client';

import React from 'react';

interface ScorePanelProps {
  score: number;
  level: number;
  chainCount: number;
  totalCleared: number;
}

interface StatRowProps {
  label: string;
  value: string | number;
}

function StatRow({ label, value }: StatRowProps) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xs font-bold tracking-widest" style={{ color: 'rgba(100,60,160,0.6)', fontSize: 10 }}>
        {label}
      </span>
      <span className="font-mono font-bold tabular-nums" style={{ fontSize: 18, color: '#2d1b69' }}>
        {value}
      </span>
    </div>
  );
}

export default function ScorePanel({ score, level, chainCount, totalCleared }: ScorePanelProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 p-3 rounded-xl"
      style={{
        background: 'rgba(255,255,255,0.7)',
        border: '1px solid rgba(160,120,220,0.25)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 4px 20px rgba(120,80,200,0.15)',
        minWidth: 80,
      }}
    >
      <StatRow label="SCORE" value={score.toLocaleString()} />
      <StatRow label="LEVEL" value={level} />
      <StatRow label="CLEARED" value={totalCleared} />

      {chainCount > 1 && (
        <div
          className="chain-popup font-black text-center"
          style={{
            color: '#fbbf24',
            fontSize: 20,
            textShadow: '0 0 12px #f59e0b',
            lineHeight: 1.1,
          }}
        >
          {chainCount}
          <br />
          <span style={{ fontSize: 11 }}>CHAIN!</span>
        </div>
      )}
    </div>
  );
}
