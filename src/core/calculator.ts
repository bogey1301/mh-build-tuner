import { clamp } from './math'
import type {
  BuildConfig,
  ExpectedValueResult,
  GameDataset,
  RangedAmmoProfile,
  SharpnessLevel,
  SkillDefinition,
  SkillEffect,
  SkillState,
  WeaponTypeDefinition,
} from './types'

/**
 * スキル効果の合算値を保持する内部用型。
 */
interface EffectTotals {
  readonly attackFlat: number
  readonly attackPercent: number
  readonly affinity: number
  readonly criticalMultiplierBonus: number
  readonly elementFlat: number
  readonly elementPercent: number
  readonly criticalElementBonus: number
}

/**
 * 確率的に ON/OFF が揺らぐ条件付きスキル1件分の内部用型。
 */
interface ProbabilisticSkill {
  readonly effect: SkillEffect
  /** 発動確率（0 < uptime < 1） */
  readonly uptime: number
}

const ZERO_TOTALS: EffectTotals = {
  attackFlat: 0,
  attackPercent: 0,
  affinity: 0,
  criticalMultiplierBonus: 0,
  elementFlat: 0,
  elementPercent: 0,
  criticalElementBonus: 0,
}

const FALLBACK_SHARPNESS: SharpnessLevel = {
  id: 'default',
  label: '既定',
  rawMultiplier: 1.0,
  elementMultiplier: 1.0,
}

const NO_SHARPNESS: SharpnessLevel = {
  id: 'none',
  label: 'なし',
  rawMultiplier: 1.0,
  elementMultiplier: 1.0,
}

/**
 * スキル定義リストから、全スキル Lv0・既定発動率の初期状態マップを生成する。
 */
export function createDefaultSkillStates(
  skills: readonly SkillDefinition[],
): BuildConfig['skills'] {
  const states: Record<string, SkillState> = {}
  for (const skill of skills) {
    states[skill.id] = {
      level: 0,
      uptime: skill.defaultUptime,
    }
  }
  return states
}

/**
 * 合算値に1スキル分の効果を加えた新しい EffectTotals を返す（イミュータブル更新）。
 */
function addEffect(totals: EffectTotals, effect: SkillEffect): EffectTotals {
  return {
    attackFlat: totals.attackFlat + (effect.attackFlat ?? 0),
    attackPercent: totals.attackPercent + (effect.attackPercent ?? 0),
    affinity: totals.affinity + (effect.affinity ?? 0),
    criticalMultiplierBonus:
      totals.criticalMultiplierBonus + (effect.criticalMultiplierBonus ?? 0),
    elementFlat: totals.elementFlat + (effect.elementFlat ?? 0),
    elementPercent: totals.elementPercent + (effect.elementPercent ?? 0),
    criticalElementBonus:
      totals.criticalElementBonus + (effect.criticalElementBonus ?? 0),
  }
}

/**
 * 選択中の武器種IDから武器種定義を取得する。
 * 見つからない場合は作品のデフォルト武器種（それもなければ先頭）を返す。
 */
export function resolveWeaponType(
  dataset: GameDataset,
  weaponTypeId: string,
): WeaponTypeDefinition | undefined {
  const matched = dataset.weaponTypes.find((w) => w.id === weaponTypeId)
  if (matched) {
    return matched
  }
  return (
    dataset.weaponTypes.find((w) => w.id === dataset.defaultWeaponTypeId) ??
    dataset.weaponTypes[0]
  )
}

/**
 * 指定された武器種で選択可能な弾種・ビンプロファイル一覧を取得する。
 */
export function getAvailableRangedAmmoProfiles(
  dataset: GameDataset,
  weaponTypeId: string,
): readonly RangedAmmoProfile[] {
  return dataset.rangedAmmoProfiles.filter((profile) =>
    profile.weaponTypeIds.includes(weaponTypeId),
  )
}

/**
 * 選択中の武器種とプロファイルIDから適正距離プロファイルを解決する。
 * 見つからない場合は該当武器種の先頭プロファイルを返す。
 */
export function resolveRangedAmmoProfile(
  dataset: GameDataset,
  weaponTypeId: string,
  profileId?: string,
): RangedAmmoProfile | undefined {
  const candidates = getAvailableRangedAmmoProfiles(dataset, weaponTypeId)
  if (candidates.length === 0) {
    return undefined
  }
  if (profileId) {
    const matched = candidates.find((profile) => profile.id === profileId)
    if (matched) {
      return matched
    }
  }
  return candidates[0]
}

