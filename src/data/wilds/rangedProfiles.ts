import type { RangedAmmoProfile } from '../../core/types'

/**
 * モンスターハンターワイルズの遠距離武器向け・弾種／ビン別の適正距離プロファイル。
 *
 * 注記:
 * - 基本はモンスターが近寄ってくる前提で「近すぎ（白照準）」の物理減衰を対象とする。
 * - ただし射程の短い「散弾」「接撃ビン」に限り、少し離れた際に起きやすい
 *   「遠すぎ（白照準）」の物理減衰（散弾 ×0.1 / 接撃ビン ×0.2）を対象とする。
 * - 「射程外（OUT OF RANGE＝物理・属性ともダメージ 0）」は別概念として含めない。
 * - 弾種・ビン固有のダメージ倍率（強撃ビン 1.3倍 / 接撃ビン 1.4倍等）そのものは未反映。
 */
export const WILDS_RANGED_AMMO_PROFILES: readonly RangedAmmoProfile[] = [
  // --- ボウガン（ライト・ヘビィ） ---
  {
    id: 'bowgun_normal',
    label: '通常弾',
    weaponTypeIds: ['light_bowgun', 'heavy_bowgun'],
    penaltyTypeLabel: '近すぎ',
    outOfRangeMultiplier: 0.8,
    note: '中距離が適正。近すぎ（白照準）での物理減衰を想定しています。',
  },
  {
    id: 'bowgun_pierce',
    label: '貫通弾',
    weaponTypeIds: ['light_bowgun', 'heavy_bowgun'],
    penaltyTypeLabel: '近すぎ',
    outOfRangeMultiplier: 0.6,
    note: '長射程が適正。近すぎ（白照準・0.5〜0.6 付近）での物理減衰を想定しています。',
  },
  {
    id: 'bowgun_spread',
    label: '散弾',
    weaponTypeIds: ['light_bowgun', 'heavy_bowgun'],
    penaltyTypeLabel: '遠すぎ',
    outOfRangeMultiplier: 0.1,
    note: '超近距離が適正。少し離れた際の遠すぎ（白照準）での物理減衰を想定しています。',
  },
  {
    id: 'bowgun_element',
    label: '属性弾',
    weaponTypeIds: ['light_bowgun', 'heavy_bowgun'],
    penaltyTypeLabel: '近すぎ',
    outOfRangeMultiplier: 0.8,
    note: '物理部分のみ近すぎ（白照準）の減衰を想定。属性ダメージは距離補正の影響を受けません。',
  },

  // --- 弓 ---
  {
    id: 'bow_power',
    label: '強撃・貫通ビン',
    weaponTypeIds: ['bow'],
    penaltyTypeLabel: '近すぎ',
    outOfRangeMultiplier: 0.8,
    note: '近すぎ（白照準）での物理減衰を想定しています（ビン固有倍率は未反映）。',
  },
  {
    id: 'bow_close_range',
    label: '接撃ビン',
    weaponTypeIds: ['bow'],
    penaltyTypeLabel: '遠すぎ',
    outOfRangeMultiplier: 0.2,
    note: '密着が適正。少し離れた際の遠すぎ（白照準）での物理減衰を想定しています（ビン固有倍率は未反映）。',
  },
]
