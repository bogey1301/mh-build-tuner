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
 * 割合補正（attackMultiplier / elementMultiplier）は独立乗算で保持する。
 */
interface EffectTotals {
  readonly attackFlat: number
  readonly attackMultiplier: number
  readonly affinity: number
  readonly criticalMultiplierBonus: number
  readonly elementFlat: number
  readonly elementMultiplier: number
  readonly criticalElementBonus: number
}

/**
 * 確率的に ON/OFF が揺らぐスキルの DP 状態バケット。
 * 会心率合計（および会心倍率変化）ごとに確率と、
 * 乗算寄与・固定加算寄与の重み付き和を保持する。
 */
interface ProbabilisticBucket {
  /** このバケットに到達する確率の合計 */
  prob: number
  /** Σ (probability * このバケットに到達するまでの攻撃乗算倍率) */
  attackMultSum: number
  /** Σ (probability * このバケットに到達するまでの攻撃固定加算) */
  attackFlatSum: number
  /** Σ (probability * このバケットに到達するまでの属性乗算倍率) */
  elementMultSum: number
  /** Σ (probability * このバケットに到達するまでの属性固定加算) */
  elementFlatSum: number
  /** クランプ前の会心率合計 */
  readonly affinity: number
  /** 物理会心ダメージ倍率加算値 */
  readonly criticalMultiplierBonus: number
  /** 属性会心ダメージ倍率加算値 */
  readonly criticalElementBonus: number
}

