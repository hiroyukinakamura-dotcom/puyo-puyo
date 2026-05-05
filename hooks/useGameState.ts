import { createContext, useContext, useReducer, useCallback } from 'react';
import { GameState, GamePhase, ActivePuyo, Board } from '@/lib/puyo/types';
import {
  createEmptyBoard,
  createNextPair,
  createActivePuyo,
  canPlace,
  moveLeft,
  moveRight,
  moveDown,
  tryRotate,
  rotateLeft,
  rotateRight,
  lockPuyo,
  getGhostRow,
  isGameOver,
} from '@/lib/puyo/board';
import { calculateChain, markVanishing, applyVanish, applyGravity } from '@/lib/puyo/physics';
import { calcLevel, calcDropInterval } from '@/lib/puyo/score';
import { GameAction } from './useKeyboard';

export type GameStateAction =
  | { type: 'START_GAME' }
  | { type: 'ACTION'; action: GameAction }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'RESTART' };

const LOCK_DELAY_MS = 300;
const VANISH_DELAY_MS = 400;
const MAX_LOCK_RESETS = 15;

function spawnNext(state: GameState): GameState {
  const [next1, next2] = state.nextPuyos;
  const active = createActivePuyo(next1);
  const newNextPuyos: [typeof next2, ReturnType<typeof createNextPair>] = [next2, createNextPair()];

  if (!canPlace(state.board, active)) {
    return { ...state, activePuyo: null, phase: 'gameover' };
  }

  return {
    ...state,
    activePuyo: active,
    nextPuyos: newNextPuyos,
    phase: 'dropping',
    dropTimer: 0,
    lockResetCount: 0,
  };
}

function handleLock(state: GameState): GameState {
  if (!state.activePuyo) return state;

  const board = lockPuyo(state.board, state.activePuyo);
  const chainSteps = calculateChain(board);

  if (chainSteps.length > 0) {
    const markedBoard = markVanishing(board, chainSteps[0].vanishGroups);
    return {
      ...state,
      board: markedBoard,
      activePuyo: null,
      phase: 'vanishing',
      phaseTimer: 0,
      pendingChainSteps: chainSteps,
      chainCount: 0,
    };
  }

  const newState = { ...state, board, activePuyo: null };
  if (isGameOver(board)) return { ...newState, phase: 'gameover' };
  return spawnNext(newState);
}

function handleTick(state: GameState, deltaMs: number): GameState {
  if (state.phase === 'dropping' && state.activePuyo) {
    const level = calcLevel(state.totalCleared);
    const interval = calcDropInterval(level);
    const dropTimer = state.dropTimer + deltaMs;

    if (dropTimer >= interval) {
      const next = moveDown(state.activePuyo);
      if (canPlace(state.board, next)) {
        return { ...state, activePuyo: next, dropTimer: dropTimer - interval };
      } else {
        return { ...state, phase: 'locking', phaseTimer: 0, dropTimer: 0 };
      }
    }
    return { ...state, dropTimer };
  }

  if (state.phase === 'locking') {
    const phaseTimer = state.phaseTimer + deltaMs;
    if (phaseTimer >= LOCK_DELAY_MS) {
      return handleLock(state);
    }
    // Check if puyo can still move down (it might have been moved away from wall)
    if (state.activePuyo && canPlace(state.board, moveDown(state.activePuyo))) {
      return { ...state, phase: 'dropping', phaseTimer: 0 };
    }
    return { ...state, phaseTimer };
  }

  if (state.phase === 'vanishing') {
    const phaseTimer = state.phaseTimer + deltaMs;
    if (phaseTimer >= VANISH_DELAY_MS) {
      const [current, ...rest] = state.pendingChainSteps;
      const cleared = current.vanishGroups.reduce((s, g) => s + g.indices.length, 0);
      let board = applyVanish(state.board, current.vanishGroups);
      board = applyGravity(board);

      const totalCleared = state.totalCleared + cleared;
      const score = state.score + current.scoreGain;
      const chainCount = current.chainCount;
      const maxChain = Math.max(state.maxChain, chainCount);
      const level = calcLevel(totalCleared);

      if (rest.length > 0) {
        const markedBoard = markVanishing(board, rest[0].vanishGroups);
        return {
          ...state,
          board: markedBoard,
          score,
          totalCleared,
          chainCount,
          maxChain,
          level,
          pendingChainSteps: rest,
          phaseTimer: 0,
        };
      }

      const newState = {
        ...state,
        board,
        score,
        totalCleared,
        chainCount,
        maxChain,
        level,
        pendingChainSteps: [],
        activePuyo: null,
      };
      if (isGameOver(board)) return { ...newState, phase: 'gameover' };
      return spawnNext(newState);
    }
    return { ...state, phaseTimer };
  }

  return state;
}