/**
 * 指定された武器種でスキルが利用可能（発動可能）かどうかを判定する。
 * requiredWeaponGroupId が未指定、または weaponType が未指定の場合は true を返す。
 */
export function isSkillAvailableForWeaponType(
  skillDef: SkillDefinition,
  weaponType?: WeaponTypeDefinition,
): boolean {
  if (!skillDef.requiredWeaponGroupId || !weaponType) {
    return true
  }
  return weaponType.groupIds.includes(skillDef.requiredWeaponGroupId)
}

/**
 * 武器種グループを考慮した効果テーブルを返す（内部ヘルパー）。
 */
function resolveEffectsTable(
  skillDef: SkillDefinition,
  weaponType?: WeaponTypeDefinition,
): readonly SkillEffect[] {
  if (skillDef.effectsByGroup && weaponType) {
    for (const groupId of weaponType.groupIds) {
      const overrideTable = skillDef.effectsByGroup[groupId]
      if (overrideTable) {
        return overrideTable
      }
    }
  }
  return skillDef.effectsByLevel
}

/**
 * 武器種グループとレベルを考慮してスキル効果定義を取得する。
 * レベル 0 以下の場合は undefined。
 * UI の効果バッジ表示と計算エンジンで同一ロジックを共有する。
 */
export function resolveSkillEffect(
  skillDef: SkillDefinition,
  level: number,
  weaponType?: WeaponTypeDefinition,
): SkillEffect | undefined {
  if (level <= 0) {
    return undefined
  }
  const safeLevel = Math.min(level, skillDef.maxLevel)
  return resolveEffectsTable(skillDef, weaponType)[safeLevel - 1]
}

/**
 * スキルが属性専用効果のみで構成されるかを自動判定する。
 * 物理攻撃・会心率・物理会心倍率のいずれかを含むスキル（例: 連撃）は false を返す。
 */
export function isElementOnlySkill(
  skillDef: SkillDefinition,
  weaponType?: WeaponTypeDefinition,
): boolean {
  const effects = resolveEffectsTable(skillDef, weaponType)
  let hasElement = false

  for (const effect of effects) {
    const hasRawOrAffinity =
      (effect.attackFlat ?? 0) !== 0 ||
      (effect.attackPercent ?? 0) !== 0 ||
      (effect.affinity ?? 0) !== 0 ||
      (effect.criticalMultiplierBonus ?? 0) !== 0
    if (hasRawOrAffinity) {
      return false
    }
    if (
      (effect.elementFlat ?? 0) !== 0 ||
      (effect.elementPercent ?? 0) !== 0 ||
      (effect.criticalElementBonus ?? 0) !== 0
    ) {
      hasElement = true
    }
  }

  return hasElement
}

/**
 * 現在の武器種および無属性状態に対して、スキルが有効（実効性あり）かを判定する。
 * 足し算ランキングの除外判定と SkillPanel の絞り込みで同一ルールを共有する。
 */
export function isSkillEffectiveForBuild(
  skillDef: SkillDefinition,
  weaponType: WeaponTypeDefinition | undefined,
  isElementless: boolean,
): boolean {
  if (!isSkillAvailableForWeaponType(skillDef, weaponType)) {
    return false
  }
  if (isElementless && isElementOnlySkill(skillDef, weaponType)) {
    return false
  }
  return true
}

/**
 * 選択中の斬れ味IDから物理・属性補正をまとめて取得する。
 */
function resolveSharpness(
  dataset: GameDataset,
  sharpnessId: string,
): SharpnessLevel {
  const matched = dataset.sharpnessLevels.find((s) => s.id === sharpnessId)
  if (matched) {
    return matched
  }
  const fallback = dataset.sharpnessLevels.find(
    (s) => s.id === dataset.defaultSharpnessId,
  )
  return fallback ?? FALLBACK_SHARPNESS
}

/**
 * クランプ済み会心率（-100 〜 100）から物理の会心期待倍率を計算する。
 * - 正の会心: 1 + (会心率 / 100) * (会心ダメージ倍率 - 1)
 * - 負の会心: 1 + (会心率 / 100) * (1 - マイナス会心倍率)
 */
function calcRawCriticalFactor(
  clampedAffinity: number,
  criticalMultiplier: number,
  negativeCriticalMultiplier: number,
): number {
  const ratio = clampedAffinity / 100
  if (ratio >= 0) {
    return 1 + ratio * (criticalMultiplier - 1)
  }
  return 1 + ratio * (1 - negativeCriticalMultiplier)
}

