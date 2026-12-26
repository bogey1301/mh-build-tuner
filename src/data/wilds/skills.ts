import type { SkillDefinition } from '../../core/types'

/**
 * モンスターハンターワイルズの主要火力・会心・属性スキル定義。
 * パッチ等で数値が変わった場合は、このファイルを更新して Git diff で管理する。
 *
 * 注記:
 * - 弱点特効は既定で「有効部位（肉質45以上）」の会心率のみを反映し、
 *   上級者向け詳細設定で「傷口攻撃率」を設定すると追加会心（+3%〜+20%）も反映する。
 * - 会心撃【属性】・災禍転福・連撃は選択中の武器種グループに応じて
 *   effectsByGroup から該当倍率を自動選択する。
 */
export const WILDS_SKILLS: readonly SkillDefinition[] = [
  // --- 常時発動スキル ---
  {
    id: 'attack_boost',
    name: '攻撃',
    description: '基礎攻撃力を常時強化する（Lv4以降は割合補正も加算）',
    maxLevel: 5,
    isConditional: false,
    defaultUptime: 1,
    effectsByLevel: [
      { attackFlat: 3 },
      { attackFlat: 5 },
      { attackFlat: 7 },
      { attackPercent: 2, attackFlat: 8 },
      { attackPercent: 4, attackFlat: 9 },
    ],
  },
  {
    id: 'critical_eye',
    name: '見切り',
    description: '会心率を常時上昇させる',
    maxLevel: 5,
    isConditional: false,
    defaultUptime: 1,
    effectsByLevel: [
      { affinity: 4 },
      { affinity: 8 },
      { affinity: 12 },
      { affinity: 16 },
      { affinity: 20 },
    ],
  },
  {
    id: 'critical_boost',
    name: '超会心',
    description: '物理会心ダメージ倍率を強化する（通常1.25倍 → 最大1.40倍）',
    maxLevel: 5,
    isConditional: false,
    defaultUptime: 1,
    effectsByLevel: [
      { criticalMultiplierBonus: 0.03 },
      { criticalMultiplierBonus: 0.06 },
      { criticalMultiplierBonus: 0.09 },
      { criticalMultiplierBonus: 0.12 },
      { criticalMultiplierBonus: 0.15 },
    ],
  },
  {
    id: 'element_attack',
    name: '属性攻撃強化',
    description: '火・水・雷・氷・龍の属性値を常時強化する（Lv2以降は割合補正も）',
    maxLevel: 3,
    isConditional: false,
    defaultUptime: 1,
    effectsByLevel: [
      { elementFlat: 40 },
      { elementPercent: 10, elementFlat: 50 },
      { elementPercent: 20, elementFlat: 60 },
    ],
  },
  {
    id: 'critical_element',
    name: '会心撃【属性】',
    description: '会心時の属性ダメージ倍率を強化する（武器種ごとに自動切替）',
    maxLevel: 3,
    isConditional: false,
    defaultUptime: 1,
    // 既定: 軽量・標準グループ（1.05 / 1.10 / 1.15）
    effectsByLevel: [
      { criticalElementBonus: 0.05 },
      { criticalElementBonus: 0.1 },
      { criticalElementBonus: 0.15 },
    ],
    effectsByGroup: {
      // 重グループ: 大剣・ハンマー・狩猟笛・ヘビィボウガン
      crit_elem_heavy: [
        { criticalElementBonus: 0.07 },
        { criticalElementBonus: 0.14 },
        { criticalElementBonus: 0.21 },
      ],
    },
  },

  // --- 条件付きスキル（発動率スライダー対象） ---
  {
    id: 'agitator',
    name: '挑戦者',
    description: '大型モンスターの怒り時、攻撃力と会心率が上昇する',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.7,
    uptimeHint: '低い＝怒り時間が短い相手 ／ 高い＝怒りやすい相手・すぐ怒る',
    effectsByLevel: [
      { attackFlat: 4, affinity: 3 },
      { attackFlat: 8, affinity: 5 },
      { attackFlat: 12, affinity: 7 },
      { attackFlat: 16, affinity: 10 },
      { attackFlat: 20, affinity: 15 },
    ],
  },
  {
    id: 'weakness_exploit',
    name: '弱点特効',
    description: '有効部位攻撃時に会心上昇（傷口ボーナスは詳細設定で反映可）',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.8,
    uptimeHint: '低い＝硬い部位を殴りがち ／ 高い＝弱点部位を的確に狙える',
    effectsByLevel: [
      { affinity: 5, woundAffinityBonus: 3 },
      { affinity: 10, woundAffinityBonus: 5 },
      { affinity: 15, woundAffinityBonus: 10 },
      { affinity: 20, woundAffinityBonus: 15 },
      { affinity: 30, woundAffinityBonus: 20 },
    ],
  },
  {
    id: 'maximum_might',
    name: '渾身',
    description: 'スタミナ満タンを維持すると会心率が上昇する',
    maxLevel: 3,
    isConditional: true,
    defaultUptime: 0.7,
    uptimeHint: '低い＝回避や溜めが多い ／ 高い＝スタミナをあまり使わない立ち回り',
    effectsByLevel: [{ affinity: 10 }, { affinity: 20 }, { affinity: 30 }],
  },
  {
    id: 'latent_power',
    name: '力の解放',
    description: '一定時間経過または被弾で会心率上昇＆スタミナ消費軽減',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.4,
    uptimeHint: '低い＝短期決戦・被弾少なめ ／ 高い＝時間経過や被弾で発動しやすい長期戦',
    effectsByLevel: [
      { affinity: 10 },
      { affinity: 20 },
      { affinity: 30 },
      { affinity: 40 },
      { affinity: 50 },
    ],
  },
  {
    id: 'burst',
    name: '連撃',
    description: '連続ヒットで攻撃力＆属性値上昇（5回継続時・武器種ごとに自動切替）',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.8,
    uptimeHint: '低い＝攻撃が途切れやすい ／ 高い＝途切れず当て続けられる',
    // 既定: 一般近接（太刀・片手・ハンマー・ランス・ガンス・スラアク・チャアク・操虫棍）
    effectsByLevel: [
      { attackFlat: 8, elementFlat: 60 },
      { attackFlat: 10, elementFlat: 80 },
      { attackFlat: 12, elementFlat: 100 },
      { attackFlat: 15, elementFlat: 120 },
      { attackFlat: 18, elementFlat: 140 },
    ],
    effectsByGroup: {
      // 大剣・狩猟笛
      burst_gs_hh: [
        { attackFlat: 10, elementFlat: 80 },
        { attackFlat: 12, elementFlat: 100 },
        { attackFlat: 14, elementFlat: 120 },
        { attackFlat: 16, elementFlat: 160 },
        { attackFlat: 18, elementFlat: 200 },
      ],
      // 双剣
      burst_dual_blades: [
        { attackFlat: 8, elementFlat: 40 },
        { attackFlat: 10, elementFlat: 60 },
        { attackFlat: 12, elementFlat: 80 },
        { attackFlat: 15, elementFlat: 100 },
        { attackFlat: 18, elementFlat: 120 },
      ],
      // ライト・ヘビィ・弓
      burst_ranged: [
        { attackFlat: 6, elementFlat: 40 },
        { attackFlat: 7, elementFlat: 60 },
        { attackFlat: 8, elementFlat: 80 },
        { attackFlat: 9, elementFlat: 100 },
        { attackFlat: 10, elementFlat: 120 },
      ],
    },
  },
  {
    id: 'coalescence',
    name: '災禍転福',
    description: '状態異常・属性やられ解除後、属性値が乗算上昇（武器種ごとに自動切替）',
    maxLevel: 3,
    isConditional: true,
    defaultUptime: 0.3,
    uptimeHint: '低い＝解除機会が少ない ／ 高い＝属性やられ等を頻繁に解除・狂竜克服できる',
    // 既定: 軽量グループ（1.05 / 1.10 / 1.15）
    effectsByLevel: [
      { elementPercent: 5 },
      { elementPercent: 10 },
      { elementPercent: 15 },
    ],
    effectsByGroup: {
      // 重グループ: 大剣・ハンマー・狩猟笛・ガンランス・スラアク・チャアク
      coal_heavy: [
        { elementPercent: 10 },
        { elementPercent: 20 },
        { elementPercent: 30 },
      ],
    },
  },
  {
    id: 'counterstrike',
    name: '逆襲',
    description: '吹き飛ばし等の大ダメージ後、一定時間攻撃力が上昇する',
    maxLevel: 3,
    isConditional: true,
    defaultUptime: 0.4,
    uptimeHint: '低い＝ほぼ被弾しない ／ 高い＝吹き飛ばし・相殺・アーマー受けが多い',
    effectsByLevel: [{ attackFlat: 10 }, { attackFlat: 15 }, { attackFlat: 25 }],
  },
  {
    id: 'offensive_guard',
    name: '攻めの守勢',
    description: 'タイミングよくガードすると一定時間攻撃力が乗算で上昇（ガード可能武器のみ）',
    maxLevel: 3,
    isConditional: true,
    defaultUptime: 0.5,
    uptimeHint: '低い＝ガード機会・成功率が少ない ／ 高い＝ジャストガードを安定して狙える',
    requiredWeaponGroupId: 'can_guard',
    effectsByLevel: [
      { attackPercent: 5 },
      { attackPercent: 10 },
      { attackPercent: 15 },
    ],
  },
  {
    id: 'peak_performance',
    name: 'フルチャージ',
    description: '体力が最大のとき、基礎攻撃力が上昇する',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.3,
    uptimeHint: '低い＝削りや被弾が多く回復が追いつかない ／ 高い＝体力満タンを長く保てる',
    effectsByLevel: [
      { attackFlat: 3 },
      { attackFlat: 6 },
      { attackFlat: 10 },
      { attackFlat: 15 },
      { attackFlat: 20 },
    ],
  },
  {
    id: 'resentment',
    name: '逆恨み',
    description: '体力ゲージに赤い部分がある間、基礎攻撃力が上昇する',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.25,
    uptimeHint: '低い＝被弾が少ない・すぐ全回復 ／ 高い＝ガード削り等で赤ゲージが残りやすい',
    effectsByLevel: [
      { attackFlat: 5 },
      { attackFlat: 10 },
      { attackFlat: 15 },
      { attackFlat: 20 },
      { attackFlat: 25 },
    ],
  },
]
