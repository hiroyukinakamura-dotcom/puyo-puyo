import { useEffect } from 'react';

export type GameAction =
  | 'moveLeft'
  | 'moveRight'
  | 'softDrop'
  | 'hardDrop'
  | 'rotateLeft'
  | 'rotateRight';

const KEY_MAP: Record<string, GameAction> = {
  ArrowLeft: 'moveLeft',
  ArrowRight: 'moveRight',
  ArrowDown: 'softDrop',
  ' ': 'hardDrop',
  z: 'rotateLeft',
  Z: 'rotateLeft',
  x: 'rotateRight',
  X: 'rotateRight',
};

const REPEAT_ALLOWED = new Set<GameAction>(['moveLeft', 'moveRight', 'softDrop']);

export function useKeyboard(onAction: (action: GameAction) => void, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      const action = KEY_MAP[e.key];
      if (!action) return;
      if (e.repeat && !REPEAT_ALLOWED.has(action)) return;
      e.preventDefault();
      onAction(action);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onAction, enabled]);
}