/**
 * クランプ済み会心率（-100 〜 100）から属性の会心期待倍率を計算する。
 * マイナス会心は属性ダメージを減衰させないため、正の会心時のみ会心撃【属性】を反映する。
 */
function calcElementCriticalFactor(
  clampedAffinity: number,
  criticalElementMultiplier: number,
): number {
  if (clampedAffinity <= 0) {
    return 1
  }
  return 1 + (clampedAffinity / 100) * (criticalElementMultiplier - 1)
}

/**
 * ビルド構成と作品データから、発動率を考慮した厳密な物理・属性期待値を計算する。
 *
 * 条件付きスキル同士は独立に発動するとみなし、ON/OFF の全組み合わせを
 * 再帰DFSで走査して確率加重平均を算出する。
 * これにより、複数スキル重複時の「100%超過（過剰会心）ロス」を
 * 物理の超会心・属性の会心撃【属性】の双方へ正確に反映できる。
 *
 * 計算式（1状態あたり／公式非公開のため一般的な公開・検証情報に基づく近似式）:
 *   攻撃力 = 基礎攻撃力 * (1 + 攻撃割合補正 / 100) + 攻撃固定加算 + 一時バフ固定加算
 *   属性値 = 素の属性値 > 0 ? 素の属性値 * (1 + 属性割合補正 / 100) + 属性固定加算 : 0
 *   物理生期待値 = 攻撃力 * 物理斬れ味 * 物理会心期待倍率
 *   物理期待ダメ = 物理生期待値 * 物理距離倍率 * (MV / 100) * (物理肉質 / 100)
 *   属性期待ダメ = (属性値 / 10) * 属性斬れ味 * 属性会心期待倍率 * (属性肉質 / 100)
 *   総合期待ダメ = 物理期待ダメ + 属性期待ダメ
 *
 * ※ 属性値の上限（キャップ）はパッチや武器種差があるため、現時点では未制限の素計算。
 * ※ マイナス会心時の属性非減衰・適正距離補正の物理限定適用も一般的な検証仕様に基づく。
 */
