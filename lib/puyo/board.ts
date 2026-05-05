import {
  ActivePuyo,
  Board,
  BOARD_COLS,
  BOARD_ROWS,
  BOARD_SIZE,
  CHILD_OFFSETS,
  NextPuyoPair,
  PuyoCell,
  PuyoColor,
  Rotation,
} from './types';

export function toIndex(row: number, col: number): number {
  return row * BOARD_COLS + col;
}

export function toRowCol(index: number): [number, number] {
  return [Math.floor(index / BOARD_COLS), index % BOARD_COLS];
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => ({
    color: 'empty' as PuyoColor,
    animState: 'idle' as const,
  }));
}

export function getCell(board: Board, row: number, col: number): PuyoCell {
  if (!inBounds(row, col)) return { color: 'empty', animState: 'idle' };
  return board[toIndex(row, col)];
}

export function setCell(board: Board, row: number, col: number, cell: PuyoCell): Board {
  const idx = toIndex(row, col);
  const arr = board as PuyoCell[];
  const next = [...arr];
  next[idx] = cell;
  return next;
}

export function setCells(board: Board, updates: Array<[number, number, PuyoCell]>): Board {
  const next = [...(board as PuyoCell[])];
  for (const [row, col, cell] of updates) {
    next[toIndex(row, col)] = cell;
  }
  return next;
}

export function getChildPosition(puyo: ActivePuyo): [number, number] {
  const [dr, dc] = CHILD_OFFSETS[puyo.rotation];
  return [puyo.axisRow + dr, puyo.axisCol + dc];
}

export function canPlace(board: Board, puyo: ActivePuyo): boolean {
  const { axisRow, axisCol } = puyo;
  if (!inBounds(axisRow, axisCol)) return false;
  if (getCell(board, axisRow, axisCol).color !== 'empty') return false;

  const [cr, cc] = getChildPosition(puyo);
  if (!inBounds(cr, cc)) return false;
  if (getCell(board, cr, cc).color !== 'empty') return false;

  return true;
}

export function moveLeft(puyo: ActivePuyo): ActivePuyo {
  return { ...puyo, axisCol: puyo.axisCol - 1 };
}

export function moveRight(puyo: ActivePuyo): ActivePuyo {
  return { ...puyo, axisCol: puyo.axisCol + 1 };
}

export function moveDown(puyo: ActivePuyo): ActivePuyo {
  return { ...puyo, axisRow: puyo.axisRow + 1 };
}

export function rotateRight(puyo: ActivePuyo): ActivePuyo {
  return { ...puyo, rotation: ((puyo.rotation + 1) % 4) as Rotation };
}

export function rotateLeft(puyo: ActivePuyo): ActivePuyo {
  return { ...puyo, rotation: ((puyo.rotation + 3) % 4) as Rotation };
}

export function tryRotate(
  board: Board,
  puyo: ActivePuyo,
  newRotation: Rotation
): ActivePuyo | null {
  const candidate = { ...puyo, rotation: newRotation };
  for (const colOffset of [0, -1, 1]) {
    const shifted = { ...candidate, axisCol: candidate.axisCol + colOffset };
    if (canPlace(board, shifted)) return shifted;
  }
  return null;
}

export function lockPuyo(board: Board, puyo: ActivePuyo): Board {
  const [cr, cc] = getChildPosition(puyo);
  return setCells(board, [
    [puyo.axisRow, puyo.axisCol, { color: puyo.axisColor, animState: 'landing' }],
    [cr, cc, { color: puyo.childColor, animState: 'landing' }],
  ]);
}

export function getGhostRow(board: Board, puyo: ActivePuyo): number {
  let ghostPuyo = puyo;
  while (true) {
    const next = moveDown(ghostPuyo);
    if (!canPlace(board, next)) break;
    ghostPuyo = next;
  }
  return ghostPuyo.axisRow;
}

export function isGameOver(board: Board): boolean {
  // 生成位置の上部（col=2, 3, row=0, 1）にぷよがあればゲームオーバー
  return (
    getCell(board, 0, 2).color !== 'empty' ||
    getCell(board, 0, 3).color !== 'empty'
  );
}

const PUYO_COLORS: PuyoColor[] = ['red', 'blue', 'green', 'yellow'];

export function randomPuyoColor(): PuyoColor {
  return PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)];
}

export function createNextPair(): NextPuyoPair {
  return {
    axisColor: randomPuyoColor(),
    childColor: randomPuyoColor(),
  };
}

export function createActivePuyo(pair: NextPuyoPair): ActivePuyo {
  return {
    axisRow: 1,
    axisCol: 2,
    rotation: 0,
    axisColor: pair.axisColor,
    childColor: pair.childColor,
  };
}
