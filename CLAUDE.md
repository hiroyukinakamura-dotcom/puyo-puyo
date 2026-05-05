# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

Type checking: `npx tsc --noEmit`

## Architecture

Next.js 16 App Router project with React 19, TypeScript, and Tailwind CSS v4.

- `app/` — App Router: `layout.tsx` is the root layout (Geist font, global CSS), `page.tsx` is the home route. Add new routes as `app/<route>/page.tsx`.
- `app/globals.css` — Global styles using Tailwind v4 (`@import "tailwindcss"` syntax, not `@tailwind` directives).
- Path alias `@/*` maps to the repo root (e.g. `@/app/...`, `@/components/...`).

## Key notes

- **Tailwind CSS v4**: Configuration is done via CSS (`@theme` in globals.css), not `tailwind.config.js`.
- **Next.js 16 breaking changes**: APIs may differ from training data. Check `node_modules/next/dist/docs/` before writing Next.js-specific code.
- No test framework is configured.

---

## ぷよぷよアプリ 要件定義

### 概要

モダンで先進的な UI/UX を持つブラウザ動作のぷよぷよゲーム。Next.js App Router 上に実装し、アニメーションと視覚効果を重視する。

### ゲームルール

- フィールドサイズ: 6列 × 12行
- ぷよの色: 4色（赤・青・緑・黄）＋お邪魔ぷよ
- 操作ぷよ: 2個1組（軸ぷよ＋子ぷよ）が上部中央から落下
- 同色のぷよが上下左右に4個以上繋がると消滅
- 消滅後に上のぷよが落下し、連鎖（れんさ）が発生する場合あり
- フィールド最上行までぷよが積み上がるとゲームオーバー

### 操作

| 操作 | キーボード |
|------|-----------|
| 左移動 | ← |
| 右移動 | → |
| 下加速（ソフトドロップ） | ↓ |
| 瞬間落下（ハードドロップ） | Space |
| 左回転 | Z |
| 右回転 | X |

### スコアリング

- 消去ぷよ数 × 連鎖倍率 × 色数ボーナス × グループ数ボーナス
- 連鎖数はゲーム中にアニメーション表示（「2連鎖！」など）

### 画面構成

- **ゲームフィールド**: 中央に配置、グラスモーフィズムまたはダークテーマ
- **ネクストぷよ表示**: 次の2組（NEXT / NEXT NEXT）をフィールド右に表示
- **スコア / レベル / 連鎖数**: フィールド左に表示
- **ゴーストぷよ**: 落下予定位置を半透明で表示

### UI/UX 要件

- ぷよの落下・消滅・連鎖にスムーズな CSS アニメーションを適用
- 連鎖発生時にパーティクルエフェクトまたは画面フラッシュ
- ゲームオーバー時にモーダルでスコアとリスタートボタンを表示
- レスポンシブ対応（モバイルではスワイプ・タップ操作）
- BGM・SE のオン/オフ切替（Web Audio API）

### 技術構成

- ゲームロジック: `lib/puyo/` 以下に純粋関数で実装（フレームワーク非依存）
- ゲーム状態管理: React `useReducer` + `useContext`
- レンダリング: Canvas API または CSS Grid
- アニメーション: Framer Motion または CSS Keyframes
- ゲームループ: `requestAnimationFrame` ベース

### ディレクトリ構成（予定）

```
app/
  page.tsx               # ゲームエントリーポイント
  game/
    page.tsx             # ゲーム画面
components/
  game/
    GameBoard.tsx        # フィールド描画
    PuyoCell.tsx         # 個々のぷよ
    NextPuyo.tsx         # ネクスト表示
    ScorePanel.tsx       # スコア表示
    GameOverModal.tsx    # ゲームオーバー画面
lib/
  puyo/
    types.ts             # 型定義
    board.ts             # フィールド操作ロジック
    physics.ts           # 落下・消滅・連鎖計算
    score.ts             # スコア計算
hooks/
  useGameLoop.ts         # ゲームループ管理
  useGameState.ts        # 状態管理
  useKeyboard.ts         # キーボード入力
```
