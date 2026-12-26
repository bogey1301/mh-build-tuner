import { describe, expect, it } from 'vitest'
import { calculateExpectedValue } from './calculator'
import {
  calculateAdditionRanking,
  calculateSubtractionRanking,
} from './ranking'
import type { BuildConfig } from './types'
import { WILDS_DATASET, WILDS_PRESETS } from '../data/wilds'

describe('calculateSubtractionRanking', () => {
  it('発動スキルがない場合は空配列を返す', () => {
    const build: BuildConfig = {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 55,
        elementHitzone: 25,
      },
      skills: {
        attack_boost: { level: 0, uptime: 1 },
      },
    }

    expect(calculateSubtractionRanking(WILDS_DATASET, build)).toEqual([])
  })

  it('損失率の昇順（削りやすい順）で並び、Lv0のスキルは含まない', () => {
    const build = WILDS_PRESETS[0].build
    const ranking = calculateSubtractionRanking(WILDS_DATASET, build)

    expect(ranking.length).toBeGreaterThan(0)
    for (let i = 1; i < ranking.length; i++) {
      expect(ranking[i].lossRatePercent).toBeGreaterThanOrEqual(
        ranking[i - 1].lossRatePercent,
      )
    }
    for (const item of ranking) {
      expect(item.currentLevel).toBeGreaterThan(0)
      expect(item.nextLevel).toBe(item.currentLevel - 1)
    }
  })

  it('完全に過剰な会心スキルは損失0%（-0ではない）として先頭に来る', () => {
    const build: BuildConfig = {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 100, // すでに会心100%
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 55,
        elementHitzone: 25,
      },
      skills: {
        attack_boost: { level: 3, uptime: 1 },
        critical_eye: { level: 5, uptime: 1 }, // 削っても会心100%のまま
      },
    }

    const ranking = calculateSubtractionRanking(WILDS_DATASET, build)
    const first = ranking[0]

    expect(first.skillId).toBe('critical_eye')
    expect(first.lossRatePercent).toBe(0)
    expect(Object.is(first.lossRatePercent, -0)).toBe(false)
    expect(Object.is(first.damageDelta, -0)).toBe(false)
  })

  it('計算済みの baseResult を渡しても省略時と同じ結果になり、元ビルドを変更しない', () => {
    const build = WILDS_PRESETS[1].build
    const snapshot = structuredClone(build)
    const baseResult = calculateExpectedValue(WILDS_DATASET, build)

    const withoutBase = calculateSubtractionRanking(WILDS_DATASET, build)
    const withBase = calculateSubtractionRanking(
      WILDS_DATASET,
      build,
      baseResult,
    )

    expect(withBase).toEqual(withoutBase)
    // イミュータブル保証：元の build オブジェクトが破壊的変更されていない
    expect(build).toEqual(snapshot)
  })
})

describe('calculateAdditionRanking', () => {
  it('上昇率の降順（伸びが大きい順）で並び、最大レベルのスキルは含まない', () => {
    const build = WILDS_PRESETS[0].build
    const ranking = calculateAdditionRanking(WILDS_DATASET, build)

    expect(ranking.length).toBeGreaterThan(0)
    for (let i = 1; i < ranking.length; i++) {
      expect(ranking[i].gainRatePercent).toBeLessThanOrEqual(
        ranking[i - 1].gainRatePercent,
      )
    }

    const skillMap = new Map(WILDS_DATASET.skills.map((s) => [s.id, s]))
    for (const item of ranking) {
      const def = skillMap.get(item.skillId)!
      expect(item.currentLevel).toBeLessThan(def.maxLevel)
      expect(item.nextLevel).toBe(item.currentLevel + 1)
    }
  })

  it('会心100%到達済みの上昇率は0%（-0でない）になり、無属性時は属性専用スキルを除外する', () => {
    const elementlessBuild: BuildConfig = {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 100,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 55,
        elementHitzone: 25,
      },
      skills: {},
    }

    const ranking = calculateAdditionRanking(WILDS_DATASET, elementlessBuild)
    const critEye = ranking.find((i) => i.skillId === 'critical_eye')
    expect(critEye?.gainRatePercent).toBe(0)
    expect(Object.is(critEye?.gainRatePercent, -0)).toBe(false)

    // 属性専用スキルは無属性武器では除外される
    for (const skillId of ['element_attack', 'critical_element', 'coalescence']) {
      expect(ranking.some((i) => i.skillId === skillId)).toBe(false)
    }
    // 物理攻撃力も上がる連撃は無属性武器でも残る
    expect(ranking.some((i) => i.skillId === 'burst')).toBe(true)

    // 属性武器なら属性専用スキルも足し算ランキングに含まれる
    const elementalBuild: BuildConfig = {
      ...elementlessBuild,
      weapon: {
        ...elementlessBuild.weapon,
        baseElement: 300,
      },
    }
    const elementalRanking = calculateAdditionRanking(
      WILDS_DATASET,
      elementalBuild,
    )
    for (const skillId of ['element_attack', 'critical_element', 'coalescence']) {
      expect(elementalRanking.some((i) => i.skillId === skillId)).toBe(true)
    }
  })

  it('未登録のスキルにも defaultUptime を使って試算し、元ビルドを変更しない', () => {
    const build: BuildConfig = {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 55,
        elementHitzone: 25,
      },
      skills: {},
    }
    const snapshot = structuredClone(build)
    const baseResult = calculateExpectedValue(WILDS_DATASET, build)

    const ranking = calculateAdditionRanking(WILDS_DATASET, build, baseResult)
    const agitator = ranking.find((i) => i.skillId === 'agitator')

    expect(agitator).toBeDefined()
    expect(agitator!.gainRatePercent).toBeGreaterThan(0)
    expect(build).toEqual(snapshot)
  })

  it('武器種で使えないスキル（ガード不可武器での攻めの守勢など）を除外する', () => {
    const createBase = (weaponTypeId: string): BuildConfig => ({
      gameId: 'wilds',
      weapon: {
        weaponTypeId,
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 55,
        elementHitzone: 25,
      },
      skills: {},
    })

    // ガード不可武器では攻めの守勢が足し算ランキングに含まれない
    for (const weaponTypeId of ['dual_blades', 'long_sword', 'switch_axe', 'bow']) {
      const ranking = calculateAdditionRanking(
        WILDS_DATASET,
        createBase(weaponTypeId),
      )
      expect(
        ranking.some((item) => item.skillId === 'offensive_guard'),
        `${weaponTypeId} に offensive_guard が含まれています`,
      ).toBe(false)
    }

    // ガード可能武器では攻めの守勢が足し算ランキングに含まれる
    for (const weaponTypeId of [
      'great_sword',
      'sword_and_shield',
      'lance',
      'gunlance',
      'charge_blade',
      'heavy_bowgun',
    ]) {
      const ranking = calculateAdditionRanking(
        WILDS_DATASET,
        createBase(weaponTypeId),
      )
      expect(
        ranking.some((item) => item.skillId === 'offensive_guard'),
        `${weaponTypeId} に offensive_guard が含まれていません`,
      ).toBe(true)
    }
  })
})
