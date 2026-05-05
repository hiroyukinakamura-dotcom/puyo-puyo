'use client';

import React, { useReducer } from 'react';
import { GameContext, GameContextValue, gameReducer, createInitialState } from '@/hooks/useGameState';
import { getGhostRow } from '@/lib/puyo/board';

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, createInitialState());

  const ghostRow =
    state.activePuyo && state.phase !== 'idle'
      ? getGhostRow(state.board, state.activePuyo)
      : null;

  const value: GameContextValue = { state, dispatch, ghostRow };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
