import { VanishGroup } from './types';

const CHAIN_BONUS = [
  0, 8, 16, 32, 64, 96, 128, 160, 192, 224,
  256, 288, 320, 352, 384, 416, 448, 480, 512, 999,
] as const;

const COLOR_BONUS = [0, 0, 3, 6, 12, 24] as const;

const GROUP_BONUS = [0, 0, 2, 3, 4, 5, 6, 7, 10] as const;

export function calculateScore(groups: VanishGroup[], chainCount: number): number {
  const puyoCount = groups.reduce((sum, g) => sum + g.indices.length, 0);
  const colorCount = new Set(groups.filter((g) => g.color !== 'ojama').map((g) => g.color)).size;
  const groupCount = groups.filter((g) => g.color !== 'ojama').length;

  const chainBonus = CHAIN_BONUS[Math.min(chainCount - 1, 19)];
  const colorBonus = COLOR_BONUS[Math.min(colorCount, 5)];
  const groupBonus = GROUP_BONUS[Math.min(groupCount, 8)];
  const bonus = Math.max(1, chainBonus + colorBonus + groupBonus);

  return puyoCount * 10 * bonus;
}

export function calcLevel(totalCleared: number): number {
  return Math.min(20, Math.floor(totalCleared / 30) + 1);
}

export function calcDropInterval(level: number): number {
  return Math.max(100, 1000 - (level - 1) * 50);
}
