'use client';

import React from 'react';
import { Board, ActivePuyo, BOARD_COLS, BOARD_ROWS, PuyoColor } from '@/lib/puyo/types';
import { getChildPosition } from '@/lib/puyo/board';
import PuyoCell from './PuyoCell';

const CELL_SIZE = 48;

interface GameBoardProps {
  board: Board;
  activePuyo: ActivePuyo | null;
  ghostRow: number | null;
}

function getActiveCells(puyo: ActivePuyo): Array<{ row: number; col: number; color: PuyoColor }> {
  const [cr, cc] = getChildPosition(puyo);
  return [
    { row: puyo.axisRow, col: puyo.axisCol, color: puyo.axisColor },
    { row: cr, col: cc, color: puyo.childColor },
  ];
}

export default function GameBoard({ board, activePuyo, ghostRow }: GameBoardProps) {
  const width = BOARD_COLS * CELL_SIZE;
  const height = BOARD_ROWS * CELL_SIZE;

  const activeCells = activePuyo ? getActiveCells(activePuyo) : [];
  const ghostCells =
    activePuyo && ghostRow !== null && ghostRow !== activePuyo.axisRow
      ? getActiveCells({ ...activePuyo, axisRow: ghostRow })
      : [];

  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        width,
        height,
        background: 'rgba(255,255,255,0.55)',
        border: '1px solid rgba(160,120,220,0.25)',
        boxShadow: '0 8px 40px rgba(120,80,200,0.2), inset 0 0 20px rgba(255,255,255,0.3)',
      }}
    >
      {/* Grid background lines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(120,80,200,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(120,80,200,0.08) 1px, transparent 1px)
          `,
          backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
        }}
      />

      {/* Board cells */}
      <div
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${BOARD_COLS}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${BOARD_ROWS}, ${CELL_SIZE}px)`,
        }}
      >
        {board.map((cell, i) => (
          <PuyoCell
            key={i}
            color={cell.color}
            animState={cell.animState}
            size={CELL_SIZE}
          />
        ))}
      </div>

      {/* Ghost puyo overlay */}
      {ghostCells.map((c, i) => (
        <div
          key={`ghost-${i}`}
          className="absolute"
          style={{
            left: c.col * CELL_SIZE,
            top: c.row * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }}
        >
          <PuyoCell color={c.color} isGhost size={CELL_SIZE} />
        </div>
      ))}

      {/* Active puyo overlay */}
      {activeCells.map((c, i) => (
        <div
          key={`active-${i}`}
          className="absolute"
          style={{
            left: c.col * CELL_SIZE,
            top: c.row * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }}
        >
          <PuyoCell color={c.color} size={CELL_SIZE} />
        </div>
      ))}
    </div>
  );
}
