import type {
  AttackBuffPreset,
  BuildPreset,
  GameDataset,
  RangedAmmoProfile,
  SharpnessLevel,
  SkillDefinition,
  WeaponTypeDefinition,
} from '../core/types'
import type { Locale } from './types'

/**
 * マスタデータ ID をキーにした英語表示ラベル・説明文の辞書。
 * 日本語（ja）はマスタデータ本体の値をそのまま使い、英語（en）のときのみ上書きする。
 */
const EN_GAME_NAMES: Readonly<Record<string, string>> = {
  wilds: 'Monster Hunter Wilds',
}

const EN_WEAPON_TYPE_LABELS: Readonly<Record<string, string>> = {
  great_sword: 'Great Sword',
  long_sword: 'Long Sword',
  sword_and_shield: 'Sword & Shield',
  dual_blades: 'Dual Blades',
  hammer: 'Hammer',
  hunting_horn: 'Hunting Horn',
  lance: 'Lance',
  gunlance: 'Gunlance',
  switch_axe: 'Switch Axe',
  charge_blade: 'Charge Blade',
  insect_glaive: 'Insect Glaive',
  light_bowgun: 'Light Bowgun',
  heavy_bowgun: 'Heavy Bowgun',
  bow: 'Bow',
}

const EN_SHARPNESS_LABELS: Readonly<Record<string, string>> = {
  white: 'White',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
  orange: 'Orange',
  red: 'Red',
}

const EN_BUFF_LABELS: Readonly<Record<string, string>> = {
  powercharm: 'Powercharm',
  mega_demondrug: 'Mega Demondrug',
  might_seed: 'Might Seed',
  demon_powder: 'Demon Powder',
}

const EN_RANGED_PROFILES: Readonly<
  Record<
    string,
    {
      readonly label: string
      readonly penaltyTypeLabel: string
      readonly note: string
    }
  >
> = {
  bowgun_normal: {
    label: 'Normal Ammo',
    penaltyTypeLabel: 'Too close',
    note: 'Mid-range optimal. Models raw damage drop when too close (white reticle).',
  },
  bowgun_pierce: {
    label: 'Pierce Ammo',
    penaltyTypeLabel: 'Too close',
    note: 'Long-range optimal. Models raw damage drop when too close (white reticle, ~0.5–0.6×).',
  },
  bowgun_spread: {
    label: 'Spread Ammo',
    penaltyTypeLabel: 'Too far',
    note: 'Point-blank optimal. Models raw damage drop when slightly too far (white reticle).',
  },
  bowgun_element: {
    label: 'Elemental Ammo',
    penaltyTypeLabel: 'Too close',
    note: 'Applies the too-close (white reticle) drop to the raw portion only. Elemental damage ignores distance.',
  },
  bow_power: {
    label: 'Power / Pierce Coatings',
    penaltyTypeLabel: 'Too close',
    note: 'Models raw damage drop when too close (white reticle). Coating multipliers are not included.',
  },
  bow_close_range: {
    label: 'Close-range Coating',
    penaltyTypeLabel: 'Too far',
    note: 'Point-blank optimal. Models raw damage drop when slightly too far (white reticle). Coating multipliers are not included.',
  },
}

const EN_SKILLS: Readonly<
  Record<
    string,
    {
      readonly name: string
      readonly description: string
      readonly uptimeHint?: string
    }
  >
