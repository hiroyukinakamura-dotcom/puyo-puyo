'use client';

import React from 'react';
import { PuyoColor, AnimState } from '@/lib/puyo/types';

interface PuyoCellProps {
  color: PuyoColor;
  animState?: AnimState;
  isGhost?: boolean;
  size?: number;
  connectUp?: boolean;
  connectDown?: boolean;
  connectLeft?: boolean;
  connectRight?: boolean;
}

const PuyoCell = React.memo(function PuyoCell({
  color,
  animState = 'idle',
  isGhost = false,
  size = 48,
  connectUp = false,
  connectDown = false,
  connectLeft = false,
  connectRight = false,
}: PuyoCellProps) {
  if (color === 'empty') {
    return <div style={{ width: size, height: size }} />;
  }

  const borderRadius = [
    connectUp ? '4px' : '50%',
    connectRight ? '4px' : '50%',
    connectDown ? '4px' : '50%',
    connectLeft ? '4px' : '50%',
  ].join(' ');

  let animClass = '';
  if (animState === 'vanishing') animClass = 'puyo-vanishing';
  if (animState === 'landing') animClass = 'puyo-landing';

  return (
    <div
      style={{ width: size, height: size }}
      className="flex items-center justify-center"
    >
      <div
        data-color={color}
        className={`puyo-body ${animClass}`}
        style={{
          width: size - 4,
          height: size - 4,
          borderRadius,
          opacity: isGhost ? 0.35 : 1,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {/* shine highlight */}
        {!isGhost && (
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '20%',
              width: '35%',
              height: '35%',
              borderRadius: '50%',
              background: 'var(--puyo-shine)',
              opacity: 0.7,
            }}
          />
        )}
      </div>
    </div>
  );
});

export default PuyoCell;