const ZERO_TOTALS: EffectTotals = {
  attackFlat: 0,
  attackMultiplier: 1,
  affinity: 0,
  criticalMultiplierBonus: 0,
  elementFlat: 0,
  elementMultiplier: 1,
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
 * 攻撃力・属性値の割合補正はそれぞれ独立に乗算する。
 */
function addEffect(totals: EffectTotals, effect: SkillEffect): EffectTotals {
  return {
    attackFlat: totals.attackFlat + (effect.attackFlat ?? 0),
    attackMultiplier:
      totals.attackMultiplier * (1 + (effect.attackPercent ?? 0) / 100),
    affinity: totals.affinity + (effect.affinity ?? 0),
    criticalMultiplierBonus:
      totals.criticalMultiplierBonus + (effect.criticalMultiplierBonus ?? 0),
    elementFlat: totals.elementFlat + (effect.elementFlat ?? 0),
    elementMultiplier:
      totals.elementMultiplier * (1 + (effect.elementPercent ?? 0) / 100),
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
 * 前提スキル（requiredSkillId）が現在のビルドで発動中（Lv1以上）かを判定する。
 * requiredSkillId が未指定、または buildSkills が未指定の場合は true を返す。
 */
export function isRequiredSkillActive(
  skillDef: SkillDefinition,
  buildSkills?: BuildConfig['skills'],
): boolean {
  if (!skillDef.requiredSkillId || !buildSkills) {
    return true
  }
  const requiredState = buildSkills[skillDef.requiredSkillId]
  return (requiredState?.level ?? 0) > 0
}

/**
 * 現在の武器種・無属性状態・前提スキルに対して、スキルが有効（実効性あり）かを判定する。
 * 足し算ランキングの除外判定と SkillPanel の絞り込みで同一ルールを共有する。
 */
export function isSkillEffectiveForBuild(
  skillDef: SkillDefinition,
  weaponType: WeaponTypeDefinition | undefined,
  isElementless: boolean,
  buildSkills?: BuildConfig['skills'],
): boolean {
  if (!isSkillAvailableForWeaponType(skillDef, weaponType)) {
    return false
  }
  if (isElementless && isElementOnlySkill(skillDef, weaponType)) {
    return false
  }
  if (!isRequiredSkillActive(skillDef, buildSkills)) {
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
 * 条件付きスキル同士は独立に発動するとみなし、次の2段階で厳密解を高速算出する:
 * 1. 会心率・会心倍率を変化させない確率付きスキルは、期待値の独立性（乗算の積の期待値＝期待値の積、
 *    固定加算の和の期待値＝期待値の和）により平均倍率・平均加算へ直接畳み込む（100% 厳密）。
 * 2. 会心率・会心倍率を変化させる確率付きスキルは、(会心率, 物理会心倍率, 属性会心倍率) を
 *    キーにした DP バケットで畳み込み、確率と乗算倍率・固定加算の重み付き和を厳密追跡する。
 * これにより、シリーズ・グループスキルを含む多数の条件付きスキルを同時発動しても
 * 2^k の組み合わせ爆発を起こさず、会心100%超過ロスを物理・属性双方へ正確に反映できる。
 *
 * 計算式（1状態あたり／公式非公開のため一般的な公開・検証情報に基づく近似式）:
 *   攻撃力 = 基礎攻撃力 * Π(1 + 攻撃割合補正_i / 100) + Σ攻撃固定加算_i + 一時バフ固定加算
 *   属性値 = 素の属性値 > 0 ? 素の属性値 * Π(1 + 属性割合補正_i / 100) + Σ属性固定加算_i : 0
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
  const hasElement = build.weapon.baseElement > 0

  // 常時発動するスキル効果と、会心に影響しない確率付きスキルの独立期待値（乗算・固定加算）を先にまとめる
  let baseTotals = ZERO_TOTALS
  let independentAttackMult = 1
  let independentAttackFlat = 0
  let independentElementMult = 1
  let independentElementFlat = 0
  const dependentBranches: Array<
    readonly { readonly prob: number; readonly effect: SkillEffect }[]
  > = []

  for (const skillDef of dataset.skills) {
    // 前提スキル（例: 連撃強化における連撃）が Lv0 なら効果なし
    if (!isRequiredSkillActive(skillDef, build.skills)) {
      continue
    }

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

    const woundBonus = effect.woundAffinityBonus ?? 0
    const affectsCrit =
      (effect.affinity ?? 0) !== 0 ||
      (effect.criticalMultiplierBonus ?? 0) !== 0 ||
      (effect.criticalElementBonus ?? 0) !== 0 ||
      (woundBonus !== 0 && woundUptime > 0)

    if (effectiveUptime >= 1) {
      if (woundBonus !== 0 && woundUptime > 0) {
        if (woundUptime >= 1) {
          baseTotals = addEffect(baseTotals, {
            ...effect,
            affinity: (effect.affinity ?? 0) + woundBonus,
          })
        } else {
          baseTotals = addEffect(baseTotals, effect)
          dependentBranches.push([
            { prob: 1 - woundUptime, effect: {} },
            { prob: woundUptime, effect: { affinity: woundBonus } },
          ])
        }
      } else {
        baseTotals = addEffect(baseTotals, effect)
      }
      continue
    }

    // 会心率・会心倍率に影響しない条件付きスキルは独立性により平均乗算・平均加算へ厳密畳み込みできる
    if (!affectsCrit) {
      const atkPct = effect.attackPercent ?? 0
      if (atkPct !== 0) {
        independentAttackMult *= 1 + (effectiveUptime * atkPct) / 100
      }
      independentAttackFlat += effectiveUptime * (effect.attackFlat ?? 0)
      if (hasElement) {
        const elemPct = effect.elementPercent ?? 0
        if (elemPct !== 0) {
          independentElementMult *= 1 + (effectiveUptime * elemPct) / 100
        }
        independentElementFlat += effectiveUptime * (effect.elementFlat ?? 0)
      }
      continue
    }

    if (woundBonus !== 0 && woundUptime > 0) {
      // 3分岐: 未発動 / 通常発動（傷口なし） / 傷口発動
      const woundEffect: SkillEffect = {
        ...effect,
        affinity: (effect.affinity ?? 0) + woundBonus,
      }
      dependentBranches.push([
        { prob: 1 - effectiveUptime, effect: {} },
        { prob: effectiveUptime * (1 - woundUptime), effect },
        { prob: effectiveUptime * woundUptime, effect: woundEffect },
      ])
      continue
    }

    dependentBranches.push([
      { prob: 1 - effectiveUptime, effect: {} },
      { prob: effectiveUptime, effect },
    ])
  }

  const baseAttackScaled =
    build.weapon.baseAttack *
    baseTotals.attackMultiplier *
    independentAttackMult
  const baseAttackFlatTotal =
    baseTotals.attackFlat + bonusAttackFlat + independentAttackFlat

  const baseElementScaled = hasElement
    ? build.weapon.baseElement *
      baseTotals.elementMultiplier *
      independentElementMult
    : 0
  const baseElementFlatTotal = hasElement
    ? baseTotals.elementFlat + independentElementFlat
    : 0

  // DP で会心依存の確率分岐を畳み込む（キーは会心率と会心倍率加算の組）
  const makeKey = (
    affinity: number,
    criticalMultiplierBonus: number,
    criticalElementBonus: number,
  ): string => `${affinity}|${criticalMultiplierBonus}|${criticalElementBonus}`

  let buckets = new Map<string, ProbabilisticBucket>()
  buckets.set(
    makeKey(
      build.weapon.baseAffinity + baseTotals.affinity,
      baseTotals.criticalMultiplierBonus,
      baseTotals.criticalElementBonus,
    ),
    {
      prob: 1,
      attackMultSum: 1,
      attackFlatSum: 0,
      elementMultSum: 1,
      elementFlatSum: 0,
      affinity: build.weapon.baseAffinity + baseTotals.affinity,
      criticalMultiplierBonus: baseTotals.criticalMultiplierBonus,
      criticalElementBonus: baseTotals.criticalElementBonus,
    },
  )

  for (const branchOptions of dependentBranches) {
    const nextBuckets = new Map<string, ProbabilisticBucket>()
    for (const bucket of buckets.values()) {
      for (const option of branchOptions) {
        if (option.prob <= 0) {
          continue
        }
        const nextProb = bucket.prob * option.prob
        const nextAffinity = bucket.affinity + (option.effect.affinity ?? 0)
        const nextCritMultBonus =
          bucket.criticalMultiplierBonus +
          (option.effect.criticalMultiplierBonus ?? 0)
        const nextCritElemBonus =
          bucket.criticalElementBonus +
          (option.effect.criticalElementBonus ?? 0)
        const optAtkMult = 1 + (option.effect.attackPercent ?? 0) / 100
        const optAtkFlat = option.effect.attackFlat ?? 0
        const optElemMult = hasElement
          ? 1 + (option.effect.elementPercent ?? 0) / 100
          : 1
        const optElemFlat = hasElement ? (option.effect.elementFlat ?? 0) : 0

        const addAtkMultSum = option.prob * bucket.attackMultSum * optAtkMult
        const addAtkFlatSum =
          option.prob * (bucket.attackFlatSum + bucket.prob * optAtkFlat)
        const addElemMultSum = option.prob * bucket.elementMultSum * optElemMult
        const addElemFlatSum =
          option.prob * (bucket.elementFlatSum + bucket.prob * optElemFlat)

        const key = makeKey(nextAffinity, nextCritMultBonus, nextCritElemBonus)
        const existing = nextBuckets.get(key)
        if (existing) {
          existing.prob += nextProb
          existing.attackMultSum += addAtkMultSum
          existing.attackFlatSum += addAtkFlatSum
          existing.elementMultSum += addElemMultSum
          existing.elementFlatSum += addElemFlatSum
        } else {
          nextBuckets.set(key, {
            prob: nextProb,
            attackMultSum: addAtkMultSum,
            attackFlatSum: addAtkFlatSum,
            elementMultSum: addElemMultSum,
            elementFlatSum: addElemFlatSum,
            affinity: nextAffinity,
            criticalMultiplierBonus: nextCritMultBonus,
            criticalElementBonus: nextCritElemBonus,
          })
        }
      }
    }
    buckets = nextBuckets
  }

  let weightedAttack = 0
  let weightedElement = 0
  let weightedAffinity = 0
  let weightedCriticalMultiplier = 0
  let weightedCriticalElementMultiplier = 0
  let weightedRawEffectiveValue = 0
  let weightedRawDamage = 0
  let weightedElementDamage = 0

  for (const bucket of buckets.values()) {
    const attackSum =
      baseAttackScaled * bucket.attackMultSum +
      bucket.prob * baseAttackFlatTotal +
      bucket.attackFlatSum
    const elementSum = hasElement
      ? baseElementScaled * bucket.elementMultSum +
        bucket.prob * baseElementFlatTotal +
        bucket.elementFlatSum
      : 0
    const affinity = clamp(bucket.affinity, -100, 100)
    const criticalMultiplier =
      dataset.baseCriticalMultiplier + bucket.criticalMultiplierBonus
    const criticalElementMultiplier = 1 + bucket.criticalElementBonus

    const rawCritFactor = calcRawCriticalFactor(
      affinity,
      criticalMultiplier,
      dataset.negativeCriticalMultiplier,
    )
    const elementCritFactor = calcElementCriticalFactor(
      affinity,
      criticalElementMultiplier,
    )

    const rawEffectiveValueSum =
      attackSum * sharpness.rawMultiplier * rawCritFactor
    const rawDamageSum =
      rawEffectiveValueSum * distanceMultiplier * motionFactor * rawHitzoneFactor
    const elementDamageSum =
      (elementSum / 10) *
      sharpness.elementMultiplier *
      elementCritFactor *
      elementHitzoneFactor

    weightedAttack += attackSum
    weightedElement += elementSum
    weightedAffinity += bucket.prob * affinity
    weightedCriticalMultiplier += bucket.prob * criticalMultiplier
    weightedCriticalElementMultiplier += bucket.prob * criticalElementMultiplier
    weightedRawEffectiveValue += rawEffectiveValueSum
    weightedRawDamage += rawDamageSum
    weightedElementDamage += elementDamageSum
  }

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