> = {
  attack_boost: {
    name: 'Attack Boost',
    description: 'Always boosts raw attack (adds % bonus at Lv4+).',
  },
  critical_eye: {
    name: 'Critical Eye',
    description: 'Always increases affinity.',
  },
  critical_boost: {
    name: 'Critical Boost',
    description: 'Increases raw critical multiplier (1.25× → up to 1.40×).',
  },
  element_attack: {
    name: 'Element Attack',
    description: 'Always boosts elemental attack (adds % bonus at Lv2+).',
  },
  critical_element: {
    name: 'Critical Element',
    description:
      'Increases elemental damage on critical hits (auto-scaled by weapon type).',
  },
  agitator: {
    name: 'Agitator',
    description: 'Boosts attack and affinity while the monster is enraged.',
    uptimeHint:
      'Low = short enrage windows / High = enrages often and quickly',
  },
  weakness_exploit: {
    name: 'Weakness Exploit',
    description:
      'Boosts affinity on weak spots (wound bonus can be enabled in Advanced Settings).',
    uptimeHint:
      'Low = often hits hard parts / High = consistently hits weak spots',
  },
  maximum_might: {
    name: 'Maximum Might',
    description: 'Boosts affinity while stamina stays full.',
    uptimeHint:
      'Low = frequent rolls or charges / High = rarely spends stamina',
  },
  latent_power: {
    name: 'Latent Power',
    description:
      'Boosts affinity and reduces stamina use after time passes or taking damage.',
    uptimeHint:
      'Low = short hunts, few hits taken / High = long hunts or frequent triggers',
  },
  burst: {
    name: 'Burst',
    description:
      'Boosts attack and element on consecutive hits (5-hit value, auto-scaled by weapon type).',
    uptimeHint:
      'Low = frequent downtime / High = keeps landing consecutive hits',
  },
  coalescence: {
    name: 'Coalescence',
    description:
      'Multiplies elemental attack after recovering from blights or ailments (auto-scaled by weapon type).',
    uptimeHint:
      'Low = rare recoveries / High = frequently clears blights or overcomes Frenzy',
  },
  counterstrike: {
    name: 'Counterstrike',
    description: 'Boosts attack for a time after being knocked back.',
    uptimeHint:
      'Low = rarely hit / High = frequent knockbacks, offsets, or hyper armor',
  },
  offensive_guard: {
    name: 'Offensive Guard',
    description:
      'Multiplies attack after a well-timed guard (guard-capable weapons only).',
    uptimeHint:
      'Low = few guard opportunities / High = consistently lands perfect guards',
  },
  peak_performance: {
    name: 'Peak Performance',
    description: 'Boosts raw attack while health is full.',
    uptimeHint:
      'Low = chip damage or frequent hits / High = stays at full health',
  },
  resentment: {
    name: 'Resentment',
    description:
      'Boosts raw attack while you have recoverable red health.',
    uptimeHint:
      'Low = rarely hit or heals immediately / High = chip damage leaves red gauge',
  },
}

const EN_PRESETS: Readonly<
  Record<
    string,
    {
      readonly name: string
      readonly description: string
    }
  >
> = {
  crit_balance: {
    name: 'Affinity Balance',
    description:
      'White-sharpness raw build with Critical Boost, Agitator, Weakness Exploit, Maximum Might, and Burst.',
  },
  element_crit: {
    name: 'Element Crit',
    description:
      'Fast-hitting (MV20) build combining Element Attack, Critical Element, Burst, and Coalescence.',
  },
  overcap_demo: {
    name: 'Overcap Affinity',
    description:
      'Stacks affinity past 100% to showcase how Cut Priority catches wasted affinity.',
  },
  guard_raw: {
    name: 'Guard Raw',
    description:
      'Raw-focused lance setup built around Offensive Guard and Attack Boost Lv5.',
  },
}

export function localizeGameName(dataset: GameDataset, locale: Locale): string {
  return locale === 'en' ? (EN_GAME_NAMES[dataset.id] ?? dataset.name) : dataset.name
}

export function localizeWeaponTypeLabel(
  weaponType: WeaponTypeDefinition | undefined,
  locale: Locale,
  fallback: string,
): string {
  if (!weaponType) {
    return fallback
  }
  return locale === 'en'
    ? (EN_WEAPON_TYPE_LABELS[weaponType.id] ?? weaponType.label)
    : weaponType.label
}

export function localizeSharpnessLabel(
  sharpness: SharpnessLevel,
  locale: Locale,
): string {
  return locale === 'en'
    ? (EN_SHARPNESS_LABELS[sharpness.id] ?? sharpness.label)
    : sharpness.label
}

export function localizeBuffLabel(
  buff: AttackBuffPreset,
  locale: Locale,
): string {
  return locale === 'en' ? (EN_BUFF_LABELS[buff.id] ?? buff.label) : buff.label
}

