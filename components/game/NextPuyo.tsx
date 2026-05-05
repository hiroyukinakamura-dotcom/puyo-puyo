'use client';

import React from 'react';
import { NextPuyoPair } from '@/lib/puyo/types';
import PuyoCell from './PuyoCell';

interface NextPuyoProps {
  pairs: [NextPuyoPair, NextPuyoPair];
}

interface PairDisplayProps {
  pair: NextPuyoPair;
  size: number;
  label: string;
}

function PairDisplay({ pair, size, label }: PairDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className="text-xs font-bold tracking-widest"
        style={{ color: 'rgba(100,60,160,0.6)', fontSize: 10 }}
      >
        {label}
      </span>
      <div className="flex flex-col">
        <PuyoCell color={pair.axisColor} size={size} />
        <PuyoCell color={pair.childColor} size={size} />
      </div>
    </div>
  );
}

export default function NextPuyo({ pairs }: NextPuyoProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 p-3 rounded-xl"
      style={{
        background: 'rgba(255,255,255,0.7)',
        border: '1px solid rgba(160,120,220,0.25)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 4px 20px rgba(120,80,200,0.15)',
        minWidth: 72,
      }}
    >
      <PairDisplay pair={pairs[0]} size={44} label="NEXT" />
      <PairDisplay pair={pairs[1]} size={32} label="NEXT" />
    </div>
  );
}
