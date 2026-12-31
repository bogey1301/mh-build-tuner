import {
  calculateExpectedValue,
  isSkillEffectiveForBuild,
  resolveWeaponType,
} from './calculator'
import { normalizeZero } from './math'
import type {
  AdditionRankItem,
  BuildConfig,
  ExpectedValueResult,
  GameDataset,
  SubtractionRankItem,
} from './types'

/**
 * 現在のビルド構成から各発動スキルを 1Lv ずつ下げたときの期待値変化を計算し、
 * ダメージ損失率が小さい順（削りやすい順）に並べて返す。
 *
 * @param dataset 作品別マスタデータ
 * @param build 現在のビルド構成
 * @param baseResult 計算済みの現在期待値（省略時は内部で計算する）
 */
export function calculateSubtractionRanking(
  dataset: GameDataset,
  build: BuildConfig,
  baseResult?: ExpectedValueResult,
): SubtractionRankItem[] {
  const baseline = baseResult ?? calculateExpectedValue(dataset, build)
  const items: SubtractionRankItem[] = []

  for (const skillDef of dataset.skills) {
    const state = build.skills[skillDef.id]
    if (!state || state.level <= 0) {
      continue
    }

    const currentLevel = Math.min(state.level, skillDef.maxLevel)
    const nextLevel = currentLevel - 1

    // 元の build を書き換えずに、対象スキルだけ 1Lv 下げたコピーを作る
    const nextBuild: BuildConfig = {
      ...build,
      skills: {
        ...build.skills,
        [skillDef.id]: {
          ...state,
          level: nextLevel,
        },
      },
    }

    const nextResult = calculateExpectedValue(dataset, nextBuild)
    const damageDelta = nextResult.expectedValue - baseline.expectedValue
    const rawLossRate =
      baseline.expectedValue > 0
        ? ((baseline.expectedValue - nextResult.expectedValue) /
            baseline.expectedValue) *
          100
        : 0

    items.push({
      skillId: skillDef.id,
      skillName: skillDef.name,
      category: skillDef.category,
      currentLevel,
      nextLevel,
      nextExpectedValue: nextResult.expectedValue,
      damageDelta: normalizeZero(damageDelta),
      lossRatePercent: normalizeZero(rawLossRate),
    })
  }

  // 損失率が小さい順（削っても影響が少ない順）にソート。同率なら名前順で安定化
  items.sort((a, b) => {
    if (a.lossRatePercent !== b.lossRatePercent) {
      return a.lossRatePercent - b.lossRatePercent
    }
    return a.skillName.localeCompare(b.skillName, 'ja')
  })

  return items
}

/**
 * 現在のビルド構成から最大レベル未満の各スキルを 1Lv ずつ上げたときの期待値変化を計算し、
 * ダメージ上昇率が大きい順（足す価値が高い順）に並べて返す。
 *
 * @param dataset 作品別マスタデータ
 * @param build 現在のビルド構成
 * @param baseResult 計算済みの現在期待値（省略時は内部で計算する）
 */
export function calculateAdditionRanking(
  dataset: GameDataset,
  build: BuildConfig,
  baseResult?: ExpectedValueResult,
): AdditionRankItem[] {
  const baseline = baseResult ?? calculateExpectedValue(dataset, build)
  const weaponType = resolveWeaponType(dataset, build.weapon.weaponTypeId)
  const isElementless = build.weapon.baseElement <= 0
  const items: AdditionRankItem[] = []

  for (const skillDef of dataset.skills) {
    // 武器種非対応スキル・無属性時の属性専用スキル・前提スキル未発動は除外する
    if (
      !isSkillEffectiveForBuild(
        skillDef,
        weaponType,
        isElementless,
        build.skills,
      )
    ) {
      continue
    }

    const state = build.skills[skillDef.id]
    const currentLevel = Math.min(Math.max(state?.level ?? 0, 0), skillDef.maxLevel)
    if (currentLevel >= skillDef.maxLevel) {
      continue
    }

    const nextLevel = currentLevel + 1
    const uptime = state?.uptime ?? skillDef.defaultUptime

    // 元の build を書き換えずに、対象スキルだけ 1Lv 上げたコピーを作る
    const nextBuild: BuildConfig = {
      ...build,
      skills: {
        ...build.skills,
        [skillDef.id]: {
          level: nextLevel,
          uptime,
        },
      },
    }

    const nextResult = calculateExpectedValue(dataset, nextBuild)
    const damageDelta = nextResult.expectedValue - baseline.expectedValue
    const rawGainRate =
      baseline.expectedValue > 0
        ? ((nextResult.expectedValue - baseline.expectedValue) /
            baseline.expectedValue) *
          100
        : 0

    items.push({
      skillId: skillDef.id,
      skillName: skillDef.name,
      category: skillDef.category,
      currentLevel,
      nextLevel,
      nextExpectedValue: nextResult.expectedValue,
      damageDelta: normalizeZero(damageDelta),
      gainRatePercent: normalizeZero(rawGainRate),
    })
  }

  // 上昇率が大きい順（足すと最も伸びる順）にソート。同率なら名前順で安定化
  items.sort((a, b) => {
    if (a.gainRatePercent !== b.gainRatePercent) {
      return b.gainRatePercent - a.gainRatePercent
    }
    return a.skillName.localeCompare(b.skillName, 'ja')
  })

  return items
}
