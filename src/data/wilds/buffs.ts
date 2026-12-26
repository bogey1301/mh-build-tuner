import type { AttackBuffPreset } from '../../core/types'

/**
 * モンスターハンターワイルズの主要な一時バフ・所持バフ定義。
 * 異なるバフ枠同士のためすべて重複（合算 +33）する。
 */
export const WILDS_ATTACK_BUFF_PRESETS: readonly AttackBuffPreset[] = [
  { id: 'powercharm', label: '力の護符', bonus: 6 },
  { id: 'mega_demondrug', label: '鬼人薬G', bonus: 7 },
  { id: 'might_seed', label: '怪力の種', bonus: 10 },
  { id: 'demon_powder', label: '鬼人の粉塵', bonus: 10 },
]