function handleAction(state: GameState, action: GameAction): GameState {
  if (!state.activePuyo) return state;
  const { board, activePuyo: puyo } = state;

  if (action === 'moveLeft') {
    const next = moveLeft(puyo);
    if (!canPlace(board, next)) return state;
    const resetLock =
      state.phase === 'locking' && state.lockResetCount < MAX_LOCK_RESETS
        ? { phaseTimer: 0, lockResetCount: state.lockResetCount + 1 }
        : {};
    return { ...state, activePuyo: next, ...resetLock };
  }

  if (action === 'moveRight') {
    const next = moveRight(puyo);
    if (!canPlace(board, next)) return state;
    const resetLock =
      state.phase === 'locking' && state.lockResetCount < MAX_LOCK_RESETS
        ? { phaseTimer: 0, lockResetCount: state.lockResetCount + 1 }
        : {};
    return { ...state, activePuyo: next, ...resetLock };
  }

  if (action === 'softDrop') {
    const next = moveDown(puyo);
    if (!canPlace(board, next)) return state;
    return { ...state, activePuyo: next, dropTimer: 0 };
  }

  if (action === 'hardDrop') {
    let current = puyo;
    while (true) {
      const next = moveDown(current);
      if (!canPlace(board, next)) break;
      current = next;
    }
    return handleLock({ ...state, activePuyo: current });
  }

  if (action === 'rotateLeft') {
    const newRot = ((puyo.rotation + 3) % 4) as typeof puyo.rotation;
    const next = tryRotate(board, puyo, newRot);
    if (!next) return state;
    return { ...state, activePuyo: next };
  }

  if (action === 'rotateRight') {
    const newRot = ((puyo.rotation + 1) % 4) as typeof puyo.rotation;
    const next = tryRotate(board, puyo, newRot);
    if (!next) return state;
    return { ...state, activePuyo: next };
  }

  return state;
}

function createInitialState(): GameState {
  return {
    board: createEmptyBoard(),
    activePuyo: null,
    nextPuyos: [createNextPair(), createNextPair()],
    phase: 'idle',
    score: 0,
    level: 1,
    chainCount: 0,
    maxChain: 0,
    totalCleared: 0,
    phaseTimer: 0,
    dropTimer: 0,
    lockResetCount: 0,
    pendingChainSteps: [],
  };
}

function gameReducer(state: GameState, action: GameStateAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return spawnNext(state);
    case 'ACTION':
      if (state.phase !== 'dropping' && state.phase !== 'locking') return state;
      return handleAction(state, action.action);
    case 'TICK':
      return handleTick(state, action.deltaMs);
    case 'RESTART':
      return spawnNext(createInitialState());
    default:
      return state;
  }
}

export interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameStateAction>;
  ghostRow: number | null;
}

import React from 'react';

export const GameContext = createContext<GameContextValue | null>(null);

export function useGameContext(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext must be used within GameProvider');
  return ctx;
}

export { gameReducer, createInitialState };
