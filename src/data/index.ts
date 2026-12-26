import type { GameDataset, GameId } from '../core/types'
import { WILDS_DATASET } from './wilds'

/**
 * 初回起動時の既定作品ID。
 */
export const DEFAULT_GAME_ID: GameId = 'wilds'

/**
 * 作品IDとデータセットの対応マップ（Registry / Factory 層）。
 * 将来ライズやワールドを追加する際は、ここへ登録するだけで計算層・UIから参照できる。
 */
export const GAME_DATASETS: Readonly<Record<GameId, GameDataset>> = {
  wilds: WILDS_DATASET,
}

/**
 * 利用可能な作品一覧（UIの切替セレクター用）。
 */
export const AVAILABLE_GAMES: readonly GameDataset[] = Object.values(GAME_DATASETS)

/**
 * 指定された作品IDのデータセットを取得する。
 */
export function getGameDataset(gameId: GameId): GameDataset {
  return GAME_DATASETS[gameId]
}
