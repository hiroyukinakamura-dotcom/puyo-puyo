'use client';

import { useCallback } from 'react';
import { useGameContext } from '@/hooks/useGameState';
import { GameProvider } from '@/components/game/GameProvider';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useKeyboard, GameAction } from '@/hooks/useKeyboard';
import GameBoard from '@/components/game/GameBoard';
import NextPuyo from '@/components/game/NextPuyo';
import ScorePanel from '@/components/game/ScorePanel';
import GameOverModal from '@/components/game/GameOverModal';

function GameScene() {
  const { state, dispatch, ghostRow } = useGameContext();

  useGameLoop(state.phase, dispatch);

  const onAction = useCallback(
    (action: GameAction) => dispatch({ type: 'ACTION', action }),
    [dispatch]
  );
  useKeyboard(onAction, state.phase === 'dropping' || state.phase === 'locking');

  const isIdle = state.phase === 'idle';

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center gap-6 p-4"
      style={{ background: 'linear-gradient(135deg, #fce4ff 0%, #e8d5ff 40%, #d5e8ff 100%)' }}
    >
      <h1
        className="font-black tracking-widest select-none"
        style={{
          fontSize: 28,
          background: 'linear-gradient(90deg, #c026d3, #7c3aed, #2563eb)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        PUYO PUYO
      </h1>

      <div className="flex items-start gap-4">
        <ScorePanel
          score={state.score}
          level={state.level}
          chainCount={state.chainCount}
          totalCleared={state.totalCleared}
        />

        <div className="relative">
          <GameBoard
            board={state.board}
            activePuyo={state.activePuyo}
            ghostRow={ghostRow}
          />
          {state.phase === 'gameover' && (
            <GameOverModal
              score={state.score}
              level={state.level}
              totalCleared={state.totalCleared}
              maxChain={state.maxChain}
              onRestart={() => dispatch({ type: 'RESTART' })}
            />
          )}
        </div>

        <NextPuyo pairs={state.nextPuyos} />
      </div>

      {isIdle && (
        <button
          onClick={() => dispatch({ type: 'START_GAME' })}
          className="font-bold py-3 px-10 rounded-2xl tracking-widest transition-all"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: 'white',
            fontSize: 15,
            boxShadow: '0 4px 24px rgba(99,102,241,0.5)',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
        >
          START GAME
        </button>
      )}

      {isIdle && (
        <p className="text-xs tracking-wider" style={{ color: 'rgba(80,40,120,0.5)' }}>
          ← → 移動　Z/X 回転　↓ 加速　Space 即落下
        </p>
      )}
    </main>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <GameScene />
    </GameProvider>
  );
}
