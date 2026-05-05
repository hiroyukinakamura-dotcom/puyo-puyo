import { useEffect, useRef } from 'react';
import { GamePhase } from '@/lib/puyo/types';
import { GameStateAction } from './useGameState';

const ACTIVE_PHASES = new Set<GamePhase>(['dropping', 'locking', 'vanishing']);
const MAX_DELTA_MS = 100;

export function useGameLoop(
  phase: GamePhase,
  dispatch: React.Dispatch<GameStateAction>
): void {
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (!ACTIVE_PHASES.has(phase)) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        lastTimeRef.current = null;
      }
      return;
    }

    const loop = (timestamp: number) => {
      if (!ACTIVE_PHASES.has(phaseRef.current)) {
        lastTimeRef.current = null;
        return;
      }

      const deltaMs =
        lastTimeRef.current === null
          ? 16
          : Math.min(timestamp - lastTimeRef.current, MAX_DELTA_MS);
      lastTimeRef.current = timestamp;

      dispatch({ type: 'TICK', deltaMs });
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, dispatch]);
}