export function localizeRangedProfile(
  profile: RangedAmmoProfile,
  locale: Locale,
): RangedAmmoProfile {
  if (locale === 'ja') {
    return profile
  }
  const translated = EN_RANGED_PROFILES[profile.id]
  return translated ? { ...profile, ...translated } : profile
}

export function localizeSkill(
  skill: SkillDefinition,
  locale: Locale,
): SkillDefinition {
  if (locale === 'ja') {
    return skill
  }
  const translated = EN_SKILLS[skill.id]
  return translated ? { ...skill, ...translated } : skill
}

export function localizeSkillName(
  skillId: string,
  jaName: string,
  locale: Locale,
): string {
  if (locale === 'ja') {
    return jaName
  }
  return EN_SKILLS[skillId]?.name ?? jaName
}

export function localizePreset(
  preset: BuildPreset,
  locale: Locale,
): BuildPreset {
  if (locale === 'ja') {
    return preset
  }
  const translated = EN_PRESETS[preset.id]
  return translated ? { ...preset, ...translated } : preset
}

/**
 * UI の共通固定文言の型付き辞書。
 * 翻訳キーの漏れをコンパイル時に検出する。
 */
export const UI_TEXT = {
  ja: {
    pageTitle: 'モンハン火力効率シミュレーター | 期待値・スキル増減ランキング',
    appTitle: 'モンハン火力効率シミュレーター',
    appBadge: '期待値・スキル増減ランキング',
    appSubtitle:
      '発動率スライダーで平均期待値と「削る／足すおすすめ順」を即座に計算',
    gameSelectorLabel: '対象作品',
    languageLabel: '表示言語',

    weaponStatusTitle: '武器ステータス',
    templatesLabel: 'テンプレート',
    weaponTypeLabel: '武器種',
    displayedAttackLabel: '表示攻撃力',
    baseAttackLabel: '基礎攻撃力',
    usingDisplayedAttack: '表示値で入力中',
    convertFromDisplayed: '表示値から換算',
    noBloatNote: '係数なし表示の値',
    baseAffinityLabel: '武器会心率（%）',
    elementTypeLabel: '属性タイプ',
    elementlessButton: '無属性武器',
    elementalButton: '属性武器',
    elementValueLabel: '属性値（表示値）',
    elementNotNeeded: '無属性のため入力不要',
    sharpnessLabel: '斬れ味',

    rangedTitle: '適正距離補正（遠距離武器・斬れ味なし）',
    effectiveDistanceMultiplier: '実効物理距離倍率',
    mainAmmoLabel: 'メイン弾種 / ビン',
    criticalDistanceBadge: '適正距離（オレンジ照準）',
    outOfRangeBadge: '適正距離外（白照準・{penalty}）',
    distancePresetLabel: '維持率の目安:',
    distanceUptimeLabel: '適正距離維持率',
    distanceFootnote:
      '※ 射程外（OUT OF RANGE＝0）・弾／ビン固有の威力倍率は対象外です。',
    distanceLow: '低め',
    distanceNormal: '普通',
    distanceHigh: '高め',

    conditionsTitle: '攻撃スタイル・肉質条件',
    conditionsRawPrefix: '物理',
    conditionsElementPrefix: '属性',
    conditionsNote: '物理と属性のダメージ比率を決める目安',
    attackStyleLabel: '攻撃スタイル（武器種切替で自動選択）',
    customMvBadge: 'カスタム（MV {mv}）',
    resetToWeaponDefault: '{weapon}の既定に戻す',
    defaultBadge: '既定',
    adjustMvSummary: 'モーション値を数値で微調整（現在 MV {mv}）',
    mvInputLabel: '代表モーション値（MV）',
    mvInputNote: '低いほど属性寄り、高いほど物理寄り',
    hitzoneArchetypeLabel: '想定相手の代表パターン',
    customHitzoneBadge: 'カスタム（物理 {raw} / 属性 {elem}）',
    rawHitzoneLabel: '物理肉質',
    elementHitzoneLabel: '属性肉質',
    unusedForElementless: '無属性のため未使用',
    adjustHitzoneSummary: '肉質を数値で微調整（現在 物理 {raw} / 属性 {elem}）',
    rawHitzoneRangeLabel: '物理肉質（{min}〜{max}）',
    elementHitzoneRangeLabel: '属性肉質（{min}〜{max}）',
    advancedTitle: '上級者向け詳細設定（傷口ボーナス・一時バフ）',
    advancedActivePrefix: '適用中:',
    woundLabel: '傷口攻撃率（弱点特効の追加会心 +3〜+20%）',
    woundNote: '弱点特効発動時のうち傷口を殴る割合',
    buffLabel: '一時バフ加算合計（基礎攻撃力）',
    buffNote: '食事・狩猟笛旋律等も含めて直接入力可',
    buffAllIn: '全部のせ +{total}',
    clear: 'クリア',
    woundBadge: '傷口{percent}%',
    buffBadge: 'バフ+{value}',

    mvLight: '手数重視',
    mvLightWeapons: '双剣・片手・弓等',
    mvBalanced: 'バランス',
    mvBalancedWeapons: '太刀・ランス等',
    mvHeavy: '重撃寄り',
    mvHeavyWeapons: 'ハンマー・チャアク等',
    mvUltraHeavy: '一撃重視',
    mvUltraHeavyWeapons: '大剣等',

    hzRawHard: '硬め',
    hzRawHardNote: '非弱点寄り',
    hzRawNormal: '標準',
    hzRawNormalNote: '弱点ライン',
    hzRawSoft: '柔らかめ',
    hzRawSoftNote: '弱点部位',

    hzElemLow: '通りにくい',
    hzElemMid: 'ふつう',
    hzElemHigh: '通りやすい',

    hzArchBalanced: '標準的な弱点',
    hzArchBalancedNote: '物理・属性バランス',
    hzArchElemWeak: '属性が通りやすい',
    hzArchElemWeakNote: '属性武器が映える相手',
    hzArchRawWeak: '物理寄り・属性渋め',
    hzArchRawWeakNote: '物理優先になりやすい',
    hzArchHard: '硬め・非弱点寄り',
    hzArchHardNote: '弾かれにくい硬い部位',

    skillPanelTitle: 'スキル＆発動率',
    skillPanelSubtitle:
      'Lv0 のスキルは計算対象外。発動率を動かすと即座にランキングへ反映されます',
    undo: '元に戻す',
    resetAllSkills: 'スキル全リセット',
    filterActiveOnly: '発動中のみ',
    filterHideUnavailable: '非対応を隠す',
    noMatchingSkills:
      '条件に一致するスキルがありません。上の絞り込みを解除してください。',
    alwaysSkillsHeading: '常時発動スキル（発動率 100% 固定）',
    conditionalSkillsHeading: '条件付きスキル（0〜100% 発動率スライダー）',
    unavailableForWeapon: '{weapon}非対応',
    unavailableForElementless: '無属性非対応',
    currentWeaponFallback: '現武器種',
    maxLvGroupBonus: '{weapon}の最大Lv{lv}補正:',
    decreaseLevelAria: '{skill}のレベルを1下げる',
    increaseLevelAria: '{skill}のレベルを1上げる',
    uptimeLabel: '発動率',

    effectAtk: '攻',
    effectAff: '会',
    effectRawCrit: '物理会心',
    effectElem: '属',
    effectElemCrit: '属会心',

    summaryTitle: '1ヒット総合期待ダメージ（物理＋属性）',
    activeSkillsBadge: '発動スキル {count}件',
    rawLabel: '物理',
    elementLabel: '属性',
    avgAttackLabel: '平均実効攻撃力',
    avgElementLabel: '平均実効属性値',
    avgAffinityLabel: '平均実効会心率',
    critMultLabel: '会心倍率（物理 / 属性）',
    sharpnessSummary: '斬れ味: ×{raw} / ×{elem}',
    distanceSummary: '適正距離（物理のみ）: ×{dist}',
    summaryFooterNote: '確率加重平均（会心100%超過ロス反映済）',
    rawEffectiveLabel: '物理生期待値',

    rankingAria: 'ランキング表示切替',
    tabCut: '削るおすすめ順',
    tabAdd: '足すおすすめ順',
    cutLead:
      '上のスキルほど、1Lv削った際の火力損失が小さい（生存・快適枠への入れ替え候補）',
    cutRightLabel: '1Lvダウン時の損失',
    cutLegendNone: 'ほぼなし（〜0.2%）',
    cutLegendSmall: '小（〜1.2%）',
    cutLegendMid: '中（〜2.5%）',
    cutLegendLarge: '大（2.5%超）',
    cutEmpty:
      '発動中のスキルがありません。左のパネルでスキルレベルを上げるとランキングが表示されます。',
    cutAction: '1Lv下げる',

    addLead:
      '上のスキルほど、1Lv足した際の火力上昇が大きい（未発動スキルも設定発動率で試算）',
    addRightLabel: '1Lvアップ時の伸び',
    addLegendLarge: '大（+2.5%以上）',
    addLegendMid: '中（+1.2%以上）',
    addLegendSmall: '小（+0.2%超）',
    addLegendNone: 'ほぼなし（+0.2%以下）',
    addEmpty: 'すべてのスキルが最大レベルに達しています。',
    addAction: '1Lv上げる',

    footerHeading: '計算の前提・免責',
    footerStorageNote: '入力内容はブラウザの localStorage に自動保存されます',
    footerBullet1:
      '条件付きスキル同士は独立に発動するとみなし、ON/OFF の全組み合わせを確率加重平均しています（会心率 100% 超過ロスは物理・属性双方へ反映）。',
    footerBullet2:
      '弱点特効は既定で有効部位（肉質 45 以上）の会心率のみを反映し、傷口ボーナス（+3〜+20%）と一時バフ（護符・鬼人薬G・種・粉塵等）は「上級者向け詳細設定」から任意で加算できます。',
    footerBullet3:
      '連撃は 5 回継続ヒット時の数値を使用し、属性値の上限（キャップ）は未考慮です。',
    footerBullet4:
      '遠距離武器（ライトボウガン・ヘビィボウガン・弓）では斬れ味補正を 1.00 固定とし、散弾・接撃ビンは遠すぎ（白照準）、その他は近すぎ（白照準）の物理減衰のみ適用します（射程外 OUT OF RANGE・弾／ビン固有倍率は対象外）。',
    footerDisclaimer:
      '非公式ファンメイドツールです。「モンスターハンター」「モンハン」は株式会社カプコンの登録商標です。公式非公開の計算式・補正値・武器種グループ分け・一時バフ加算値・距離補正の扱い等は、一般的な公開・検証情報をもとに独自整理した目安・近似仕様であり、アップデート等で実仕様と異なる場合があります（確認中: Steam 版 Ver. 1.043.00.00 時点）。',
    footerAuthorPrefix: '制作・管理：bogey1301',
    footerXLinkAria: 'bogey1301 の X プロフィールを開く',
  },
  en: {
    pageTitle: 'MH Damage Efficiency Simulator | Expected Value & Skill Ranking',
    appTitle: 'MH Damage Efficiency Simulator',
    appBadge: 'Expected Value & Skill Ranking',
    appSubtitle:
      'Use uptime sliders to calculate expected damage and instant Cut / Add skill rankings',
    gameSelectorLabel: 'Game',
    languageLabel: 'Language',

    weaponStatusTitle: 'Weapon Stats',
    templatesLabel: 'Presets',
    weaponTypeLabel: 'Weapon Type',
    displayedAttackLabel: 'Displayed Attack',
    baseAttackLabel: 'True Raw Attack',
    usingDisplayedAttack: 'Displayed Input',
    convertFromDisplayed: 'Use Displayed Value',
    noBloatNote: 'Without bloat multiplier',
    baseAffinityLabel: 'Weapon Affinity (%)',
    elementTypeLabel: 'Element Type',
    elementlessButton: 'Raw (None)',
    elementalButton: 'Elemental',
    elementValueLabel: 'Element (Displayed)',
    elementNotNeeded: 'Not used for raw weapons',
    sharpnessLabel: 'Sharpness',

    rangedTitle: 'Critical Distance (Ranged / No Sharpness)',
    effectiveDistanceMultiplier: 'Effective Raw Distance',
    mainAmmoLabel: 'Main Ammo / Coating',
    criticalDistanceBadge: 'Critical Distance (Orange)',
    outOfRangeBadge: 'Outside Range (White / {penalty})',
    distancePresetLabel: 'Uptime presets:',
    distanceUptimeLabel: 'Crit Distance Uptime',
    distanceFootnote:
      '* OUT OF RANGE (0×) and intrinsic ammo/coating multipliers are not included.',
    distanceLow: 'Low',
    distanceNormal: 'Normal',
    distanceHigh: 'High',

    conditionsTitle: 'Attack Style & Hitzones',
    conditionsRawPrefix: 'Raw',
    conditionsElementPrefix: 'Elem',
    conditionsNote: 'Controls the ratio between raw and elemental damage',
    attackStyleLabel: 'Attack Style (auto-selected per weapon)',
    customMvBadge: 'Custom (MV {mv})',
    resetToWeaponDefault: 'Reset to {weapon} default',
    defaultBadge: 'Default',
    adjustMvSummary: 'Fine-tune Motion Value (current MV {mv})',
    mvInputLabel: 'Motion Value (MV)',
    mvInputNote: 'Lower favors element; higher favors raw',
    hitzoneArchetypeLabel: 'Target Presets',
    customHitzoneBadge: 'Custom (Raw {raw} / Elem {elem})',
    rawHitzoneLabel: 'Raw Hitzone',
    elementHitzoneLabel: 'Element Hitzone',
    unusedForElementless: 'Unused for raw',
    adjustHitzoneSummary:
      'Fine-tune Hitzones (current Raw {raw} / Elem {elem})',
    rawHitzoneRangeLabel: 'Raw Hitzone ({min}–{max})',
    elementHitzoneRangeLabel: 'Element Hitzone ({min}–{max})',
    advancedTitle: 'Advanced Settings (Wound Bonus & Temp Buffs)',
    advancedActivePrefix: 'Active:',
    woundLabel: 'Wound Hit Rate (WEX bonus affinity +3 to +20%)',
    woundNote: 'Share of WEX hits that land on a wound',
    buffLabel: 'Temp Buff Total (True Raw)',
    buffNote: 'Includes meals, Horn melodies, etc.',
    buffAllIn: 'All +{total}',
    clear: 'Clear',
    woundBadge: 'Wound {percent}%',
    buffBadge: 'Buff +{value}',

    mvLight: 'Fast / Multi-hit',
    mvLightWeapons: 'DB, SnS, Bow, etc.',
    mvBalanced: 'Balanced',
    mvBalancedWeapons: 'LS, Lance, etc.',
    mvHeavy: 'Heavy',
    mvHeavyWeapons: 'Hammer, CB, etc.',
    mvUltraHeavy: 'Big Hit',
    mvUltraHeavyWeapons: 'Great Sword, etc.',

    hzRawHard: 'Hard',
    hzRawHardNote: 'Non-weak spot',
    hzRawNormal: 'Standard',
    hzRawNormalNote: 'Weak-spot threshold',
    hzRawSoft: 'Soft',
    hzRawSoftNote: 'Good weak spot',

    hzElemLow: 'Low',
    hzElemMid: 'Medium',
    hzElemHigh: 'High',

    hzArchBalanced: 'Standard Weak Spot',
    hzArchBalancedNote: 'Balanced raw & element',
    hzArchElemWeak: 'Element-Weak',
    hzArchElemWeakNote: 'Great for elemental builds',
    hzArchRawWeak: 'Raw-Favored',
    hzArchRawWeakNote: 'Raw dominates element',
    hzArchHard: 'Hard / Non-Weak',
    hzArchHardNote: 'Tough hitzone',

    skillPanelTitle: 'Skills & Uptime',
    skillPanelSubtitle:
      'Lv0 skills are excluded. Adjusting uptime updates rankings immediately.',
    undo: 'Undo',
    resetAllSkills: 'Reset All Skills',
    filterActiveOnly: 'Active Only',
    filterHideUnavailable: 'Hide Unavailable',
    noMatchingSkills:
      'No skills match the current filters. Clear the toggles above.',
    alwaysSkillsHeading: 'Always-On Skills (Fixed 100% Uptime)',
    conditionalSkillsHeading: 'Conditional Skills (0–100% Uptime Slider)',
    unavailableForWeapon: 'Not for {weapon}',
    unavailableForElementless: 'Elemental only',
    currentWeaponFallback: 'this weapon',
    maxLvGroupBonus: '{weapon} Lv{lv} max:',
    decreaseLevelAria: 'Decrease {skill} level by 1',
    increaseLevelAria: 'Increase {skill} level by 1',
    uptimeLabel: 'Uptime',

    effectAtk: 'Atk',
    effectAff: 'Aff',
    effectRawCrit: 'RawCrit',
    effectElem: 'Elem',
    effectElemCrit: 'ElemCrit',

    summaryTitle: 'Expected Damage / Hit (Raw + Element)',
    activeSkillsBadge: '{count} active',
    rawLabel: 'Raw',
    elementLabel: 'Element',
    avgAttackLabel: 'Avg. Effective Attack',
    avgElementLabel: 'Avg. Effective Element',
    avgAffinityLabel: 'Avg. Effective Affinity',
    critMultLabel: 'Crit Multiplier (Raw / Elem)',
    sharpnessSummary: 'Sharpness: ×{raw} / ×{elem}',
    distanceSummary: 'Crit Distance (raw): ×{dist}',
    summaryFooterNote: 'Probability-weighted (100% affinity cap applied)',
    rawEffectiveLabel: 'Effective Raw',

    rankingAria: 'Ranking tab switch',
    tabCut: 'Cut Priority',
    tabAdd: 'Add Priority',
    cutLead:
      'Top skills lose the least DPS when dropped by 1 Lv (best slots to swap for comfort/survival)',
    cutRightLabel: 'Loss at -1 Lv',
    cutLegendNone: 'Minimal (≤0.2%)',
    cutLegendSmall: 'Small (≤1.2%)',
    cutLegendMid: 'Medium (≤2.5%)',
    cutLegendLarge: 'Large (>2.5%)',
    cutEmpty:
      'No active skills. Increase skill levels on the left panel to see rankings.',
    cutAction: '-1 Lv',

    addLead:
      'Top skills gain the most DPS when raised by 1 Lv (Lv0 skills use their configured uptime)',
    addRightLabel: 'Gain at +1 Lv',
    addLegendLarge: 'Large (≥+2.5%)',
    addLegendMid: 'Medium (≥+1.2%)',
    addLegendSmall: 'Small (>+0.2%)',
    addLegendNone: 'Minimal (≤+0.2%)',
    addEmpty: 'All available skills are already at max level.',
    addAction: '+1 Lv',

    footerHeading: 'Assumptions & Disclaimer',
    footerStorageNote: 'Inputs are auto-saved in your browser localStorage',
    footerBullet1:
      'Conditional skills are assumed independent; expected values are computed by probability-weighted average over all ON/OFF states (100% affinity cap applies to both raw and element).',
    footerBullet2:
      'Weakness Exploit uses weak-spot affinity (hitzone 45+) by default. Wound bonus (+3–20%) and temp buffs (charms, drugs, seeds, powders) can be added under Advanced Settings.',
    footerBullet3:
      'Burst uses its 5-hit active values. Elemental caps are not currently applied.',
    footerBullet4:
      'Ranged weapons (LBG, HBG, Bow) fix sharpness at 1.00 and apply white-reticle raw falloff only (too far for Spread / Close-range Coating; too close for others). OUT OF RANGE and intrinsic ammo/coating multipliers are excluded.',
    footerDisclaimer:
      'Unofficial fan-made tool. "Monster Hunter" is a registered trademark of Capcom Co., Ltd. Undisclosed formulas, multipliers, weapon-groupings, buff values, and distance rules are approximate models based on publicly shared testing and may differ after game updates (checked: Steam Ver. 1.043.00.00).',
    footerAuthorPrefix: 'Created by bogey1301',
    footerXLinkAria: 'Open bogey1301 on X',
  },
} as const

export type UiText = Readonly<Record<keyof (typeof UI_TEXT)['ja'], string>>

/**
 * 簡易テンプレート置換（例: formatText('Custom (MV {mv})', { mv: 35 })）。
 */
export function formatText(
  template: string,
  params: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  )
}
