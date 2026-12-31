import { describe, expect, it } from 'vitest'
import {
  calculateExpectedValue,
  resolveSkillEffect,
  resolveWeaponType,
} from './calculator'
import type { BuildConfig } from './types'
import { WILDS_DATASET } from '../data/wilds'

/**
 * テスト用のベースビルドを生成するヘルパー（必要な項目だけ上書きする）。
 */
function createBuild(overrides?: Partial<BuildConfig>): BuildConfig {
  return {
    gameId: 'wilds',
    weapon: {
      weaponTypeId: 'long_sword',
      baseAttack: 200,
      baseAffinity: 0,
      baseElement: 0,
      sharpnessId: 'white',
    },
    target: {
      motionValue: 100,
      rawHitzone: 100,
      elementHitzone: 25,
    },
    skills: {},
    ...overrides,
  }
}

describe('calculateExpectedValue', () => {
  it('スキルなし・白ゲージ・会心0%の物理期待値が手計算と一致する', () => {
    const build = createBuild()
    const result = calculateExpectedValue(WILDS_DATASET, build)

    // 200 * 1.32 = 264.0
    expect(result.effectiveAttack).toBeCloseTo(200, 6)
    expect(result.effectiveElement).toBeCloseTo(0, 6)
    expect(result.effectiveAffinity).toBeCloseTo(0, 6)
    expect(result.rawEffectiveValue).toBeCloseTo(264, 6)
    expect(result.rawExpectedDamage).toBeCloseTo(264, 6)
    expect(result.elementExpectedDamage).toBeCloseTo(0, 6)
    expect(result.expectedValue).toBeCloseTo(264, 6)
  })

  it('マイナス会心時は物理のみ0.75倍補正を受け、属性ダメージは減衰しない', () => {
    const build = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: -20,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    // 物理会心期待倍率: 1 + (-0.20) * (1 - 0.75) = 0.95
    const expectedRaw = 200 * 1.32 * 0.95
    // 属性はマイナス会心で減衰しない: (300 / 10) * 1.15 * 1.0 * 0.25
    const expectedElem = 30 * 1.15 * 0.25

    expect(result.effectiveAffinity).toBeCloseTo(-20, 6)
    expect(result.rawExpectedDamage).toBeCloseTo(expectedRaw, 6)
    expect(result.elementExpectedDamage).toBeCloseTo(expectedElem, 6)
    expect(result.expectedValue).toBeCloseTo(expectedRaw + expectedElem, 6)
  })

  it('攻撃Lv5・属性攻撃強化Lv3の割合乗算＋固定加算が正しく適用される', () => {
    const build = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'white',
      },
      skills: {
        attack_boost: { level: 5, uptime: 1 }, // ×1.04 + 9
        element_attack: { level: 3, uptime: 1 }, // ×1.20 + 60
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    expect(result.effectiveAttack).toBeCloseTo(200 * 1.04 + 9, 6) // 217
    expect(result.effectiveElement).toBeCloseTo(300 * 1.2 + 60, 6) // 420
  })

  it('無属性武器（baseElement=0）では属性強化・連撃の属性分が0のままになる', () => {
    const build = createBuild({
      weapon: {
        weaponTypeId: 'dual_blades',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'white',
      },
      skills: {
        element_attack: { level: 3, uptime: 1 },
        burst: { level: 5, uptime: 1 },
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    expect(result.effectiveElement).toBe(0)
    expect(result.elementExpectedDamage).toBe(0)
    // 連撃Lv5（双剣）の物理+18だけは乗る
    expect(result.effectiveAttack).toBeCloseTo(218, 6)
  })

  it('条件付き会心スキル重複時の100%超過ロスを確率加重平均（案A）で厳密計算する', () => {
    // 武器会心60% + 弱点特効Lv5(+30%, 稼働50%) + 渾身Lv3(+30%, 稼働50%)
    // 4パターン（各確率25%）:
    //   OFF/OFF: 60%
    //   ON /OFF: 90%
    //   OFF/ON : 90%
    //   ON /ON : 120% -> 100%にクランプ！
    // 平均実効会心率 = (60 + 90 + 90 + 100) / 4 = 85%
    // （単純平均なら 60 + 15 + 15 = 90% になり過剰会心ロスを見逃す）
    const build = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 60,
        baseElement: 0,
        sharpnessId: 'yellow', // 補正1.0で検算しやすい
      },
      skills: {
        weakness_exploit: { level: 5, uptime: 0.5 },
        maximum_might: { level: 3, uptime: 0.5 },
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    expect(result.effectiveAffinity).toBeCloseTo(85, 6)
    expect(result.expectedValue).toBeCloseTo(200 * (1 + 0.85 * 0.25), 6)
  })

  it('稼働率0%は未発動と、稼働率100%は常時発動と完全一致する', () => {
    const base = createBuild()
    const zeroUptime = createBuild({
      skills: { agitator: { level: 5, uptime: 0 } },
    })
    const fullUptime = createBuild({
      skills: { agitator: { level: 5, uptime: 1 } },
    })

    const rBase = calculateExpectedValue(WILDS_DATASET, base)
    const rZero = calculateExpectedValue(WILDS_DATASET, zeroUptime)
    const rFull = calculateExpectedValue(WILDS_DATASET, fullUptime)

    expect(rZero.expectedValue).toBeCloseTo(rBase.expectedValue, 6)
    expect(rFull.effectiveAttack).toBeCloseTo(220, 6)
    expect(rFull.effectiveAffinity).toBeCloseTo(15, 6)
  })

  it('武器種グループによって会心撃【属性】・災禍転福・連撃の倍率が切り替わる', () => {
    const critElem = WILDS_DATASET.skills.find(
      (s) => s.id === 'critical_element',
    )!
    const coalescence = WILDS_DATASET.skills.find(
      (s) => s.id === 'coalescence',
    )!
    const burst = WILDS_DATASET.skills.find((s) => s.id === 'burst')!

    const db = resolveWeaponType(WILDS_DATASET, 'dual_blades')
    const sa = resolveWeaponType(WILDS_DATASET, 'switch_axe')
    const gs = resolveWeaponType(WILDS_DATASET, 'great_sword')
    const hbg = resolveWeaponType(WILDS_DATASET, 'heavy_bowgun')

    expect(resolveSkillEffect(critElem, 3, db)?.criticalElementBonus).toBeCloseTo(0.15, 6)
    expect(resolveSkillEffect(critElem, 3, sa)?.criticalElementBonus).toBeCloseTo(0.15, 6)
    expect(resolveSkillEffect(critElem, 3, gs)?.criticalElementBonus).toBeCloseTo(0.21, 6)
    expect(resolveSkillEffect(critElem, 3, hbg)?.criticalElementBonus).toBeCloseTo(0.21, 6)

    expect(resolveSkillEffect(coalescence, 3, db)?.elementPercent).toBe(15)
    expect(resolveSkillEffect(coalescence, 3, sa)?.elementPercent).toBe(30)
    expect(resolveSkillEffect(coalescence, 3, gs)?.elementPercent).toBe(30)
    expect(resolveSkillEffect(coalescence, 3, hbg)?.elementPercent).toBe(15)

    expect(resolveSkillEffect(burst, 5, db)).toEqual({ attackFlat: 18, elementFlat: 120 })
    expect(resolveSkillEffect(burst, 5, sa)).toEqual({ attackFlat: 18, elementFlat: 140 })
    expect(resolveSkillEffect(burst, 5, gs)).toEqual({ attackFlat: 18, elementFlat: 200 })
    expect(resolveSkillEffect(burst, 5, hbg)).toEqual({ attackFlat: 10, elementFlat: 120 })
  })

  it('遠距離武器では斬れ味補正が1.00固定になり、適正距離補正は物理のみへ適用される', () => {
    for (const weaponTypeId of ['light_bowgun', 'heavy_bowgun', 'bow']) {
      const fullRangeBuild = createBuild({
        weapon: {
          weaponTypeId,
          baseAttack: 200,
          baseAffinity: 0,
          baseElement: 300,
          sharpnessId: 'white',
        },
        target: {
          motionValue: 100,
          rawHitzone: 100,
          elementHitzone: 25,
          criticalDistanceUptime: 1,
        },
      })
      const rFull = calculateExpectedValue(WILDS_DATASET, fullRangeBuild)

      expect(rFull.sharpnessMultiplier).toBe(1)
      expect(rFull.elementSharpnessMultiplier).toBe(1)
      expect(rFull.distanceMultiplier).toBe(1)
      expect(rFull.rawExpectedDamage).toBeCloseTo(200, 6)
      expect(rFull.elementExpectedDamage).toBeCloseTo(30 * 0.25, 6)
    }

    // ライトボウガン・貫通弾（近すぎ白照準 0.6）で維持率 80%: 0.8 * 1.0 + 0.2 * 0.6 = 0.92
    const lbgPierceBuild = createBuild({
      weapon: {
        weaponTypeId: 'light_bowgun',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        criticalDistanceUptime: 0.8,
        rangedAmmoProfileId: 'bowgun_pierce',
      },
    })
    const rLbgPierce = calculateExpectedValue(WILDS_DATASET, lbgPierceBuild)
    expect(rLbgPierce.distanceMultiplier).toBeCloseTo(0.92, 6)
    expect(rLbgPierce.rawExpectedDamage).toBeCloseTo(200 * 0.92, 6)
    // 属性ダメージは距離補正で減衰しない
    expect(rLbgPierce.elementExpectedDamage).toBeCloseTo(30 * 0.25, 6)

    // ボウガン・散弾／遠すぎ白照準（0.1）で維持率 80%: 0.8 * 1.0 + 0.2 * 0.1 = 0.82
    const lbgSpreadBuild = createBuild({
      weapon: {
        weaponTypeId: 'light_bowgun',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        criticalDistanceUptime: 0.8,
        rangedAmmoProfileId: 'bowgun_spread',
      },
    })
    const rLbgSpread = calculateExpectedValue(WILDS_DATASET, lbgSpreadBuild)
    expect(rLbgSpread.distanceMultiplier).toBeCloseTo(0.82, 6)
    expect(rLbgSpread.rawExpectedDamage).toBeCloseTo(200 * 0.82, 6)

    // 弓（先頭プロファイル: 強撃・貫通ビン近すぎ 0.8）で維持率 80%: 0.8 * 1.0 + 0.2 * 0.8 = 0.96
    const bowBuild = createBuild({
      weapon: {
        weaponTypeId: 'bow',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        criticalDistanceUptime: 0.8,
      },
    })
    const rBow = calculateExpectedValue(WILDS_DATASET, bowBuild)
    expect(rBow.distanceMultiplier).toBeCloseTo(0.96, 6)
    expect(rBow.rawExpectedDamage).toBeCloseTo(200 * 0.96, 6)

    // 弓・接撃ビン（遠すぎ白照準 0.2）で維持率 80%: 0.8 * 1.0 + 0.2 * 0.2 = 0.84
    const bowCloseBuild = createBuild({
      weapon: {
        weaponTypeId: 'bow',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        criticalDistanceUptime: 0.8,
        rangedAmmoProfileId: 'bow_close_range',
      },
    })
    const rBowClose = calculateExpectedValue(WILDS_DATASET, bowCloseBuild)
    expect(rBowClose.distanceMultiplier).toBeCloseTo(0.84, 6)
    expect(rBowClose.rawExpectedDamage).toBeCloseTo(200 * 0.84, 6)
    // 属性ダメージは距離補正で減衰しない
    expect(rBowClose.elementExpectedDamage).toBeCloseTo(30 * 0.25, 6)

    // 近接武器では criticalDistanceUptime や弾種を指定しても距離補正は常に 1.00
    const meleeBuild = createBuild({
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        criticalDistanceUptime: 0.5,
        rangedAmmoProfileId: 'bowgun_spread',
      },
    })
    const rMelee = calculateExpectedValue(WILDS_DATASET, meleeBuild)
    expect(rMelee.distanceMultiplier).toBe(1)
    expect(rMelee.rawExpectedDamage).toBeCloseTo(200 * 1.32, 6)
  })

  it('弱点特効の傷口ボーナスを3分岐の確率加重平均（100%超過クランプ込み）で厳密計算する', () => {
    // 弱点特効Lv5（通常+30%, 傷口追加+20%）、稼働50%、傷口率50%:
    //   未発動: 50% -> 0%
    //   通常  : 25% -> 30%
    //   傷口  : 25% -> 50%
    //   平均  = 20%
    const build = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        woundUptime: 0.5,
      },
      skills: {
        weakness_exploit: { level: 5, uptime: 0.5 },
      },
    })
    expect(calculateExpectedValue(WILDS_DATASET, build).effectiveAffinity).toBeCloseTo(
      20,
      6,
    )

    // 武器会心70%時は傷口発動（70+50=120%）も100%にクランプされる:
    //   未発動: 50% -> 70%
    //   通常  : 25% -> 100%
    //   傷口  : 25% -> 100%（クランプ）
    //   平均  = 85%
    const overcapBuild = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 70,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        woundUptime: 0.5,
      },
      skills: {
        weakness_exploit: { level: 5, uptime: 0.5 },
      },
    })
    expect(
      calculateExpectedValue(WILDS_DATASET, overcapBuild).effectiveAffinity,
    ).toBeCloseTo(85, 6)

    // 稼働率100%かつ傷口率50%: 通常30%が50%、傷口50%が50% -> 平均40%
    const fullWexBuild = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        woundUptime: 0.5,
      },
      skills: {
        weakness_exploit: { level: 5, uptime: 1 },
      },
    })
    expect(
      calculateExpectedValue(WILDS_DATASET, fullWexBuild).effectiveAffinity,
    ).toBeCloseTo(40, 6)
  })

  it('一時バフ加算（bonusAttackFlat）は割合補正後の固定加算として反映される', () => {
    const build = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      target: {
        motionValue: 100,
        rawHitzone: 100,
        elementHitzone: 25,
        bonusAttackFlat: 33, // 護符6 + 鬼人薬G7 + 種10 + 粉塵10
      },
      skills: {
        attack_boost: { level: 5, uptime: 1 }, // ×1.04 + 9
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    // 200 * 1.04 + 9 + 33 = 250
    expect(result.effectiveAttack).toBeCloseTo(250, 6)
    expect(result.expectedValue).toBeCloseTo(250, 6)
  })

  it('未定義のweaponTypeId・sharpnessIdでも例外にならずフォールバックする', () => {
    const build = createBuild({
      weapon: {
        weaponTypeId: 'unknown_weapon',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'unknown_sharpness',
      },
    })
    const result = calculateExpectedValue(WILDS_DATASET, build)

    // デフォルト斬れ味（白: 1.32）にフォールバックされる
    expect(result.sharpnessMultiplier).toBeCloseTo(1.32, 6)
    expect(result.expectedValue).toBeCloseTo(264, 6)
  })

  it('シリーズスキル・グループスキルが正しく反映され、連撃強化は連撃Lv1以上で有効になる', () => {
    // 連撃Lv0では連撃強化Lv2は無効
    const withoutBurst = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      skills: {
        burst_boost: { level: 2, uptime: 1 },
      },
    })
    expect(calculateExpectedValue(WILDS_DATASET, withoutBurst).effectiveAttack).toBeCloseTo(
      200,
      6,
    )

    // 連撃Lv1（攻+8）+ 連撃強化Ⅱ（攻+18）+ 根性【果敢】（攻×1.05）+ 黒蝕一体Ⅱ（攻+15・会心+15%）
    const combined = createBuild({
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'yellow',
      },
      skills: {
        burst: { level: 1, uptime: 1 },
        burst_boost: { level: 2, uptime: 1 },
        lords_soul: { level: 1, uptime: 1 },
        black_eclipse: { level: 2, uptime: 1 },
        mutual_hostility: { level: 2, uptime: 1 },
      },
    })
    const r = calculateExpectedValue(WILDS_DATASET, combined)
    // 攻撃: 200 * 1.05 + 8 + 18 + 15 = 251
    expect(r.effectiveAttack).toBeCloseTo(251, 6)
    // 属性: 300 * 1.30 + 40 + 60（連撃Lv1）= 490
    expect(r.effectiveElement).toBeCloseTo(490, 6)
    expect(r.effectiveAffinity).toBeCloseTo(15, 6)
  })

  it('多数の条件付きスキルをすべて確率発動にしても厳密解が高速に算出される', () => {
    const skills: BuildConfig['skills'] = Object.fromEntries(
      WILDS_DATASET.skills.map((skill) => [
        skill.id,
        {
          level: skill.maxLevel,
          uptime: skill.isConditional ? 0.5 : 1,
        },
      ]),
    )
    const build = createBuild({
      weapon: {
        weaponTypeId: 'sword_and_shield',
        baseAttack: 220,
        baseAffinity: 10,
        baseElement: 300,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 25,
        rawHitzone: 50,
        elementHitzone: 25,
        woundUptime: 0.3,
      },
      skills,
    })

    const result = calculateExpectedValue(WILDS_DATASET, build)
    expect(Number.isFinite(result.expectedValue)).toBe(true)
    expect(result.effectiveAffinity).toBeGreaterThan(0)
    expect(result.effectiveAffinity).toBeLessThanOrEqual(100)
    expect(result.expectedValue).toBeGreaterThan(0)

    // 会心100%超過を無視しない検証（100%クランプ後の期待値は常時上限以内）
    const maxedCritBuild = createBuild({
      weapon: {
        weaponTypeId: 'sword_and_shield',
        baseAttack: 220,
        baseAffinity: 50,
        baseElement: 300,
        sharpnessId: 'yellow',
      },
      skills: {
        agitator: { level: 5, uptime: 0.5 }, // 攻+20, 会+15%
        black_eclipse: { level: 2, uptime: 0.5 }, // 攻+15, 会+15%
        weakness_exploit: { level: 5, uptime: 0.5 }, // 会+30%
        maximum_might: { level: 3, uptime: 0.5 }, // 会+30%
        azure_bolt: { level: 1, uptime: 0.5 }, // 会+15%
      },
    })
    const rMaxed = calculateExpectedValue(WILDS_DATASET, maxedCritBuild)

    // 手計算によるブルートフォース照合（2^5 = 32通り）
    const opts = [
      { atk: 20, aff: 15 },
      { atk: 15, aff: 15 },
      { atk: 0, aff: 30 },
      { atk: 0, aff: 30 },
      { atk: 0, aff: 15 },
    ]
    let bfRaw = 0
    let bfAff = 0
    for (let mask = 0; mask < 1 << opts.length; mask++) {
      let atk = 220
      let aff = 50
      for (let i = 0; i < opts.length; i++) {
        if ((mask & (1 << i)) !== 0) {
          atk += opts[i].atk
          aff += opts[i].aff
        }
      }
      const clampedAff = Math.min(100, aff)
      bfAff += clampedAff / 32
      bfRaw += (atk * (1 + (clampedAff / 100) * 0.25)) / 32
    }
    expect(rMaxed.effectiveAffinity).toBeCloseTo(bfAff, 9)
    expect(rMaxed.rawExpectedDamage).toBeCloseTo(bfRaw, 9)
  })

  it('攻撃力・属性値の割合補正はそれぞれ独立に乗算され、固定加算は乗算後に足される', () => {
    // 攻撃: 200 * 1.04 (攻撃Lv5) * 1.05 (根性【果敢】) * 1.15 (攻めの守勢Lv3) + 9 = 200 * 1.2558 + 9 = 260.16
    // 属性: 300 * 1.20 (属性攻撃強化Lv3) * 1.30 (災禍転福Lv3・大剣) * 1.30 (宣戦呼応Ⅱ) + 60 + 40 = 708.4
    const build = createBuild({
      weapon: {
        weaponTypeId: 'great_sword',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 300,
        sharpnessId: 'yellow',
      },
      skills: {
        attack_boost: { level: 5, uptime: 1 },
        lords_soul: { level: 1, uptime: 1 },
        offensive_guard: { level: 3, uptime: 1 },
        element_attack: { level: 3, uptime: 1 },
        coalescence: { level: 3, uptime: 1 },
        mutual_hostility: { level: 2, uptime: 1 },
      },
    })
    const r = calculateExpectedValue(WILDS_DATASET, build)
    expect(r.effectiveAttack).toBeCloseTo(200 * 1.04 * 1.05 * 1.15 + 9, 9)
    expect(r.effectiveElement).toBeCloseTo(300 * 1.2 * 1.3 * 1.3 + 100, 9)

    // 確率発動する複数乗算スキルも独立性の厳密解（期待値の積）とブルートフォースが完全一致する
    const probBuild = createBuild({
      weapon: {
        weaponTypeId: 'lance',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
      skills: {
        attack_boost: { level: 5, uptime: 1 }, // ×1.04 + 9
        offensive_guard: { level: 3, uptime: 0.6 }, // ×1.15
        lords_soul: { level: 1, uptime: 0.8 }, // ×1.05
        fortifying_pelt: { level: 1, uptime: 0.3 }, // ×1.10
        agitator: { level: 5, uptime: 0.7 }, // 攻+20, 会+15%（会心依存分岐との組み合わせ）
      },
    })
    const rProb = calculateExpectedValue(WILDS_DATASET, probBuild)
    const opts = [
      { p: 0.6, mult: 1.15, flat: 0, aff: 0 },
      { p: 0.8, mult: 1.05, flat: 0, aff: 0 },
      { p: 0.3, mult: 1.1, flat: 0, aff: 0 },
      { p: 0.7, mult: 1.0, flat: 20, aff: 15 },
    ]
    let bfAtk = 0
    let bfRaw = 0
    for (let mask = 0; mask < 1 << opts.length; mask++) {
      let prob = 1
      let mult = 1.04
      let flat = 9
      let aff = 0
      for (let i = 0; i < opts.length; i++) {
        const on = (mask & (1 << i)) !== 0
        prob *= on ? opts[i].p : 1 - opts[i].p
        if (on) {
          mult *= opts[i].mult
          flat += opts[i].flat
          aff += opts[i].aff
        }
      }
      const atk = 200 * mult + flat
      bfAtk += prob * atk
      bfRaw += prob * atk * (1 + (Math.min(100, aff) / 100) * 0.25)
    }
    expect(rProb.effectiveAttack).toBeCloseTo(bfAtk, 9)
    expect(rProb.rawExpectedDamage).toBeCloseTo(bfRaw, 9)
  })

  it('無我の境地は黒蝕一体Lv1+で、千刃の身躱しは巧撃Lv1+でのみ有効になる', () => {
    const base = createBuild({
      weapon: {
        weaponTypeId: 'dual_blades',
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: 'yellow',
      },
    })

    // 前提なしでは無我の境地・千刃の身躱しⅡは効果0
    const inactive = calculateExpectedValue(WILDS_DATASET, {
      ...base,
      skills: {
        antivirus: { level: 3, uptime: 1 },
        seregios_tenacity: { level: 2, uptime: 1 },
      },
    })
    expect(inactive.effectiveAttack).toBeCloseTo(200, 6)
    expect(inactive.effectiveAffinity).toBeCloseTo(0, 6)

    // 前提ありでは黒蝕一体Ⅰ(会心+15%) + 無我Lv3(会心+10%) = +25%、巧撃Lv5(攻+30) + 千刃Ⅱ(×1.05) = 240
    const active = calculateExpectedValue(WILDS_DATASET, {
      ...base,
      skills: {
        black_eclipse: { level: 1, uptime: 1 },
        antivirus: { level: 3, uptime: 1 },
        adrenaline_rush: { level: 5, uptime: 1 },
        seregios_tenacity: { level: 2, uptime: 1 },
      },
    })
    expect(active.effectiveAffinity).toBeCloseTo(25, 6)
    expect(active.effectiveAttack).toBeCloseTo(200 * 1.05 + 30, 6)

    // 千刃の身躱しⅠ（延長のみ）は直接ステータス変化なし
    const tier1Only = calculateExpectedValue(WILDS_DATASET, {
      ...base,
      skills: {
        adrenaline_rush: { level: 1, uptime: 1 },
        seregios_tenacity: { level: 1, uptime: 1 },
      },
    })
    expect(tier1Only.effectiveAttack).toBeCloseTo(210, 6)
  })
})
