import { Board, BOARD_COLS, BOARD_ROWS, BOARD_SIZE, PuyoCell, VanishGroup, ChainStep } from './types';
import { toIndex, toRowCol, inBounds } from './board';
import { calculateScore } from './score';

export function applyGravity(board: Board): Board {
  const next = [...(board as PuyoCell[])];
  for (let col = 0; col < BOARD_COLS; col++) {
    const stack: PuyoCell[] = [];
    for (let row = 0; row < BOARD_ROWS; row++) {
      const cell = next[toIndex(row, col)];
      if (cell.color !== 'empty') stack.push({ ...cell, animState: 'idle' });
    }
    for (let row = 0; row < BOARD_ROWS; row++) {
      const emptyCount = BOARD_ROWS - stack.length;
      next[toIndex(row, col)] =
        row < emptyCount
          ? { color: 'empty', animState: 'idle' }
          : stack[row - emptyCount];
    }
  }
  return next;
}

export function hasChanged(before: Board, after: Board): boolean {
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (before[i].color !== after[i].color) return true;
  }
  return false;
}

export function findConnectedGroups(board: Board): VanishGroup[] {
  const visited = new Uint8Array(BOARD_SIZE);
  const groups: VanishGroup[] = [];

  for (let i = 0; i < BOARD_SIZE; i++) {
    if (visited[i] || board[i].color === 'empty' || board[i].color === 'ojama') continue;

    const color = board[i].color;
    const indices: number[] = [];
    const queue = [i];
    visited[i] = 1;

    while (queue.length > 0) {
      const idx = queue.pop()!;
      indices.push(idx);
      const [row, col] = toRowCol(idx);
      const neighbors: [number, number][] = [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
      ];
      for (const [nr, nc] of neighbors) {
        if (!inBounds(nr, nc)) continue;
        const ni = toIndex(nr, nc);
        if (visited[ni] || board[ni].color !== color) continue;
        visited[ni] = 1;
        queue.push(ni);
      }
    }

    groups.push({ color, indices });
  }

  return groups;
}

export function findVanishGroups(board: Board): VanishGroup[] {
  const groups = findConnectedGroups(board);
  const qualifying = groups.filter((g) => g.indices.length >= 4);

  if (qualifying.length === 0) return [];

  // お邪魔ぷよ: 消えるグループに隣接するものを追加
  const vanishSet = new Set<number>();
  for (const g of qualifying) {
    for (const idx of g.indices) vanishSet.add(idx);
  }

  const ojamaIndices: number[] = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (board[i].color !== 'ojama') continue;
    const [row, col] = toRowCol(i);
    const neighbors: [number, number][] = [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ];
    for (const [nr, nc] of neighbors) {
      if (!inBounds(nr, nc)) continue;
      if (vanishSet.has(toIndex(nr, nc))) {
        ojamaIndices.push(i);
        break;
      }
    }
  }

  if (ojamaIndices.length > 0) {
    qualifying.push({ color: 'ojama', indices: ojamaIndices });
  }

  return qualifying;
}

export function applyVanish(board: Board, groups: VanishGroup[]): Board {
  const next = [...(board as PuyoCell[])];
  for (const g of groups) {
    for (const idx of g.indices) {
      next[idx] = { color: 'empty', animState: 'idle' };
    }
  }
  return next;
}

export function markVanishing(board: Board, groups: VanishGroup[]): Board {
  const next = [...(board as PuyoCell[])];
  for (const g of groups) {
    for (const idx of g.indices) {
      next[idx] = { ...next[idx], animState: 'vanishing' };
    }
  }
  return next;
}

export function calculateChain(board: Board): ChainStep[] {
  const steps: ChainStep[] = [];
  let current = board;
  let chainCount = 0;

  while (true) {
    const groups = findVanishGroups(current);
    if (groups.length === 0) break;
    chainCount++;
    const scoreGain = calculateScore(groups, chainCount);
    steps.push({ chainCount, vanishGroups: groups, scoreGain });
    current = applyVanish(current, groups);
    current = applyGravity(current);
  }

  return steps;
}
