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
  {
    id: 'adrenaline_rush',
    name: '巧撃',
    description: 'タイミングよく回避すると30秒間、基礎攻撃力が上昇する',
    maxLevel: 5,
    isConditional: true,
    defaultUptime: 0.5,
    uptimeHint: '低い＝回避の機会が少ない ／ 高い＝ジャスト回避を安定して狙える',
    effectsByLevel: [
      { attackFlat: 10 },
      { attackFlat: 15 },
      { attackFlat: 20 },
      { attackFlat: 25 },
      { attackFlat: 30 },
    ],
  },
  {
    id: 'antivirus',
    name: '無我の境地',
    description:
      '狂竜症の克服を助け、克服時の会心率を追加上昇（黒蝕一体 Lv1+ と併用）',
    maxLevel: 3,
    isConditional: true,
    defaultUptime: 0.7,
    uptimeHint: '黒蝕一体の克服維持率に合わせて設定（黒蝕一体 Lv0 の場合は無効）',
    requiredSkillId: 'black_eclipse',
    effectsByLevel: [{ affinity: 3 }, { affinity: 6 }, { affinity: 10 }],
  },

  // --- シリーズスキル（2部位 / 4部位） ---
  {
    id: 'black_eclipse',
    category: 'series',
    name: '黒蝕一体（黒蝕竜の力）',
    description:
      '狂竜症克服時の会心率・攻撃力を強化（Ⅰ: 2部位 会心+15% / Ⅱ: 4部位 攻+15・会心+15%。感染中の攻+10は未考慮・無我の境地は別スキルで調整可）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.7,
    uptimeHint: '低い＝克服まで時間がかかる ／ 高い＝手数や無我の境地で素早く克服し維持できる',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ affinity: 15 }, { attackFlat: 15, affinity: 15 }],
  },
  {
    id: 'burst_boost',
    category: 'series',
    name: '連撃強化（兇爪竜の力）',
    description:
      '連撃発動時の基礎攻撃力と有効時間を強化（Ⅰ: 2部位 攻+8・+1秒 / Ⅱ: 4部位 攻+18・+2秒。連撃 Lv1以上が必要）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.8,
    uptimeHint: '連撃の維持率に合わせて設定（連撃 Lv0 の場合は無効）',
    requiredSkillId: 'burst',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ attackFlat: 8 }, { attackFlat: 18 }],
  },
  {
    id: 'mutual_hostility',
    category: 'series',
    name: '宣戦呼応（巨戟竜の黙示録）',
    description:
      '大型モンスター怒り時に属性値を強化（Ⅰ: 2部位 ×1.20+20 / Ⅱ: 4部位 ×1.30+40。Ⅱの防壁効果は対象外）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.7,
    uptimeHint: '挑戦者と同様。低い＝怒り時間が短い相手 ／ 高い＝怒りやすい相手',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [
      { elementPercent: 20, elementFlat: 20 },
      { elementPercent: 30, elementFlat: 40 },
    ],
  },
  {
    id: 'azure_bolt',
    category: 'series',
    name: '蒼雷一閃（海竜の渦雷）',
    description:
      '蓄積後に会心率+15%（Ⅰ: 2部位 20秒 / Ⅱ: 4部位 30秒。※追加雷ダメージは未考慮・効果時間差は発動率で調整）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.45,
    uptimeHint: '低い＝クールダウンや非攻撃時間が長い ／ 高い＝Ⅱ採用や継続攻撃で回転率が高い',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ affinity: 15 }, { affinity: 15 }],
  },
  {
    id: 'binding_counter',
    category: 'series',
    name: '束縛反攻（凍峰竜の反逆）',
    description:
      '拘束解除・糸/凍結回復・鍔迫り合い成功後に攻撃力上昇（Ⅰ: 2部位 攻+25 / Ⅱ: 4部位 攻+50・約90秒）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.3,
    uptimeHint: '低い＝発動機会が稀 ／ 高い＝鍔迫り合いや拘束・状態異常が多い相手',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ attackFlat: 25 }, { attackFlat: 50 }],
  },
  {
    id: 'powerhouse',
    category: 'series',
    name: '力自慢（闢獣の力）',
    description:
      '鍔迫り合いまたは相殺成功後に基礎攻撃力上昇（Ⅰ: 2部位 攻+10 / Ⅱ: 4部位 攻+25・180秒）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.4,
    uptimeHint: '低い＝相殺・鍔迫り合いが起きにくい ／ 高い＝狙って成功させられる相手・武器種',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ attackFlat: 10 }, { attackFlat: 25 }],
  },
  {
    id: 'protein_fiend',
    category: 'series',
    name: '蛮勇の食卓（暗器蛸の力）',
    description:
      'こんがり肉などの肉系アイテム使用後に基礎攻撃力上昇（Ⅰ: 2部位 攻+15 / Ⅱ: 4部位 攻+25）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.6,
    uptimeHint: '低い＝食べ直す頻度が少ない ／ 高い＝開戦前や移動時にこまめに食べる',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{ attackFlat: 15 }, { attackFlat: 25 }],
  },
  {
    id: 'seregios_tenacity',
    category: 'series',
    name: "千刃の身躱し（千刃竜の闘志）",
    description:
      '巧撃を強化（Ⅰ: 2部位 効果時間延長のみ / Ⅱ: 4部位 効果中の再回避成功で基礎攻撃力×1.05目安。巧撃 Lv1+ が必要）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0.5,
    uptimeHint: 'Ⅰの延長分は巧撃の発動率で調整。Ⅱの再回避バフ維持率を設定（巧撃 Lv0 の場合は無効）',
    requiredSkillId: 'adrenaline_rush',
    levelLabels: ['Ⅰ (2部位)', 'Ⅱ (4部位)'],
    effectsByLevel: [{}, { attackPercent: 5 }],
  },

  // --- グループスキル（3部位） ---
  {
    id: 'lords_soul',
    category: 'group',
    name: '根性【果敢】（ヌシの魂）',
    description:
      '3部位発動。致命ダメージを1度耐える。根性消費前は基礎攻撃力×1.05（防御力-5%・消費後は解除）',
    maxLevel: 1,
    isConditional: true,
    defaultUptime: 0.9,
    uptimeHint: '低い＝早めに根性を消費しやすい ／ 高い＝ほぼ消費せず攻撃+5%を維持できる',
    levelLabels: ['3部位'],
    effectsByLevel: [{ attackPercent: 5 }],
  },
  {
    id: 'lords_fury',
    category: 'group',
    name: '死中に活（ヌシの憤激）',
    description:
      '3部位発動。状態異常・やられ中に基礎攻撃力+10（※狂竜症の克服状態は対象外）',
    maxLevel: 1,
    isConditional: true,
    defaultUptime: 0.3,
    uptimeHint: '低い＝やられ・状態異常を受けにくい ／ 高い＝泡状態や属性やられ等を維持しやすい',
    levelLabels: ['3部位'],
    effectsByLevel: [{ attackFlat: 10 }],
  },
  {
    id: 'fortifying_pelt',
    category: 'group',
    name: '不屈（毛皮の昂揚）',
    description:
      '3部位発動。力尽きるたびに基礎攻撃力×1.10（最大2回＝×1.21。Lv1=1乙 / Lv2=2乙として試算）',
    maxLevel: 2,
    isConditional: true,
    defaultUptime: 0,
    uptimeHint: '既定は0%（無乙想定）。乙った後の火力を試算したい場合のみ100%へ設定',
    levelLabels: ['1乙 (3部位)', '2乙 (3部位)'],
    effectsByLevel: [{ attackPercent: 10 }, { attackPercent: 21 }],
  },
]
