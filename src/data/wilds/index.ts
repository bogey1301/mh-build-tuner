import type { GameDataset } from '../../core/types'
import { WILDS_ATTACK_BUFF_PRESETS } from './buffs'
import { WILDS_PRESETS } from './presets'
import { WILDS_RANGED_AMMO_PROFILES } from './rangedProfiles'
import { WILDS_SHARPNESS_LEVELS } from './sharpness'
import { WILDS_SKILLS } from './skills'
import { WILDS_WEAPON_TYPES } from './weaponTypes'

/**
 * モンスターハンターワイルズ用のデータセット定義。
 * 確認中バージョン: Steam 版 Ver. 1.043.00.00 時点（2026-12-26 確認）
 */
export const WILDS_DATASET: GameDataset = {
  id: 'wilds',
  name: 'モンスターハンターワイルズ',
  baseCriticalMultiplier: 1.25,
  negativeCriticalMultiplier: 0.75,
  defaultSharpnessId: 'white',
  sharpnessLevels: WILDS_SHARPNESS_LEVELS,
  defaultWeaponTypeId: 'dual_blades',
  weaponTypes: WILDS_WEAPON_TYPES,
  rangedAmmoProfiles: WILDS_RANGED_AMMO_PROFILES,
  skills: WILDS_SKILLS,
  attackBuffPresets: WILDS_ATTACK_BUFF_PRESETS,
  presets: WILDS_PRESETS,
}

export { WILDS_ATTACK_BUFF_PRESETS } from './buffs'
export { WILDS_PRESETS, createDefaultWildsSkillStates } from './presets'
export type { BuildPreset } from '../../core/types'
