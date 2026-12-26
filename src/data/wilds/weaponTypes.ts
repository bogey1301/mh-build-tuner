import type { WeaponTypeDefinition } from '../../core/types'

/**
 * モンスターハンターワイルズの14武器種定義。
 * - groupIds: スキルごとの倍率グループ・利用可否タグ
 * - defaultMotionValue: 武器種切替時の既定攻撃スタイル（MV）
 * - attackBloatMultiplier: 表示攻撃力（武器係数あり）↔ 基礎攻撃力の換算係数
 *
 * グループ一覧（一致しなければスキルの既定テーブルを使用）:
 * - ガード可能判定（requiredWeaponGroupId）:
 *     can_guard       = 大剣・片手剣・ランス・ガンランス・チャージアックス・ヘビィボウガン
 * - 会心撃【属性】:
 *     crit_elem_heavy = 大剣・ハンマー・狩猟笛・ヘビィボウガン（Lv1〜3: 1.07 / 1.14 / 1.21）
 *     既定（その他）  = Lv1〜3: 1.05 / 1.10 / 1.15
 * - 災禍転福:
 *     coal_heavy      = 大剣・ハンマー・狩猟笛・ガンランス・スラアク・チャアク（Lv1〜3: 1.10 / 1.20 / 1.30）
 *     既定（その他）  = Lv1〜3: 1.05 / 1.10 / 1.15
 * - 連撃（5回継続時）:
 *     burst_gs_hh       = 大剣・狩猟笛
 *     burst_dual_blades = 双剣
 *     burst_ranged      = ライト・ヘビィ・弓
 *     既定（その他近接）= 太刀・片手剣・ハンマー・ランス・ガンランス・スラアク・チャアク・操虫棍
 *
 * 既定攻撃スタイル（defaultMotionValue）:
 * - 手数重視: 20（双剣・片手剣・操虫棍・ライトボウガン・弓）
 * - バランス: 35（太刀・狩猟笛・ランス・スラッシュアックス・ヘビィボウガン）
 * - 重撃寄り: 55（ハンマー・ガンランス・チャージアックス）
 * - 一撃重視: 85（大剣）
 */
export const WILDS_WEAPON_TYPES: readonly WeaponTypeDefinition[] = [
  {
    id: 'great_sword',
    label: '大剣',
    groupIds: ['can_guard', 'crit_elem_heavy', 'coal_heavy', 'burst_gs_hh'],
    defaultMotionValue: 85,
    attackBloatMultiplier: 4.8,
  },
  {
    id: 'long_sword',
    label: '太刀',
    groupIds: [],
    defaultMotionValue: 35,
    attackBloatMultiplier: 3.3,
  },
  {
    id: 'sword_and_shield',
    label: '片手剣',
    groupIds: ['can_guard'],
    defaultMotionValue: 20,
    attackBloatMultiplier: 1.4,
  },
  {
    id: 'dual_blades',
    label: '双剣',
    groupIds: ['burst_dual_blades'],
    defaultMotionValue: 20,
    attackBloatMultiplier: 1.4,
  },
  {
    id: 'hammer',
    label: 'ハンマー',
    groupIds: ['crit_elem_heavy', 'coal_heavy'],
    defaultMotionValue: 55,
    attackBloatMultiplier: 5.2,
  },
  {
    id: 'hunting_horn',
    label: '狩猟笛',
    groupIds: ['crit_elem_heavy', 'coal_heavy', 'burst_gs_hh'],
    defaultMotionValue: 35,
    attackBloatMultiplier: 4.2,
  },
  {
    id: 'lance',
    label: 'ランス',
    groupIds: ['can_guard'],
    defaultMotionValue: 35,
    attackBloatMultiplier: 2.3,
  },
  {
    id: 'gunlance',
    label: 'ガンランス',
    groupIds: ['can_guard', 'coal_heavy'],
    defaultMotionValue: 55,
    attackBloatMultiplier: 2.3,
  },
  {
    id: 'switch_axe',
    label: 'スラッシュアックス',
    groupIds: ['coal_heavy'],
    defaultMotionValue: 35,
    attackBloatMultiplier: 3.5,
  },
  {
    id: 'charge_blade',
    label: 'チャージアックス',
    groupIds: ['can_guard', 'coal_heavy'],
    defaultMotionValue: 55,
    attackBloatMultiplier: 3.6,
  },
  {
    id: 'insect_glaive',
    label: '操虫棍',
    groupIds: [],
    defaultMotionValue: 20,
    attackBloatMultiplier: 3.1,
  },
  {
    id: 'light_bowgun',
    label: 'ライトボウガン',
    groupIds: ['burst_ranged'],
    usesSharpness: false,
    defaultMotionValue: 20,
    attackBloatMultiplier: 1.3,
  },
  {
    id: 'heavy_bowgun',
    label: 'ヘビィボウガン',
    groupIds: ['can_guard', 'crit_elem_heavy', 'burst_ranged'],
    usesSharpness: false,
    defaultMotionValue: 35,
    attackBloatMultiplier: 1.5,
  },
  {
    id: 'bow',
    label: '弓',
    groupIds: ['burst_ranged'],
    usesSharpness: false,
    defaultMotionValue: 20,
    attackBloatMultiplier: 1.2,
  },
]