export function calculateExpectedValue(
  dataset: GameDataset,
  build: BuildConfig,
): ExpectedValueResult {
  const weaponType = resolveWeaponType(dataset, build.weapon.weaponTypeId)
  // 遠距離武器など斬れ味を使わない武器種は斬れ味補正を 1.00 固定にし、適正距離補正を物理のみへ適用する
  const usesSharpness = weaponType?.usesSharpness !== false
  const sharpness = usesSharpness
    ? resolveSharpness(dataset, build.weapon.sharpnessId)
    : NO_SHARPNESS
  const criticalDistanceUptime = clamp(
    build.target.criticalDistanceUptime ?? 1,
    0,
    1,
  )
  const rangedProfile = usesSharpness
    ? undefined
    : resolveRangedAmmoProfile(
        dataset,
        weaponType?.id ?? build.weapon.weaponTypeId,
        build.target.rangedAmmoProfileId,
      )
  const outOfRangeMultiplier = clamp(
    rangedProfile?.outOfRangeMultiplier ?? 1,
    0,
    1,
  )
  const distanceMultiplier = usesSharpness
    ? 1
    : criticalDistanceUptime * 1 +
      (1 - criticalDistanceUptime) * outOfRangeMultiplier
  const woundUptime = clamp(build.target.woundUptime ?? 0, 0, 1)
  const bonusAttackFlat = Math.max(0, build.target.bonusAttackFlat ?? 0)
  const motionFactor = Math.max(0, build.target.motionValue) / 100
  const rawHitzoneFactor = clamp(build.target.rawHitzone, 0, 100) / 100
  const elementHitzoneFactor = clamp(build.target.elementHitzone, 0, 100) / 100

  // 常時発動するスキル効果は先にまとめ、確率分岐（2^k）の対象を最小化する
  let baseTotals = ZERO_TOTALS
  const probabilisticSkills: ProbabilisticSkill[] = []

  for (const skillDef of dataset.skills) {
    const state = build.skills[skillDef.id]
    if (!state) {
      continue
    }

    const effect = resolveSkillEffect(skillDef, state.level, weaponType)
    if (!effect) {
      continue
    }

    const effectiveUptime = skillDef.isConditional
      ? clamp(state.uptime, 0, 1)
      : 1

    if (effectiveUptime <= 0) {
      continue
    }
    if (effectiveUptime >= 1) {
      // 傷口ボーナスを持つスキルは、傷口攻撃率に応じて通常発動／傷口発動の2分岐にする
      if ((effect.woundAffinityBonus ?? 0) !== 0 && woundUptime > 0) {
        if (woundUptime >= 1) {
          baseTotals = addEffect(baseTotals, {
            ...effect,
            affinity: (effect.affinity ?? 0) + (effect.woundAffinityBonus ?? 0),
          })
        } else {
          baseTotals = addEffect(baseTotals, effect)
          probabilisticSkills.push({
            effect: { affinity: effect.woundAffinityBonus },
            uptime: woundUptime,
          })
        }
      } else {
        baseTotals = addEffect(baseTotals, effect)
      }
      continue
    }

    probabilisticSkills.push({ effect, uptime: effectiveUptime })
  }

  let weightedAttack = 0
  let weightedElement = 0
  let weightedAffinity = 0
  let weightedCriticalMultiplier = 0
  let weightedCriticalElementMultiplier = 0
  let weightedRawEffectiveValue = 0
  let weightedRawDamage = 0
  let weightedElementDamage = 0

  // 状態ごとの確率を掛けながら期待値を累積する（中間配列を作らないため省メモリ）
  const walkStates = (
    index: number,
    probability: number,
    totals: EffectTotals,
  ): void => {
    if (index === probabilisticSkills.length) {
      const attack =
        build.weapon.baseAttack * (1 + totals.attackPercent / 100) +
        totals.attackFlat +
        bonusAttackFlat
      const element =
        build.weapon.baseElement > 0
          ? build.weapon.baseElement * (1 + totals.elementPercent / 100) +
            totals.elementFlat
          : 0
      const affinity = clamp(
        build.weapon.baseAffinity + totals.affinity,
        -100,
        100,
      )
      const criticalMultiplier =
        dataset.baseCriticalMultiplier + totals.criticalMultiplierBonus
      const criticalElementMultiplier = 1 + totals.criticalElementBonus

      const rawCritFactor = calcRawCriticalFactor(
        affinity,
        criticalMultiplier,
        dataset.negativeCriticalMultiplier,
      )
      const elementCritFactor = calcElementCriticalFactor(
        affinity,
        criticalElementMultiplier,
      )

      const rawEffectiveValue = attack * sharpness.rawMultiplier * rawCritFactor
      const rawDamage =
        rawEffectiveValue *
        distanceMultiplier *
        motionFactor *
        rawHitzoneFactor
      const elementDamage =
        (element / 10) *
        sharpness.elementMultiplier *
        elementCritFactor *
        elementHitzoneFactor

      weightedAttack += probability * attack
      weightedElement += probability * element
      weightedAffinity += probability * affinity
      weightedCriticalMultiplier += probability * criticalMultiplier
      weightedCriticalElementMultiplier +=
        probability * criticalElementMultiplier
      weightedRawEffectiveValue += probability * rawEffectiveValue
      weightedRawDamage += probability * rawDamage
      weightedElementDamage += probability * elementDamage
      return
    }

    const current = probabilisticSkills[index]
    const woundBonus = current.effect.woundAffinityBonus ?? 0
    if (woundBonus !== 0 && woundUptime > 0) {
      // 3分岐: 未発動 / 通常発動（傷口なし） / 傷口発動
      const activeTotals = addEffect(totals, current.effect)
      const woundTotals = addEffect(activeTotals, { affinity: woundBonus })
      walkStates(
        index + 1,
        probability * current.uptime * woundUptime,
        woundTotals,
      )
      walkStates(
        index + 1,
        probability * current.uptime * (1 - woundUptime),
        activeTotals,
      )
      walkStates(index + 1, probability * (1 - current.uptime), totals)
      return
    }
    // 発動した場合の分岐
    walkStates(
      index + 1,
      probability * current.uptime,
      addEffect(totals, current.effect),
    )
    // 発動しなかった場合の分岐
    walkStates(index + 1, probability * (1 - current.uptime), totals)
  }

  walkStates(0, 1, baseTotals)

  return {
    effectiveAttack: weightedAttack,
    effectiveElement: weightedElement,
    effectiveAffinity: weightedAffinity,
    criticalMultiplier: weightedCriticalMultiplier,
    criticalElementMultiplier: weightedCriticalElementMultiplier,
    sharpnessMultiplier: sharpness.rawMultiplier,
    elementSharpnessMultiplier: sharpness.elementMultiplier,
    distanceMultiplier,
    rawEffectiveValue: weightedRawEffectiveValue,
    rawExpectedDamage: weightedRawDamage,
    elementExpectedDamage: weightedElementDamage,
    expectedValue: weightedRawDamage + weightedElementDamage,
  }
}
