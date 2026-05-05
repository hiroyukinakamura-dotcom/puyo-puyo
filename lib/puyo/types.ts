export type PuyoColor = 'red' | 'blue' | 'green' | 'yellow' | 'ojama' | 'empty';

export type AnimState = 'idle' | 'falling' | 'vanishing' | 'landing';

export interface PuyoCell {
  color: PuyoColor;
  animState: AnimState;
}

export const BOARD_COLS = 6;
export const BOARD_ROWS = 12;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS;

export type Board = readonly PuyoCell[];

export type Rotation = 0 | 1 | 2 | 3;

export interface ActivePuyo {
  axisRow: number;
  axisCol: number;
  rotation: Rotation;
  axisColor: PuyoColor;
  childColor: PuyoColor;
}

// [dRow, dCol] for rotation 0=up, 1=right, 2=down, 3=left
export const CHILD_OFFSETS: readonly [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

export interface NextPuyoPair {
  axisColor: PuyoColor;
  childColor: PuyoColor;
}

export interface VanishGroup {
  color: PuyoColor;
  indices: number[];
}

export interface ChainStep {
  chainCount: number;
  vanishGroups: VanishGroup[];
  scoreGain: number;
}

export type GamePhase =
  | 'idle'
  | 'dropping'
  | 'locking'
  | 'vanishing'
  | 'gameover';

export interface GameState {
  board: Board;
  activePuyo: ActivePuyo | null;
  nextPuyos: [NextPuyoPair, NextPuyoPair];
  phase: GamePhase;
  score: number;
  level: number;
  chainCount: number;
  maxChain: number;
  totalCleared: number;
  phaseTimer: number;
  dropTimer: number;
  lockResetCount: number;
  pendingChainSteps: ChainStep[];
}
