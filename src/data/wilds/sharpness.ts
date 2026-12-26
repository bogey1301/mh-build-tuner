import type { SharpnessLevel } from '../../core/types'

/**
 * モンスターハンターワイルズの斬れ味補正テーブル（物理・属性）。
 */
export const WILDS_SHARPNESS_LEVELS: readonly SharpnessLevel[] = [
  { id: 'white', label: '白', rawMultiplier: 1.32, elementMultiplier: 1.15 },
  { id: 'blue', label: '青', rawMultiplier: 1.2, elementMultiplier: 1.0625 },
  { id: 'green', label: '緑', rawMultiplier: 1.05, elementMultiplier: 1.0 },
  { id: 'yellow', label: '黄', rawMultiplier: 1.0, elementMultiplier: 0.75 },
  { id: 'orange', label: '橙', rawMultiplier: 0.75, elementMultiplier: 0.5 },
  { id: 'red', label: '赤', rawMultiplier: 0.5, elementMultiplier: 0.25 },
]
